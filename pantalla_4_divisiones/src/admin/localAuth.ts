/**
 * LocalAuthService — Autenticación y auditoría 100% offline para APK
 *
 * Cuando el servidor CMS no está disponible (modo APK / Android TV),
 * este módulo provee:
 *   1. Validación de credenciales con hash SHA-256 en el navegador
 *   2. Registro de sesiones en localStorage
 *   3. Reporte de auditoría completo desde localStorage
 *   4. Cierre automático por inactividad
 *
 * Cuando el servidor SÍ está disponible, se usa como primera opción
 * y este módulo queda como fallback transparente.
 */

import type { AuditRecord, AuditSummary, AuditReportResponse } from './api';

// ---------- Utilidades de hash ----------

function sha256Fallback(ascii: string): string {
  const rightRotate = (value: number, amount: number) => (value >>> amount) | (value << (32 - amount));
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';
  const words: number[] = [];
  const asciiBitLength = ascii.length * 8;
  const hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;

  const isComposite: Record<number, boolean> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = true;
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  ascii += '\x80';
  while ((ascii.length % 64) - 56) ascii += '\x00';
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];
      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash[7] = hash[6];
      hash[6] = hash[5];
      hash[5] = hash[4];
      hash[4] = (hash[3] + temp1) | 0;
      hash[3] = hash[2];
      hash[2] = hash[1];
      hash[1] = hash[0];
      hash[0] = (temp1 + temp2) | 0;
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j >= 0; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

async function sha256(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  const bytes = unescape(encodeURIComponent(text));
  return sha256Fallback(bytes);
}

// ---------- Usuarios precargados (hashes SHA-256) ----------

interface LocalUser {
  id: number;
  username: string;
  passwordHash: string; // SHA-256 hex
  nombre: string;
  rol: 'administrador principal' | 'administrador';
}

// Los hashes se pre-calculan al cargar el módulo
let LOCAL_USERS: LocalUser[] = [];
let usersReady: Promise<void>;

function initLocalUsers() {
  usersReady = (async () => {
    const hash123 = await sha256('admin123');
    LOCAL_USERS = [
      {
        id: 1,
        username: 'admin_principal',
        passwordHash: hash123,
        nombre: 'Administrador Principal (Auditor)',
        rol: 'administrador principal',
      },
      {
        id: 2,
        username: 'admin',
        passwordHash: hash123,
        nombre: 'Administrador de Contenido',
        rol: 'administrador',
      },
      {
        id: 3,
        username: 'superadmin',
        passwordHash: hash123,
        nombre: 'Superadministrador General',
        rol: 'administrador principal',
      },
    ];
  })();
}

initLocalUsers();

// ---------- Formato de tiempo local Perú ----------

function getLocalPeruTime(date = new Date()) {
  try {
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
    const map: Record<string, string> = {};
    for (const p of parts) map[p.type] = p.value;

    const fecha = `${map.year}-${map.month}-${map.day}`;
    const hour = map.hour === '24' ? '00' : map.hour;
    const hora = `${hour}:${map.minute}:${map.second}`;
    return { fecha, hora };
  } catch {
    // Fallback si Intl no soporta la zona horaria
    const fecha = date.toISOString().slice(0, 10);
    const hora = date.toTimeString().slice(0, 8);
    return { fecha, hora };
  }
}

function formatDuration(seconds: number): string {
  if (seconds <= 0) return '0 s';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  const parts: string[] = [];
  if (hrs > 0) parts.push(`${hrs}h`);
  if (mins > 0 || hrs > 0) parts.push(`${mins}m`);
  parts.push(`${secs}s`);
  return parts.join(' ');
}

// ---------- Almacenamiento local de sesiones ----------

const SESSIONS_KEY = 'cms_audit_sessions';
const NEXT_ID_KEY = 'cms_audit_next_id';

interface LocalSession {
  id: number;
  session_token: string;
  usuario_id: number;
  usuario: string;
  nombre_usuario: string;
  rol: string;
  pantalla: string;
  fecha_inicio: string;
  hora_inicio: string;
  fecha_fin: string | null;
  hora_fin: string | null;
  duracion: string;
  duracion_segundos: number;
  ultimo_latido: number; // timestamp ms
  estado: string;
  ip: string;
}

function loadSessions(): LocalSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as LocalSession[];
  } catch {
    return [];
  }
}

function saveSessions(sessions: LocalSession[]): void {
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

function getNextId(): number {
  const current = parseInt(localStorage.getItem(NEXT_ID_KEY) || '0', 10);
  const next = current + 1;
  localStorage.setItem(NEXT_ID_KEY, String(next));
  return next;
}

// ---------- API pública del servicio local ----------

export const localAuth = {
  /**
   * Autentica usuario con hash SHA-256 local.
   * Retorna null si las credenciales son incorrectas.
   */
  async login(
    username: string,
    password: string,
    screen = 'armas'
  ): Promise<{
    token: string;
    user: string;
    nombre: string;
    rol: string;
    sessionId: number;
    pantalla: string;
    fecha_inicio: string;
    hora_inicio: string;
  } | null> {
    await usersReady;

    const cleanUser = username.trim().toLowerCase();
    const passHash = await sha256(password);

    const user = LOCAL_USERS.find(
      (u) => u.username === cleanUser && u.passwordHash === passHash
    );

    if (!user) return null;

    // Generar token aleatorio
    const token =
      'local_' +
      Date.now().toString(36) +
      '_' +
      Math.random().toString(36).slice(2, 14);

    const { fecha, hora } = getLocalPeruTime();
    const nowMs = Date.now();
    const sessionId = getNextId();

    const newSession: LocalSession = {
      id: sessionId,
      session_token: token,
      usuario_id: user.id,
      usuario: user.username,
      nombre_usuario: user.nombre,
      rol: user.rol,
      pantalla: screen,
      fecha_inicio: fecha,
      hora_inicio: hora,
      fecha_fin: null,
      hora_fin: null,
      duracion: 'En curso',
      duracion_segundos: 0,
      ultimo_latido: nowMs,
      estado: 'Activa',
      ip:
        typeof window !== 'undefined' && window.location.protocol.startsWith('http')
          ? `Web (${window.location.hostname})`
          : 'APK local',
    };

    const sessions = loadSessions();
    sessions.push(newSession);
    saveSessions(sessions);

    return {
      token,
      user: user.username,
      nombre: user.nombre,
      rol: user.rol,
      sessionId,
      pantalla: screen,
      fecha_inicio: fecha,
      hora_inicio: hora,
    };
  },

  /**
   * Cierra sesión y registra hora de fin y duración.
   */
  logout(token: string, reason = 'manual'): boolean {
    const sessions = loadSessions();
    const idx = sessions.findIndex(
      (s) => s.session_token === token && s.estado === 'Activa'
    );
    if (idx === -1) return false;

    const session = sessions[idx];
    const { fecha, hora } = getLocalPeruTime();
    const nowMs = Date.now();

    // Calcular duración desde el inicio (hora Perú UTC-5)
    let startMs: number;
    try {
      startMs = new Date(`${session.fecha_inicio}T${session.hora_inicio}-05:00`).getTime();
    } catch {
      startMs = session.ultimo_latido;
    }
    const totalSeconds = Math.max(1, Math.round((nowMs - startMs) / 1000));

    session.fecha_fin = fecha;
    session.hora_fin = hora;
    session.duracion_segundos = totalSeconds;
    session.duracion = formatDuration(totalSeconds);
    session.estado =
      reason === 'inactividad' ? 'Expirada (Inactividad)' : 'Cerrada';
    session.ultimo_latido = nowMs;

    sessions[idx] = session;
    saveSessions(sessions);
    return true;
  },

  /**
   * Actualiza el heartbeat de una sesión activa.
   */
  heartbeat(token: string): boolean {
    const sessions = loadSessions();
    const idx = sessions.findIndex(
      (s) => s.session_token === token && s.estado === 'Activa'
    );
    if (idx === -1) return false;

    const session = sessions[idx];
    const nowMs = Date.now();

    let startMs: number;
    try {
      startMs = new Date(`${session.fecha_inicio}T${session.hora_inicio}-05:00`).getTime();
    } catch {
      startMs = nowMs;
    }
    const seconds = Math.max(0, Math.round((nowMs - startMs) / 1000));

    session.ultimo_latido = nowMs;
    session.duracion_segundos = seconds;
    session.duracion = formatDuration(seconds);

    sessions[idx] = session;
    saveSessions(sessions);
    return true;
  },

  /**
   * Expira sesiones inactivas mayores a 15 min.
   */
  expireIdleSessions(): void {
    const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000;
    const sessions = loadSessions();
    const nowMs = Date.now();
    const threshold = nowMs - INACTIVITY_TIMEOUT_MS;
    let changed = false;

    for (let i = 0; i < sessions.length; i++) {
      const s = sessions[i];
      if (s.estado === 'Activa' && s.ultimo_latido < threshold) {
        const lastActiveDate = new Date(s.ultimo_latido);
        const { fecha, hora } = getLocalPeruTime(lastActiveDate);

        let startMs: number;
        try {
          startMs = new Date(`${s.fecha_inicio}T${s.hora_inicio}-05:00`).getTime();
        } catch {
          startMs = s.ultimo_latido;
        }
        const elapsedSecs = Math.max(
          1,
          Math.round((s.ultimo_latido - startMs) / 1000)
        );

        s.fecha_fin = fecha;
        s.hora_fin = hora;
        s.duracion_segundos = elapsedSecs;
        s.duracion = formatDuration(elapsedSecs);
        s.estado = 'Expirada (Inactividad)';
        sessions[i] = s;
        changed = true;
      }
    }

    if (changed) saveSessions(sessions);
  },

  /**
   * Obtiene la sesión activa por token.
   */
  getSessionByToken(
    token: string
  ): (LocalSession & { nombre_usuario: string }) | null {
    if (!token) return null;
    const sessions = loadSessions();
    const s = sessions.find(
      (s) => s.session_token === token && s.estado === 'Activa'
    );
    return s || null;
  },

  /**
   * Genera el reporte de auditoría desde localStorage.
   */
  getAuditReport(filters?: {
    usuario?: string;
    pantalla?: string;
    estado?: string;
    fecha?: string;
  }): AuditReportResponse {
    this.expireIdleSessions();
    let sessions = loadSessions();

    // Aplicar filtros
    if (filters?.usuario) {
      const term = filters.usuario.toLowerCase();
      sessions = sessions.filter((s) =>
        s.usuario.toLowerCase().includes(term)
      );
    }
    if (filters?.pantalla) {
      sessions = sessions.filter((s) => s.pantalla === filters.pantalla);
    }
    if (filters?.estado) {
      sessions = sessions.filter((s) => s.estado === filters.estado);
    }
    if (filters?.fecha) {
      sessions = sessions.filter((s) => s.fecha_inicio === filters.fecha);
    }

    // Ordenar por ID descendente
    sessions.sort((a, b) => b.id - a.id);

    // Limitar a 100
    const limited = sessions.slice(0, 100);

    // Calcular resumen sobre TODOS los registros (sin filtro)
    const allSessions = loadSessions();
    const totalAccesos = allSessions.length;
    const sesionesActivas = allSessions.filter(
      (s) => s.estado === 'Activa'
    ).length;
    const sesionesCerradas = allSessions.filter(
      (s) => s.estado === 'Cerrada'
    ).length;
    const sesionesExpiradas = allSessions.filter((s) =>
      s.estado.startsWith('Expirada')
    ).length;

    const totalDuracion = allSessions.reduce(
      (acc, s) => acc + s.duracion_segundos,
      0
    );
    const avgSecs =
      totalAccesos > 0 ? Math.round(totalDuracion / totalAccesos) : 0;

    const registros: AuditRecord[] = limited.map((s) => ({
      id: s.id,
      usuario: s.usuario,
      nombre_usuario: s.nombre_usuario,
      rol: s.rol,
      pantalla: s.pantalla,
      fecha_inicio: s.fecha_inicio,
      hora_inicio: s.hora_inicio,
      fecha_fin: s.fecha_fin,
      hora_fin: s.hora_fin,
      duracion: s.duracion,
      duracion_segundos: s.duracion_segundos,
      estado: s.estado,
      ip: s.ip,
    }));

    const resumen: AuditSummary = {
      totalAccesos,
      sesionesActivas,
      sesionesCerradas,
      sesionesExpiradas,
      duracionPromedio: formatDuration(avgSecs),
      duracionPromedioSegundos: avgSecs,
    };

    return { registros, resumen };
  },
};
