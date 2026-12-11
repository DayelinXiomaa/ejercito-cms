import { CmsStorageManager } from '../services/CmsStorageManager';
import { localAuth } from './localAuth';

export const getCmsUrl = (): string => CmsStorageManager.getServerUrl();
export const setCmsUrl = (url: string): void => CmsStorageManager.setServerUrl(url);
export const CMS_URL: string = getCmsUrl();

export const getToken = (): string | null => sessionStorage.getItem('cms_token');
export const setToken = (t: string) => sessionStorage.setItem('cms_token', t);
export const clearToken = () => {
  sessionStorage.removeItem('cms_token');
  sessionStorage.removeItem('cms_user');
};

/** Indica si la sesión actual fue creada en modo offline (APK sin servidor) */
export const isOfflineSession = (): boolean => {
  const token = getToken();
  return !!token && token.startsWith('local_');
};

export interface AuthUser {
  user: string;
  nombre?: string;
  rol: 'administrador principal' | 'administrador' | string;
  token?: string;
  sessionId?: number;
  pantalla?: string;
  fecha_inicio?: string;
  hora_inicio?: string;
}

export const getUser = (): AuthUser | null => {
  const raw = sessionStorage.getItem('cms_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const setUser = (u: AuthUser) => {
  sessionStorage.setItem('cms_user', JSON.stringify(u));
};

function isRemoteHttpsWithLocalCms(cmsUrl: string): boolean {
  return (
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(cmsUrl)
  );
}

async function req<T = unknown>(path: string, options?: RequestInit): Promise<T> {
  const cmsUrl = getCmsUrl();
  if (isRemoteHttpsWithLocalCms(cmsUrl)) {
    throw new Error('Modo autónomo en la nube (sin servidor local)');
  }
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${cmsUrl}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || res.statusText);
  return data as T;
}

/** Detecta si el servidor CMS está disponible con un timeout corto */
async function isServerAvailable(): Promise<boolean> {
  const cmsUrl = getCmsUrl();
  if (isRemoteHttpsWithLocalCms(cmsUrl)) return false;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 segundos máximo
    const res = await fetch(`${cmsUrl}/api/health`, {
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timeoutId);
    return res.ok;
  } catch {
    return false;
  }
}

export interface ScreenInfo {
  id: string;
  nombre: string;
  recursos?: Array<{ id: string; nombre: string }>;
}

export interface MediaItem {
  name: string;
  url: string;
  size: number;
  ext: string;
}

export interface AuditRecord {
  id: number;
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
  estado: 'Activa' | 'Cerrada' | 'Expirada (Inactividad)' | string;
  ip?: string;
}

export interface AuditSummary {
  totalAccesos: number;
  sesionesActivas: number;
  sesionesCerradas: number;
  sesionesExpiradas: number;
  duracionPromedio: string;
  duracionPromedioSegundos: number;
}

export interface AuditReportResponse {
  registros: AuditRecord[];
  resumen: AuditSummary;
}

export const api = {
  /**
   * Login híbrido:
   * 1. Intenta con el servidor CMS (SQLite + bcrypt).
   * 2. Si el servidor no responde (APK), usa localAuth (SHA-256 + localStorage).
   */
  async login(
    user: string,
    pass: string,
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
    offline?: boolean;
  }> {
    // 1. Intentar autenticar contra el servidor CMS (SQLite + bcrypt) si está disponible
    let serverAvailable = false;
    try {
      serverAvailable = await isServerAvailable();
    } catch {
      serverAvailable = false;
    }

    if (serverAvailable) {
      try {
        const res = await req<{
          token: string;
          user: string;
          nombre: string;
          rol: string;
          sessionId: number;
          pantalla: string;
          fecha_inicio: string;
          hora_inicio: string;
        }>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ user, pass, screen }),
        });
        return { ...res, offline: false };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        // Si el error fue por credenciales incorrectas del servidor, mostrar el mensaje exacto
        if (msg && !msg.toLowerCase().includes('fetch') && !msg.toLowerCase().includes('network')) {
          throw new Error(msg);
        }
        // Si falló por conexión de red, pasar al fallback local
        console.warn('[CMS Auth] Error de conexión con el servidor CMS, usando fallback local:', msg);
      }
    }

    // 2. Modo fallback local (APK autónomo o servidor CMS apagado)
    try {
      const result = await localAuth.login(user, pass, screen);
      if (!result) {
        throw new Error('Credenciales incorrectas. Verifique su usuario y contraseña.');
      }
      return { ...result, offline: true };
    } catch (localErr: unknown) {
      const msg = localErr instanceof Error ? localErr.message : String(localErr);
      if (msg.includes('Credenciales incorrectas')) {
        throw localErr;
      }
      throw new Error(
        'No se pudo conectar con el servidor CMS (http://localhost:4500). Asegúrese de iniciar: node cms_server.mjs'
      );
    }
  },

  /**
   * Logout híbrido: cierra en servidor si online, o en localStorage si offline.
   */
  async logout(reason = 'manual'): Promise<{ ok: boolean; message: string }> {
    const token = getToken();
    if (!token) return { ok: true, message: 'Sin sesión activa' };

    if (isOfflineSession()) {
      localAuth.logout(token, reason);
      return { ok: true, message: 'Sesión local finalizada' };
    }

    try {
      return await req<{ ok: boolean; message: string }>('/api/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
    } catch {
      // Fallback: cerrar en local aunque el servidor falle
      localAuth.logout(token, reason);
      return { ok: true, message: 'Sesión finalizada (servidor no disponible)' };
    }
  },

  /**
   * Heartbeat híbrido.
   */
  async heartbeat(): Promise<{ ok: boolean }> {
    const token = getToken();
    if (!token) return { ok: false };

    if (isOfflineSession()) {
      const alive = localAuth.heartbeat(token);
      return { ok: alive };
    }

    try {
      return await req<{ ok: boolean }>('/api/auth/heartbeat', { method: 'POST' });
    } catch {
      // Si el servidor se cayó durante una sesión online, actualizar local también
      return { ok: true };
    }
  },

  /**
   * Reporte de auditoría híbrido:
   * - Online: consulta SQL en el servidor
   * - Offline (APK): lee desde localStorage
   */
  async getAuditReport(filters?: {
    usuario?: string;
    pantalla?: string;
    estado?: string;
    fecha?: string;
  }): Promise<AuditReportResponse> {
    if (isOfflineSession()) {
      // Modo APK: leer desde localStorage directamente
      return localAuth.getAuditReport(filters);
    }

    try {
      const params = new URLSearchParams();
      if (filters?.usuario) params.set('usuario', filters.usuario);
      if (filters?.pantalla && filters.pantalla !== 'todas') params.set('pantalla', filters.pantalla);
      if (filters?.estado && filters.estado !== 'todos') params.set('estado', filters.estado);
      if (filters?.fecha) params.set('fecha', filters.fecha);
      const query = params.toString();
      return await req<AuditReportResponse>(`/api/audit/report${query ? `?${query}` : ''}`);
    } catch {
      // Fallback offline si el servidor se cayó
      return localAuth.getAuditReport(filters);
    }
  },

  getMe: () =>
    req<{
      user: string;
      nombre: string;
      rol: string;
      pantalla: string;
      fecha_inicio: string;
      hora_inicio: string;
    }>('/api/auth/me'),

  getScreens: () => req<ScreenInfo[]>('/api/screens'),

  getContent: (screen: string, recurso = 'principal') =>
    req<unknown>(`/api/content/${screen}${recurso === 'principal' ? '' : `/${recurso}`}`),

  saveContent: (screen: string, data: unknown, recurso = 'principal') =>
    req<{ ok: boolean }>(`/api/content/${screen}${recurso === 'principal' ? '' : `/${recurso}`}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  getLanguages: (screen: string) => req<unknown>(`/api/languages/${screen}`),

  saveLanguages: (screen: string, data: unknown) =>
    req<{ ok: boolean }>(`/api/languages/${screen}`, { method: 'PUT', body: JSON.stringify(data) }),

  listMedia: (screen: string) => req<MediaItem[]>(`/api/media/${screen}`),

  uploadMedia: (screen: string, name: string, dataBase64: string) =>
    req<{ ok: boolean; name: string; url: string }>(`/api/media/${screen}`, {
      method: 'POST',
      body: JSON.stringify({ name, dataBase64 }),
    }),

  deleteMedia: (screen: string, name: string) =>
    req<{ ok: boolean }>(`/api/media/${screen}?name=${encodeURIComponent(name)}`, { method: 'DELETE' }),
};
