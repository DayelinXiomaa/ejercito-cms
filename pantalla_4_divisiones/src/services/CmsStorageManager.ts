/**
 * CMS Storage Manager (Clean Code Implementation)
 * Provides robust content persistence, fail-safe fallbacks, validation, and real-time reactive event dispatching.
 * Designed specifically for standalone APK execution on Android kiosks as well as network CMS environments.
 */

export interface ContentChangeEventDetail {
  screen: string;
  resource?: string;
  timestamp: number;
}

export class CmsStorageManager {
  private static readonly CONTENT_EVENT_NAME = 'cms:content-changed';
  private static readonly LANGS_EVENT_NAME = 'cms:langs-changed';
  private static readonly BROADCAST_CHANNEL = 'ejercito_kiosk_sync';

  /**
   * Normalizes storage keys for consistency across screens and legacy compatibility.
   */
  public static getStorageKey(screen: string, resource: string = 'principal'): string {
    const s = screen.toLowerCase().trim();
    const r = resource.toLowerCase().trim();

    if (s === 'timeline' && r === 'principal') return 'cms_content_timeline';
    if (s === 'armas' && r === 'principal') return 'cms_content_armas';
    if (s === 'terrorismo' && r === 'principal') return 'cms_content_terrorismo';
    return `cms_content_${s}_${r}`;
  }

  /**
   * Generates the storage key for translations.
   */
  public static getLanguagesStorageKey(screen: string): string {
    return `cms_langs_${screen.toLowerCase().trim()}`;
  }

  /**
   * Retrieves server URL (custom configured from UI or default).
   */
  public static getServerUrl(): string {
    if (typeof window !== 'undefined') {
      const custom = localStorage.getItem('cms_custom_server_url');
      if (custom && custom.trim()) return custom.trim();
    }
    return (import.meta.env.VITE_CMS_URL as string | undefined) || 'http://localhost:4500';
  }

  /**
   * Updates custom server URL for network APK deployments.
   */
  public static setServerUrl(url: string): void {
    if (typeof window === 'undefined') return;
    const clean = url.trim();
    if (!clean || clean === 'http://localhost:4500') {
      localStorage.removeItem('cms_custom_server_url');
    } else {
      localStorage.setItem('cms_custom_server_url', clean);
    }
  }

  /**
   * Loads content safely with fallback to default data. Never throws.
   */
  public static loadContent<T>(screen: string, resource: string = 'principal', defaultData: T): T {
    if (typeof window === 'undefined') return defaultData;
    const key = this.getStorageKey(screen, resource);
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return defaultData;
      const parsed = JSON.parse(raw);
      if (parsed === null || parsed === undefined) return defaultData;
      return parsed as T;
    } catch (err) {
      console.warn(`[CmsStorageManager] Error reading ${key}, returning default data:`, err);
      return defaultData;
    }
  }

  /**
   * Persists content locally and broadcasts change event.
   */
  public static saveContent(screen: string, resource: string = 'principal', data: unknown): void {
    if (typeof window === 'undefined') return;
    if (data === null || data === undefined) {
      throw new Error('No se puede guardar contenido vacío o indefinido.');
    }
    const key = this.getStorageKey(screen, resource);
    localStorage.setItem(key, JSON.stringify(data));
    this.broadcastContentChange(screen, resource);
  }

  /**
   * Loads translations with fallback to default.
   */
  public static loadLanguages<T>(screen: string, defaultData: T): T {
    if (typeof window === 'undefined') return defaultData;
    const key = this.getLanguagesStorageKey(screen);
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return defaultData;
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? (parsed as T) : defaultData;
    } catch {
      return defaultData;
    }
  }

  /**
   * Persists translations locally and broadcasts change event.
   */
  public static saveLanguages(screen: string, data: unknown): void {
    if (typeof window === 'undefined') return;
    if (!data || typeof data !== 'object') {
      throw new Error('Las traducciones deben ser un objeto válido.');
    }
    const key = this.getLanguagesStorageKey(screen);
    localStorage.setItem(key, JSON.stringify(data));
    this.broadcastLanguagesChange(screen);
  }

  /**
   * Clears custom overrides and restores factory defaults.
   */
  public static resetContent(screen: string, resource: string = 'principal'): void {
    if (typeof window === 'undefined') return;
    const key = this.getStorageKey(screen, resource);
    localStorage.removeItem(key);
    this.broadcastContentChange(screen, resource);
  }

  /**
   * Clears custom translations and restores factory defaults.
   */
  public static resetLanguages(screen: string): void {
    if (typeof window === 'undefined') return;
    const key = this.getLanguagesStorageKey(screen);
    localStorage.removeItem(key);
    this.broadcastLanguagesChange(screen);
  }

  /**
   * Subscribes to real-time content changes.
   */
  public static onContentChange(callback: (detail: ContentChangeEventDetail) => void): () => void {
    if (typeof window === 'undefined') return () => {};

    const handler = (e: Event) => {
      const customEvent = e as CustomEvent<ContentChangeEventDetail>;
      callback(customEvent.detail || { screen: '*', timestamp: Date.now() });
    };

    window.addEventListener(this.CONTENT_EVENT_NAME, handler);

    let channel: BroadcastChannel | null = null;
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel(this.BROADCAST_CHANNEL);
      channel.onmessage = (e) => {
        if (e.data && e.data.type === 'CMS_CONTENT_CHANGED') {
          callback({ screen: e.data.screen, resource: e.data.resource, timestamp: Date.now() });
        }
      };
    }

    return () => {
      window.removeEventListener(this.CONTENT_EVENT_NAME, handler);
      if (channel) channel.close();
    };
  }

  /**
   * Subscribes to translation changes.
   */
  public static onLanguagesChange(callback: (screen: string) => void): () => void {
    if (typeof window === 'undefined') return () => {};

    const handler = (e: Event) => {
      const customEvent = e as CustomEvent<{ screen: string }>;
      callback(customEvent.detail?.screen || '*');
    };

    window.addEventListener(this.LANGS_EVENT_NAME, handler);

    let channel: BroadcastChannel | null = null;
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel(this.BROADCAST_CHANNEL);
      channel.onmessage = (e) => {
        if (e.data && e.data.type === 'CMS_LANGS_CHANGED') {
          callback(e.data.screen || '*');
        }
      };
    }

    return () => {
      window.removeEventListener(this.LANGS_EVENT_NAME, handler);
      if (channel) channel.close();
    };
  }

  /**
   * Exports all customized items for a screen into a portable JSON backup.
   */
  public static exportScreenBackup(screen: string): string {
    const backup = {
      screen,
      exportedAt: new Date().toISOString(),
      items: {} as Record<string, unknown>,
    };
    if (typeof window === 'undefined') return JSON.stringify(backup, null, 2);

    const prefix = `cms_content_${screen.toLowerCase()}`;
    const langsKey = `cms_langs_${screen.toLowerCase()}`;

    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith(prefix) || k === langsKey)) {
        try {
          backup.items[k] = JSON.parse(localStorage.getItem(k) || '');
        } catch {
          backup.items[k] = localStorage.getItem(k);
        }
      }
    }
    return JSON.stringify(backup, null, 2);
  }

  /**
   * Imports a JSON backup into localStorage and broadcasts reload.
   */
  public static importScreenBackup(screen: string, jsonString: string): { success: boolean; importedCount: number; error?: string } {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object' || !parsed.items) {
        return { success: false, importedCount: 0, error: 'Estructura de respaldo inválida.' };
      }
      let count = 0;
      for (const [key, value] of Object.entries(parsed.items)) {
        if (key.includes(screen.toLowerCase())) {
          localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
          count++;
        }
      }
      this.broadcastContentChange(screen);
      this.broadcastLanguagesChange(screen);
      return { success: true, importedCount: count };
    } catch (e) {
      return { success: false, importedCount: 0, error: (e as Error).message };
    }
  }

  private static broadcastContentChange(screen: string, resource?: string): void {
    const detail: ContentChangeEventDetail = { screen, resource, timestamp: Date.now() };
    window.dispatchEvent(new CustomEvent(this.CONTENT_EVENT_NAME, { detail }));

    if ('BroadcastChannel' in window) {
      try {
        const channel = new BroadcastChannel(this.BROADCAST_CHANNEL);
        channel.postMessage({ type: 'CMS_CONTENT_CHANGED', screen, resource });
        channel.close();
      } catch {}
    }
  }

  private static broadcastLanguagesChange(screen: string): void {
    window.dispatchEvent(new CustomEvent(this.LANGS_EVENT_NAME, { detail: { screen } }));

    if ('BroadcastChannel' in window) {
      try {
        const channel = new BroadcastChannel(this.BROADCAST_CHANNEL);
        channel.postMessage({ type: 'CMS_LANGS_CHANGED', screen });
        channel.close();
      } catch {}
    }
  }
}
