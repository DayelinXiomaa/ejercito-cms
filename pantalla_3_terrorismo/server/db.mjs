import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { existsSync, mkdirSync } from 'node:fs';
import bcrypt from 'bcryptjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'cms.db');

export const db = new DatabaseSync(DB_PATH);

// Helper for formatting timestamps in local Peru time (UTC-5)
export function getLocalPeruTime(date = new Date()) {
  // Use Intl to get ISO-like parts in Peru timezone (America/Lima)
  const dtf = new Intl.DateTimeFormat('es-PE', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = dtf.formatToParts(date);
  const map = {};
  for (const p of parts) map[p.type] = p.value;

  const fecha = `${map.year}-${map.month}-${map.day}`;
  const hora = `${map.hour}:${map.minute}:${map.second}`;
  const isoFormatted = `${fecha} ${hora}`;

  return { fecha, hora, isoFormatted };
}

export function formatDuration(seconds) {
  if (seconds <= 0) return '0 s';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const parts = [];
  if (hrs > 0) parts.push(`${hrs}h`);
  if (mins > 0 || hrs > 0) parts.push(`${mins}m`);
  parts.push(`${secs}s`);

  return parts.join(' ');
}

// Initialize tables
export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      nombre TEXT NOT NULL,
      rol TEXT NOT NULL, -- 'administrador principal' | 'administrador'
      creado_en TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS sesiones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_token TEXT UNIQUE NOT NULL,
      usuario_id INTEGER NOT NULL,
      usuario TEXT NOT NULL,
      pantalla TEXT NOT NULL,
      fecha_inicio TEXT NOT NULL,
      hora_inicio TEXT NOT NULL,
      fecha_fin TEXT,
      hora_fin TEXT,
      duracion_segundos INTEGER DEFAULT 0,
      duracion TEXT DEFAULT 'En curso',
      ultimo_latido INTEGER NOT NULL,
      estado TEXT NOT NULL DEFAULT 'Activa', -- 'Activa' | 'Cerrada' | 'Expirada (Inactividad)'
      ip TEXT,
      FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
    );

    CREATE INDEX IF NOT EXISTS idx_sesiones_usuario ON sesiones (usuario);
    CREATE INDEX IF NOT EXISTS idx_sesiones_token ON sesiones (session_token);
    CREATE INDEX IF NOT EXISTS idx_sesiones_estado ON sesiones (estado);
  `);

  // Seed default users if they don't exist
  const checkUser = db.prepare('SELECT id FROM usuarios WHERE username = ?');

  // 1. Administrador Principal (acceso total + reporte de auditoría)
  if (!checkUser.get('admin_principal')) {
    const hash = bcrypt.hashSync('admin123', 10);
    const insert = db.prepare(`
      INSERT INTO usuarios (username, password_hash, nombre, rol)
      VALUES (?, ?, ?, ?)
    `);
    insert.run('admin_principal', hash, 'Administrador Principal (Auditor)', 'administrador principal');
    console.log('[SQLite DB] Usuario creado: admin_principal (Rol: administrador principal)');
  }

  // 2. Administrador normal (solo gestión de contenido)
  if (!checkUser.get('admin')) {
    const hash = bcrypt.hashSync('admin123', 10);
    const insert = db.prepare(`
      INSERT INTO usuarios (username, password_hash, nombre, rol)
      VALUES (?, ?, ?, ?)
    `);
    insert.run('admin', hash, 'Administrador de Contenido', 'administrador');
    console.log('[SQLite DB] Usuario creado: admin (Rol: administrador)');
  }

  // 3. Superadmin adicional para conveniencia
  if (!checkUser.get('superadmin')) {
    const hash = bcrypt.hashSync('admin123', 10);
    const insert = db.prepare(`
      INSERT INTO usuarios (username, password_hash, nombre, rol)
      VALUES (?, ?, ?, ?)
    `);
    insert.run('superadmin', hash, 'Superadministrador General', 'administrador principal');
  }
}

// User validation against SQLite
export function authenticateUser(username, password) {
  const stmt = db.prepare('SELECT * FROM usuarios WHERE username = ?');
  const user = stmt.get(username.trim().toLowerCase());
  if (!user) return null;

  const valid = bcrypt.compareSync(password, user.password_hash);
  if (!valid) return null;

  return {
    id: user.id,
    username: user.username,
    nombre: user.nombre,
    rol: user.rol,
  };
}

// Register new session
export function createSession(user, pantalla = 'armas', ip = '127.0.0.1', token) {
  const { fecha, hora } = getLocalPeruTime();
  const nowMs = Date.now();

  const stmt = db.prepare(`
    INSERT INTO sesiones (
      session_token, usuario_id, usuario, pantalla, fecha_inicio, hora_inicio,
      ultimo_latido, estado, ip
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Activa', ?)
  `);

  const res = stmt.run(token, user.id, user.username, pantalla, fecha, hora, nowMs, ip);
  return {
    sessionId: res.lastInsertRowid,
    fecha_inicio: fecha,
    hora_inicio: hora,
    pantalla,
  };
}

// Close session on explicit logout
export function closeSession(token, reason = 'manual') {
  const stmt = db.prepare('SELECT * FROM sesiones WHERE session_token = ?');
  const session = stmt.get(token);
  if (!session) return false;

  const { fecha, hora } = getLocalPeruTime();
  const nowMs = Date.now();

  // Parse start time to calculate duration
  // If start was recorded, calculate delta from nowMs or session.ultimo_latido
  const elapsedMs = Math.max(0, nowMs - session.ultimo_latido + (session.duracion_segundos * 1000 || 0));
  const totalSeconds = Math.max(1, Math.round((nowMs - new Date(session.fecha_inicio + 'T' + session.hora_inicio).getTime()) / 1000)) || Math.round(elapsedMs / 1000);
  const finalSeconds = Math.max(1, totalSeconds > 0 && totalSeconds < 86400 ? totalSeconds : Math.round(elapsedMs / 1000));
  const duracionText = formatDuration(finalSeconds);

  const estado = reason === 'inactividad' ? 'Expirada (Inactividad)' : 'Cerrada';

  const update = db.prepare(`
    UPDATE sesiones
    SET fecha_fin = ?, hora_fin = ?, duracion_segundos = ?, duracion = ?, estado = ?, ultimo_latido = ?
    WHERE session_token = ?
  `);

  update.run(fecha, hora, finalSeconds, duracionText, estado, nowMs, token);
  return true;
}

// Update heartbeat and auto-expire idle sessions
const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes

export function heartbeatSession(token) {
  const nowMs = Date.now();
  const stmt = db.prepare("SELECT * FROM sesiones WHERE session_token = ? AND estado = 'Activa'");
  const session = stmt.get(token);
  if (!session) return false;

  const startMs = new Date(session.fecha_inicio + 'T' + session.hora_inicio).getTime();
  const seconds = !isNaN(startMs) ? Math.max(0, Math.round((nowMs - startMs) / 1000)) : 0;
  const duracionText = formatDuration(seconds);

  const update = db.prepare(`
    UPDATE sesiones
    SET ultimo_latido = ?, duracion_segundos = ?, duracion = ?
    WHERE session_token = ?
  `);
  update.run(nowMs, seconds, duracionText, token);
  return true;
}

export function expireIdleSessions() {
  const nowMs = Date.now();
  const threshold = nowMs - INACTIVITY_TIMEOUT_MS;

  const findStmt = db.prepare(`
    SELECT * FROM sesiones
    WHERE estado = 'Activa' AND ultimo_latido < ?
  `);

  const idle = findStmt.all(threshold);
  for (const sess of idle) {
    const lastActiveDate = new Date(sess.ultimo_latido);
    const { fecha, hora } = getLocalPeruTime(lastActiveDate);
    const startMs = new Date(sess.fecha_inicio + 'T' + sess.hora_inicio).getTime();
    const elapsedSecs = !isNaN(startMs) ? Math.max(1, Math.round((sess.ultimo_latido - startMs) / 1000)) : 60;
    const duracionText = formatDuration(elapsedSecs);

    const update = db.prepare(`
      UPDATE sesiones
      SET fecha_fin = ?, hora_fin = ?, duracion_segundos = ?, duracion = ?, estado = 'Expirada (Inactividad)'
      WHERE id = ?
    `);
    update.run(fecha, hora, elapsedSecs, duracionText, sess.id);
  }
}

// Query session for auth verification
export function getSessionByToken(token) {
  if (!token) return null;
  const stmt = db.prepare(`
    SELECT s.*, u.rol, u.nombre AS nombre_usuario
    FROM sesiones s
    JOIN usuarios u ON s.usuario_id = u.id
    WHERE s.session_token = ? AND s.estado = 'Activa'
  `);
  return stmt.get(token);
}

// Audit query joining usuarios & sesiones
export function getAuditReport(filters = {}) {
  expireIdleSessions();

  let sql = `
    SELECT
      s.id,
      s.usuario,
      u.nombre AS nombre_usuario,
      u.rol,
      s.pantalla,
      s.fecha_inicio,
      s.hora_inicio,
      s.fecha_fin,
      s.hora_fin,
      s.duracion,
      s.duracion_segundos,
      s.estado,
      s.ip
    FROM sesiones s
    JOIN usuarios u ON s.usuario_id = u.id
    WHERE 1=1
  `;

  const params = [];

  if (filters.usuario) {
    sql += ` AND s.usuario LIKE ?`;
    params.push(`%${filters.usuario}%`);
  }
  if (filters.pantalla) {
    sql += ` AND s.pantalla = ?`;
    params.push(filters.pantalla);
  }
  if (filters.estado) {
    sql += ` AND s.estado = ?`;
    params.push(filters.estado);
  }
  if (filters.fecha) {
    sql += ` AND s.fecha_inicio = ?`;
    params.push(filters.fecha);
  }

  sql += ` ORDER BY s.id DESC LIMIT 100`;

  const stmt = db.prepare(sql);
  const rows = stmt.all(...params);

  // Overall statistics
  const statsStmt = db.prepare(`
    SELECT
      COUNT(*) AS total_accesos,
      SUM(CASE WHEN estado = 'Activa' THEN 1 ELSE 0 END) AS activas_actuales,
      SUM(CASE WHEN estado = 'Cerrada' THEN 1 ELSE 0 END) AS cerradas,
      SUM(CASE WHEN estado LIKE 'Expirada%' THEN 1 ELSE 0 END) AS expiradas,
      AVG(duracion_segundos) AS duracion_promedio_segundos
    FROM sesiones
  `);
  const rawStats = statsStmt.get();

  const avgSecs = Math.round(rawStats?.duracion_promedio_segundos || 0);

  return {
    registros: rows,
    resumen: {
      totalAccesos: rawStats?.total_accesos || 0,
      sesionesActivas: rawStats?.activas_actuales || 0,
      sesionesCerradas: rawStats?.cerradas || 0,
      sesionesExpiradas: rawStats?.expiradas || 0,
      duracionPromedio: formatDuration(avgSecs),
      duracionPromedioSegundos: avgSecs,
    },
  };
}
