/**
 * CMS Kiosko — Servidor de administración de contenido y auditoría
 * Autenticación mediante SQLite con contraseñas encriptadas con bcrypt.
 * Trazabilidad de sesiones y Reporte de auditoría para Administrador Principal.
 *
 * Uso: node server/index.mjs  o  node cms_server.mjs
 * Variables: ADMIN_USER, ADMIN_PASS, CMS_PORT
 */
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync, createReadStream, statSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import {
  initDb,
  authenticateUser,
  createSession,
  closeSession,
  heartbeatSession,
  getSessionByToken,
  getAuditReport,
  expireIdleSessions,
} from './db.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Inicializar base de datos SQLite con tablas y usuarios predeterminados
initDb();

// Verificación periódica de inactividad de sesiones cada 30 segundos
setInterval(expireIdleSessions, 30000);

// Detect workspace roots (standalone inside pantalla_3 or shared mvp_ejercito root)
function getProjectDir(screenId) {
  const possiblePaths = [
    // Running from pantalla_3_terrorismo/server
    join(__dirname, '..', '..', `pantalla_${screenId === 'timeline' ? '1_timeline' : screenId === 'armas' ? '2_armas' : screenId === 'terrorismo' ? '3_terrorismo' : '4_divisiones'}`),
    // Running from mvp_ejercito root
    join(__dirname, `pantalla_${screenId === 'timeline' ? '1_timeline' : screenId === 'armas' ? '2_armas' : screenId === 'terrorismo' ? '3_terrorismo' : '4_divisiones'}`),
    // Running from within the screen's directory
    join(__dirname, '..'),
  ];
  for (const p of possiblePaths) {
    if (existsSync(p)) return p;
  }
  return join(__dirname, '..');
}

const UPLOAD_DIR = join(__dirname, '..', 'public', 'assets', 'uploads');
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS_HASH = createHash('sha256').update(process.env.ADMIN_PASS || 'admin123').digest('hex');
const PORT = Number(process.env.CMS_PORT || 4500);

mkdirSync(UPLOAD_DIR, { recursive: true });

// -- Screens registry --
const SCREENS = [
  {
    id: 'timeline',
    nombre: 'Línea del Tiempo',
    recursos: [{ id: 'principal', nombre: 'Hitos Históricos (timeline.json)' }],
  },
  {
    id: 'armas',
    nombre: 'Armas y Servicios',
    recursos: [
      { id: 'principal', nombre: 'Armas y Servicios (armas_servicios.json)' },
      { id: 'comandantes', nombre: 'Comandantes Generales (comandantes_generales.json)' },
      { id: 'jefes_ccffaa', nombre: 'Jefes del CCFFAA (jefes_comando_conjunto.json)' },
    ],
  },
  {
    id: 'terrorismo',
    nombre: 'Terrorismo y Pacificación',
    recursos: [
      { id: 'principal', nombre: 'Contenido Principal (terrorismo.json)' },
      { id: 'periodicos', nombre: 'Archivos Periodísticos (archivos_periodisticos.json)' },
      { id: 'videos', nombre: 'Catálogo de Videos (videos_terrorismo.json)' },
      { id: 'cronologia', nombre: 'Cronología de Hitos (cronologia_hitos.json)' },
    ],
  },
  {
    id: 'divisiones',
    nombre: 'Divisiones del Ejército',
    recursos: [
      { id: 'principal', nombre: 'Divisiones y Brigadas (divisiones.json)' },
      { id: 'unitdb', nombre: 'Base de Unidades (unit_database.json)' },
      { id: 'peru_svg', nombre: 'Trazos SVG de Mapa (peru_svg_paths.json)' },
    ],
  },
];

// Map screen + recurso to JSON files
function getContentFile(screen, recurso = 'principal') {
  const projDir = getProjectDir(screen);
  const dataDir = join(projDir, 'src', 'data');

  if (screen === 'timeline') {
    return join(dataDir, 'timeline.json');
  }
  if (screen === 'armas') {
    if (recurso === 'comandantes') return join(dataDir, 'comandantes_generales.json');
    if (recurso === 'jefes_ccffaa') return join(dataDir, 'jefes_comando_conjunto.json');
    return join(dataDir, 'armas_servicios.json');
  }
  if (screen === 'terrorismo') {
    if (recurso === 'periodicos') return join(dataDir, 'archivos_periodisticos.json');
    if (recurso === 'videos') return join(dataDir, 'videos_terrorismo.json');
    if (recurso === 'cronologia') return join(dataDir, 'cronologia_hitos.json');
    return join(dataDir, 'terrorismo.json');
  }
  if (screen === 'divisiones') {
    if (recurso === 'unitdb') return join(dataDir, 'unit_database.json');
    if (recurso === 'peru_svg') return join(dataDir, 'peru_svg_paths.json');
    return join(dataDir, 'divisiones.json');
  }

  // Generic fallback
  if (recurso && recurso !== 'principal') {
    return join(dataDir, `${screen}_${recurso}.json`);
  }
  return join(dataDir, `${screen}.json`);
}

function getLanguagesFile(screen) {
  const projDir = getProjectDir(screen);
  return join(projDir, 'src', 'data', 'languages.json');
}

const TOKENS = new Set();
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
};

function json(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', ...CORS });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => {
      data += c;
      if (data.length > 20 * 1024 * 1024) { reject(new Error('Body demasiado grande')); req.destroy(); }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function getAuthSession(req) {
  const header = req.headers['authorization'] || '';
  const token = header.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  return getSessionByToken(token);
}

function isAuthed(req) {
  const sess = getAuthSession(req);
  if (sess) return true;
  const header = req.headers['authorization'] || '';
  const token = header.replace(/^Bearer\s+/i, '').trim();
  return TOKENS.has(token);
}

function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

// Simple route matcher: returns { screen, recurso } or null
function matchRoute(pathname, prefix) {
  if (!pathname.startsWith(prefix)) return null;
  const rest = pathname.slice(prefix.length).replace(/^\//, '');
  const parts = rest.split('/').filter(Boolean);
  if (parts.length === 0) return null;
  return {
    screen: parts[0],
    recurso: parts[1] || 'principal',
  };
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const p = url.pathname;
  const method = req.method;

  if (method === 'OPTIONS') {
    res.writeHead(204, CORS);
    return res.end();
  }

  // ---- Login (Valida contra SQLite y registra la sesión) ----
  if (method === 'POST' && p === '/api/auth/login') {
    try {
      const body = JSON.parse(await readBody(req) || '{}');
      const username = String(body.user || '').trim();
      const password = String(body.pass || '');
      const screen = String(body.screen || 'armas');
      const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';

      if (!username || !password) {
        return json(res, 400, { error: 'Debe ingresar usuario y contraseña' });
      }

      // 1. Validar contra tabla usuarios en SQLite con hash bcrypt
      const user = authenticateUser(username, password);
      if (user) {
        const token = randomBytes(24).toString('hex');
        TOKENS.add(token);
        const sessionInfo = createSession(user, screen, ip, token);
        return json(res, 200, {
          token,
          user: user.username,
          nombre: user.nombre,
          rol: user.rol,
          sessionId: sessionInfo.sessionId,
          pantalla: sessionInfo.pantalla,
          fecha_inicio: sessionInfo.fecha_inicio,
          hora_inicio: sessionInfo.hora_inicio,
        });
      }

      // Fallback para ADMIN_USER por variable de entorno si se especificó
      if (username === ADMIN_USER && sha256(password) === ADMIN_PASS_HASH) {
        const token = randomBytes(24).toString('hex');
        TOKENS.add(token);
        const sessionInfo = createSession(
          { id: 999, username: ADMIN_USER, nombre: 'Admin Env', rol: 'administrador principal' },
          screen,
          ip,
          token
        );
        return json(res, 200, {
          token,
          user: ADMIN_USER,
          nombre: 'Administrador General',
          rol: 'administrador principal',
          sessionId: sessionInfo.sessionId,
          pantalla: sessionInfo.pantalla,
          fecha_inicio: sessionInfo.fecha_inicio,
          hora_inicio: sessionInfo.hora_inicio,
        });
      }

      return json(res, 401, { error: 'Credenciales incorrectas. Verifique usuario y contraseña.' });
    } catch (e) {
      return json(res, 400, { error: 'JSON inválido: ' + e.message });
    }
  }

  // ---- Logout (Cierra sesión en SQLite, registra hora de fin y duración) ----
  if (method === 'POST' && p === '/api/auth/logout') {
    const header = req.headers['authorization'] || '';
    const token = header.replace(/^Bearer\s+/i, '').trim();
    let reason = 'manual';
    try {
      const body = JSON.parse(await readBody(req) || '{}');
      if (body.reason) reason = body.reason;
    } catch {}

    if (token) {
      closeSession(token, reason);
      TOKENS.delete(token);
    }
    return json(res, 200, { ok: true, message: 'Sesión finalizada exitosamente' });
  }

  // ---- Heartbeat / Inactividad (Actualiza latido de la sesión activa) ----
  if (method === 'POST' && p === '/api/auth/heartbeat') {
    const header = req.headers['authorization'] || '';
    const token = header.replace(/^Bearer\s+/i, '').trim();
    if (token) {
      const alive = heartbeatSession(token);
      if (alive) return json(res, 200, { ok: true });
    }
    return json(res, 401, { error: 'Sesión no encontrada o ya finalizada' });
  }

  // ---- Me (Datos del usuario actual y su rol) ----
  if (method === 'GET' && p === '/api/auth/me') {
    const sess = getAuthSession(req);
    if (!sess) return json(res, 401, { error: 'Sesión inválida o expirada' });
    return json(res, 200, {
      user: sess.usuario,
      nombre: sess.nombre_usuario,
      rol: sess.rol,
      pantalla: sess.pantalla,
      fecha_inicio: sess.fecha_inicio,
      hora_inicio: sess.hora_inicio,
    });
  }

  // ---- Reporte de Auditoría (Exclusivo para Administrador Principal) ----
  if (method === 'GET' && p === '/api/audit/report') {
    const sess = getAuthSession(req);
    if (!sess) {
      return json(res, 401, { error: 'No autorizado. Debe iniciar sesión.' });
    }

    // Regla de negocio: Solo el administrador principal puede consultar el reporte
    if (sess.rol !== 'administrador principal') {
      return json(res, 403, {
        error: 'Acceso denegado: El reporte de auditoría solo es accesible para el Administrador Principal.',
      });
    }

    const filters = {
      usuario: url.searchParams.get('usuario') || undefined,
      pantalla: url.searchParams.get('pantalla') || undefined,
      estado: url.searchParams.get('estado') || undefined,
      fecha: url.searchParams.get('fecha') || undefined,
    };

    const report = getAuditReport(filters);
    return json(res, 200, report);
  }

  // ---- Screens ----
  if (method === 'GET' && p === '/api/screens') {
    return json(res, 200, SCREENS);
  }

  // ---- Content (multi-screen) ----
  if (p.startsWith('/api/content')) {
    const match = matchRoute(p, '/api/content');
    const screen = match?.screen || 'terrorismo';
    const recurso = match?.recurso || 'principal';
    const contentFile = getContentFile(screen, recurso);

    if (method === 'GET') {
      try {
        if (!existsSync(contentFile)) {
          return json(res, 404, { error: `Archivo de contenido no encontrado: ${screen}/${recurso}` });
        }
        return json(res, 200, JSON.parse(readFileSync(contentFile, 'utf-8')));
      } catch (e) {
        return json(res, 500, { error: 'No se pudo leer el contenido: ' + e.message });
      }
    }
    if (method === 'PUT') {
      if (!isAuthed(req)) return json(res, 401, { error: 'No autorizado' });
      try {
        const body = await readBody(req);
        JSON.parse(body); // validar
        writeFileSync(contentFile, body, 'utf-8');
        return json(res, 200, { ok: true });
      } catch (e) {
        return json(res, 400, { error: 'JSON inválido: ' + e.message });
      }
    }
  }

  // ---- Languages (multi-screen) ----
  if (p.startsWith('/api/languages')) {
    const match = matchRoute(p, '/api/languages');
    const screen = match?.screen || 'terrorismo';
    const langFile = getLanguagesFile(screen);

    if (method === 'GET') {
      try {
        if (!existsSync(langFile)) {
          return json(res, 404, { error: `Archivo de traducciones no encontrado para: ${screen}` });
        }
        return json(res, 200, JSON.parse(readFileSync(langFile, 'utf-8')));
      } catch (e) {
        return json(res, 500, { error: 'No se pudo leer traducciones: ' + e.message });
      }
    }
    if (method === 'PUT') {
      if (!isAuthed(req)) return json(res, 401, { error: 'No autorizado' });
      try {
        const body = await readBody(req);
        JSON.parse(body); // validar
        writeFileSync(langFile, body, 'utf-8');
        return json(res, 200, { ok: true });
      } catch (e) {
        return json(res, 400, { error: 'JSON inválido: ' + e.message });
      }
    }
  }

  // ---- Media (multi-screen) ----
  if (p.startsWith('/api/media')) {
    const uploadDir = UPLOAD_DIR;

    if (method === 'GET') {
      if (!isAuthed(req)) return json(res, 401, { error: 'No autorizado' });
      try {
        const files = readdirSync(uploadDir).filter((f) => !f.startsWith('.')).map((f) => {
          const st = statSync(join(uploadDir, f));
          return { name: f, url: `/assets/uploads/${f}`, size: st.size, ext: extname(f).replace('.', '') };
        });
        return json(res, 200, files);
      } catch (e) {
        return json(res, 200, []);
      }
    }
    if (method === 'POST') {
      if (!isAuthed(req)) return json(res, 401, { error: 'No autorizado' });
      try {
        const body = JSON.parse(await readBody(req) || '{}');
        const b64 = String(body.dataBase64 || '').replace(/^data:[^;]+;base64,/, '');
        if (!b64) return json(res, 400, { error: 'Falta dataBase64' });
        const buffer = Buffer.from(b64, 'base64');
        const ext = (extname(String(body.name || 'img.png')) || '.png').toLowerCase();
        const safe = `${Date.now()}_${randomBytes(4).toString('hex')}${ext}`;
        writeFileSync(join(uploadDir, safe), buffer);
        return json(res, 200, { ok: true, name: safe, url: `/assets/uploads/${safe}` });
      } catch (e) {
        return json(res, 400, { error: 'Subida inválida: ' + e.message });
      }
    }
    if (method === 'DELETE') {
      if (!isAuthed(req)) return json(res, 401, { error: 'No autorizado' });
      const name = url.searchParams.get('name');
      if (!name) return json(res, 400, { error: 'Falta name' });
      const file = join(uploadDir, basename(String(name)));
      try {
        unlinkSync(file);
        return json(res, 200, { ok: true });
      } catch {
        return json(res, 404, { error: 'No existe' });
      }
    }
  }

  // ---- Servir uploads estáticos ----
  if (p.startsWith('/assets/uploads/')) {
    const file = join(UPLOAD_DIR, basename(p));
    if (existsSync(file)) {
      const ext = extname(file).toLowerCase();
      const mimeTypes = {
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
        '.svg': 'image/svg+xml',
      };
      const type = mimeTypes[ext] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': type, ...CORS, 'Cache-Control': 'no-cache' });
      createReadStream(file).pipe(res);
      return;
    }
    return json(res, 404, { error: 'Archivo no encontrado' });
  }

  // ---- Health Check ----
  if (method === 'GET' && p === '/api/health') {
    return json(res, 200, {
      status: 'ok',
      uptime: Math.round(process.uptime()),
      screens: SCREENS.map((s) => s.id),
      timestamp: new Date().toISOString(),
    });
  }

  // ---- Consolidated Backup (Export / Import) ----
  if (p === '/api/backup/export' && method === 'GET') {
    try {
      const backup = {
        exportedAt: new Date().toISOString(),
        version: '2.0.0',
        screens: {},
      };
      for (const sc of SCREENS) {
        backup.screens[sc.id] = { content: {}, languages: null };
        for (const rec of (sc.recursos || [])) {
          const f = getContentFile(sc.id, rec.id);
          if (existsSync(f)) {
            try { backup.screens[sc.id].content[rec.id] = JSON.parse(readFileSync(f, 'utf-8')); } catch {}
          }
        }
        const langF = getLanguagesFile(sc.id);
        if (existsSync(langF)) {
          try { backup.screens[sc.id].languages = JSON.parse(readFileSync(langF, 'utf-8')); } catch {}
        }
      }
      return json(res, 200, backup);
    } catch (e) {
      return json(res, 500, { error: 'Error exportando respaldo: ' + e.message });
    }
  }

  if (p === '/api/backup/import' && method === 'POST') {
    if (!isAuthed(req)) return json(res, 401, { error: 'No autorizado' });
    try {
      const body = JSON.parse(await readBody(req) || '{}');
      if (!body.screens) return json(res, 400, { error: 'Formato de respaldo inválido' });
      let updatedCount = 0;
      for (const [screenId, screenData] of Object.entries(body.screens)) {
        if (screenData.content) {
          for (const [recId, contentData] of Object.entries(screenData.content)) {
            const f = getContentFile(screenId, recId);
            writeFileSync(f, JSON.stringify(contentData, null, 2), 'utf-8');
            updatedCount++;
          }
        }
        if (screenData.languages) {
          const langF = getLanguagesFile(screenId);
          writeFileSync(langF, JSON.stringify(screenData.languages, null, 2), 'utf-8');
          updatedCount++;
        }
      }
      return json(res, 200, { ok: true, updatedCount });
    } catch (e) {
      return json(res, 400, { error: 'Error importando respaldo: ' + e.message });
    }
  }

  json(res, 404, { error: 'Ruta no encontrada' });
});

server.listen(PORT, () => {
  console.log(`[CMS] Servidor corriendo en http://localhost:${PORT}`);
  console.log(`[CMS] Base de datos SQLite activa (cms.db)`);
  console.log(`[CMS] Control de accesos y auditoría habilitado.`);
  console.log(`[CMS] Uploads: ${UPLOAD_DIR}`);
  console.log(`[CMS] Pantallas configuradas:`);
  for (const s of SCREENS) {
    console.log(`  - [${s.id}] -> ${getContentFile(s.id, 'principal')}`);
  }
});
