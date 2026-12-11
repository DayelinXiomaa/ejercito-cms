import { registerPlugin, Capacitor } from '@capacitor/core';

export interface DetectedVideoInfo {
  key: string;
  filename: string;
  path: string;
  sizeBytes: number;
  parentDir: string;
}

export interface ScanResult {
  success: boolean;
  totalFound: number;
  videos: Record<string, DetectedVideoInfo>;
  scannedDirs: string[];
}

export interface PermissionStatus {
  hasPermission: boolean;
  isAllFilesAccess?: boolean;
  sdkInt: number;
}

export interface NativeVideoBridgePluginInterface {
  scanStorageVideos(options?: { customPath?: string }): Promise<ScanResult>;
  playVideo(options: { path: string; title?: string; forceInternalActivity?: boolean }): Promise<{ success: boolean; mode: string }>;
  checkPermissions(): Promise<PermissionStatus>;
  requestPermissions(): Promise<{ requested: boolean; type?: string; hasPermission?: boolean }>;
  openAppSettings(): Promise<{ success: boolean }>;
}

const NativeVideoBridge = registerPlugin<NativeVideoBridgePluginInterface>('NativeVideoBridge');

const CACHE_KEY = 'kiosk_scan_cache';
const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 horas

class NativeVideoService {
  private detectedVideos: Record<string, DetectedVideoInfo> = {};
  private hasScanned: boolean = false;
  private isScanning: boolean = false;
  private listeners: Array<() => void> = [];

  constructor() {
    this.restoreFromCache();
  }

  public isNative(): boolean {
    return Capacitor.isNativePlatform();
  }

  public getDetectedVideos(): Record<string, DetectedVideoInfo> {
    return this.detectedVideos;
  }

  public getHasScanned(): boolean {
    return this.hasScanned;
  }

  private keyAliases: Record<string, string[]> = {
    belaunde: ['belaunde', 'lv_0_20260922175613', 'belaunde_terrorismo', 'panorama'],
    alangarcia: ['alangarcia', 'lv_0_20260922133459', 'alan_garcia', 'alangarcia_terrorismo'],
    alangarcia_libertad: ['alangarcia_libertad', 'alangarcia2', 'carnicero', 'libertad', 'alan_libertad'],
    chavindehuantar: ['chavindehuantar', 'chavin_de_huantar', 'chavin1'],
    chavindehuantar2: ['chavindehuantar2', 'chavin_de_huantar2', 'chavin2'],
    chavin_operacion_documental: [
      'chavin_operacion_documental',
      'operacion_militar_chavin_de_huantar',
      'operacion_militar_chavin',
      'chavin_operacion',
      'chavin_documental',
      'whatsapp video 2026-09-23 at 10.41.29 pm',
      'whatsapp video 2026-09-23',
      'whatsapp video',
      'whatsapp',
      '10.41.29',
    ],
    fujimorialaescoriaterrorista: ['fujimorialaescoriaterrorista', 'escoria_terrorista', 'fujimori_escoria'],
    conterroristasnosnegocia: ['conterroristasnosnegocia', 'con_terroristas_no_se_negocia'],
    senderoluminoso: ['senderoluminoso', 'sendero_luminoso', 'sendero', 'videosl'],
    mrta: ['mrta'],
  };

  public getVideo(key: string): DetectedVideoInfo | undefined {
    if (!key) return undefined;
    if (this.detectedVideos[key]) return this.detectedVideos[key];
    const lowerKey = key.toLowerCase();
    if (this.detectedVideos[lowerKey]) return this.detectedVideos[lowerKey];
    const cleanKey = lowerKey.split('/').pop()?.replace(/\.mp4$/i, '') || '';
    if (cleanKey && this.detectedVideos[cleanKey]) return this.detectedVideos[cleanKey];

    // Búsqueda por alias
    const aliases = this.keyAliases[cleanKey] || this.keyAliases[lowerKey] || [];
    for (const alias of aliases) {
      if (this.detectedVideos[alias]) return this.detectedVideos[alias];
    }

    // Búsqueda flexible por nombre de archivo detectado
    for (const [detKey, info] of Object.entries(this.detectedVideos)) {
      const detLower = detKey.toLowerCase();
      const fnLower = (info.filename || '').toLowerCase();
      if (
        (cleanKey === 'belaunde' && (detLower.includes('belaunde') || fnLower.includes('20260922175613'))) ||
        (cleanKey === 'alangarcia_libertad' && (detLower.includes('libertad') || detLower.includes('carnicero') || fnLower.includes('carnicero') || fnLower.includes('libertad'))) ||
        (cleanKey === 'alangarcia' && !fnLower.includes('carnicero') && !fnLower.includes('libertad') && !detLower.includes('libertad') && !detLower.includes('carnicero') && (detLower.includes('alangarcia') || detLower.includes('alan') || fnLower.includes('20260922133459'))) ||
        (cleanKey === 'chavin_operacion_documental' && (detLower.includes('whatsapp') || fnLower.includes('10.41.29') || fnLower.includes('whatsapp') || (fnLower.includes('chavin') && fnLower.includes('operacion')))) ||
        (cleanKey === 'chavindehuantar' && fnLower.includes('chavin') && !fnLower.includes('chavin2') && !fnLower.includes('chavindehuantar2') && !fnLower.includes('operacion') && !fnLower.includes('whatsapp')) ||
        (cleanKey === 'chavindehuantar2' && (fnLower.includes('chavin2') || fnLower.includes('chavindehuantar2'))) ||
        (cleanKey === 'fujimorialaescoriaterrorista' && fnLower.includes('escoria')) ||
        (cleanKey === 'conterroristasnosnegocia' && (fnLower.includes('nonegocia') || fnLower.includes('conterroristas')))
      ) {
        return info;
      }
    }

    return undefined;
  }

  public hasVideoInStorage(key: string): boolean {
    return !!this.getVideo(key);
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  private restoreFromCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return;
      const cached = JSON.parse(raw);
      if (cached && cached.timestamp && Date.now() - cached.timestamp < CACHE_TTL_MS && cached.videos) {
        this.detectedVideos = cached.videos;
        this.hasScanned = true;
      }
    } catch {
      // Ignorar error de lectura
    }
  }

  private saveToCache() {
    try {
      const cacheData = {
        timestamp: Date.now(),
        videos: this.detectedVideos,
      };
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
    } catch {
      // Ignorar
    }
  }

  public async checkPermissions(): Promise<PermissionStatus> {
    if (!this.isNative()) {
      return { hasPermission: true, isAllFilesAccess: true, sdkInt: 0 };
    }
    try {
      return await NativeVideoBridge.checkPermissions();
    } catch (err) {
      console.warn('[NativeVideoService] Error al verificar permisos:', err);
      return { hasPermission: false, sdkInt: 0 };
    }
  }

  public async requestPermissions(): Promise<{ requested: boolean; type?: string; hasPermission?: boolean }> {
    if (!this.isNative()) {
      return { requested: true, hasPermission: true };
    }
    try {
      return await NativeVideoBridge.requestPermissions();
    } catch (err) {
      console.warn('[NativeVideoService] Error al solicitar permisos:', err);
      return { requested: false };
    }
  }

  public async openAppSettings(): Promise<{ success: boolean }> {
    if (!this.isNative()) {
      return { success: true };
    }
    try {
      return await NativeVideoBridge.openAppSettings();
    } catch (err) {
      console.warn('[NativeVideoService] Error al abrir ajustes de app:', err);
      return { success: false };
    }
  }

  public async scanStorageVideos(customPath?: string): Promise<ScanResult> {
    if (!this.isNative()) {
      this.hasScanned = true;
      return { success: true, totalFound: 0, videos: {}, scannedDirs: [] };
    }

    if (this.isScanning) {
      return { success: true, totalFound: Object.keys(this.detectedVideos).length, videos: this.detectedVideos, scannedDirs: [] };
    }

    this.isScanning = true;
    try {
      const result = await NativeVideoBridge.scanStorageVideos(customPath ? { customPath } : undefined);
      if (result && result.success && result.videos) {
        this.detectedVideos = result.videos;
        this.hasScanned = true;
        this.saveToCache();
      }
      this.notify();
      return result;
    } catch (err) {
      console.error('[NativeVideoService] Error en escaneo:', err);
      return { success: false, totalFound: 0, videos: {}, scannedDirs: [] };
    } finally {
      this.isScanning = false;
    }
  }

  public async autoScanOnStartup(): Promise<void> {
    if (!this.isNative()) return;
    try {
      const perms = await this.checkPermissions();
      if (!perms.hasPermission) {
        console.log('[NativeVideoService] Solicitando permisos de almacenamiento al inicio...');
        await this.requestPermissions();
      }
    } catch (e) {
      console.warn('[NativeVideoService] Error al verificar permisos en startup:', e);
    }
    if (this.hasScanned && Object.keys(this.detectedVideos).length > 0) return;
    const customPath = localStorage.getItem('kiosk_custom_video_path') || undefined;
    await this.scanStorageVideos(customPath || undefined);
  }

  private isLaunchingVideo = false;

  public async playVideo(
    key: string,
    options: {
      fallbackUrl?: string;
      title?: string;
      forceInternalActivity?: boolean;
      onFallback?: () => void;
    } = {}
  ): Promise<boolean> {
    if (this.isLaunchingVideo) {
      console.log('[NativeVideoService] Solicitud de reproducción en curso, ignorando clic repetido.');
      return false;
    }
    this.isLaunchingVideo = true;

    try {
      let video = this.getVideo(key);

      // Si estamos en la TV Android y no está en caché, intentar un escaneo en vivo
      if (this.isNative() && (!video || !video.path)) {
        console.log(`[NativeVideoService] Video '${key}' no detectado en caché, re-escaneando TV/USB...`);
        await this.scanStorageVideos();
        video = this.getVideo(key);
      }

      // Si fue detectado en el almacenamiento local de la TV
      if (this.isNative() && video && video.path) {
        try {
          console.log(`[NativeVideoService] Reproduciendo con ExoPlayer nativo: ${video.path}`);
          const res = await NativeVideoBridge.playVideo({
            path: video.path,
            title: options.title || video.filename,
            forceInternalActivity: options.forceInternalActivity ?? true,
          });
          return res.success;
        } catch (err) {
          console.warn('[NativeVideoService] Error en ExoPlayer:', err);
        }
      }

      // Si estamos en entorno Web / PC de desarrollo
      if (!this.isNative()) {
        if (options.onFallback) {
          options.onFallback();
        }
        return false;
      }

      // Si estamos en la TV y NO se encontró el archivo
      this.showMissingVideoDialog(key, options.title);
      return false;
    } finally {
      setTimeout(() => {
        this.isLaunchingVideo = false;
      }, 2500);
    }
  }

  private async showMissingVideoDialog(key: string, title?: string) {
    const existing = document.getElementById('kiosk-missing-video-modal');
    if (existing) existing.remove();

    const cleanName = key.toLowerCase().split('/').pop()?.replace(/\.mp4$/i, '') || 'video';
    const perms = await this.checkPermissions();

    const overlay = document.createElement('div');
    overlay.id = 'kiosk-missing-video-modal';
    overlay.style.cssText = `
      position: fixed; inset: 0; z-index: 99999;
      background: rgba(0, 0, 0, 0.88); backdrop-filter: blur(8px);
      display: flex; align-items: center; justify-content: center; padding: 24px;
      font-family: system-ui, -apple-system, sans-serif;
    `;

    overlay.innerHTML = `
      <div style="background: #111827; border: 2px solid ${!perms.hasPermission ? '#f59e0b' : '#ef4444'}; border-radius: 16px; max-width: 540px; width: 100%; padding: 32px; text-align: center; color: white; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.6);">
        <div style="font-size: 56px; margin-bottom: 12px;">${!perms.hasPermission ? '🛡️⚠️' : '📹⚠️'}</div>
        <h3 style="font-size: 22px; font-weight: 700; margin-bottom: 8px; color: ${!perms.hasPermission ? '#fbbf24' : '#f87171'};">
          ${!perms.hasPermission ? 'Permiso de Almacenamiento Requerido' : 'Video No Detectado en la TV'}
        </h3>
        <p style="font-size: 15px; color: #cbd5e1; margin-bottom: 16px;">
          ${!perms.hasPermission
            ? 'La aplicación no tiene permiso para leer archivos del almacenamiento o memorias USB en esta TV Android.'
            : `El video <strong>"${title || key}"</strong> no se encontró en el almacenamiento interno ni en USBs.`}
        </p>
        <div style="background: #1f2937; border-radius: 8px; padding: 16px; text-align: left; font-size: 13px; color: #9ca3af; margin-bottom: 24px; line-height: 1.6;">
          📁 <strong>Archivo requerido:</strong> <span style="color: #38bdf8; font-weight: bold;">${cleanName}.mp4</span><br>
          📍 <strong>Ruta recomendada:</strong> <code style="color: #4ade80;">/storage/emulated/0/ejercito_videos/</code><br>
          💾 <strong>O conecte una memoria USB</strong> con los videos.<br>
          ⚙️ Puede diagnosticar y escanear desde el <strong>Panel de Administrador</strong>.
        </div>
        <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
          ${!perms.hasPermission ? `
            <button id="grant-perm-modal-btn" style="background: #f59e0b; color: #020617; font-weight: 800; padding: 12px 24px; border-radius: 8px; border: none; cursor: pointer; font-size: 14px; text-transform: uppercase;">
              Conceder Permiso Ahora
            </button>
          ` : ''}
          <button id="close-missing-video-btn" style="background: ${!perms.hasPermission ? '#374151' : '#ef4444'}; color: white; font-weight: 600; padding: 12px 28px; border-radius: 8px; border: none; cursor: pointer; font-size: 14px;">
            Cerrar
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const permBtn = document.getElementById('grant-perm-modal-btn');
    if (permBtn) {
      permBtn.onclick = async () => {
        await this.requestPermissions();
        overlay.remove();
      };
    }

    const btn = document.getElementById('close-missing-video-btn');
    if (btn) {
      btn.onclick = () => overlay.remove();
    }
    overlay.onclick = (e) => {
      if (e.target === overlay) overlay.remove();
    };
  }
}

export const nativeVideoService = new NativeVideoService();
