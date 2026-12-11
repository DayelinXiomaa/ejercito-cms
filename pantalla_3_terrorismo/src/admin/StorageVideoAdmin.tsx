import React, { useState, useEffect } from 'react';
import { HardDrive, RefreshCw, Play, CheckCircle2, AlertCircle, Settings, Film, Tv, FolderSearch, Check, ShieldAlert, ExternalLink } from 'lucide-react';
import { nativeVideoService, type DetectedVideoInfo, type PermissionStatus } from '../services/nativeVideoService';

export interface VideoCatalogItem {
  key: string;
  label: string;
  filename: string;
  category?: string;
}

export const TERRORISMO_VIDEO_CATALOG: VideoCatalogItem[] = [
  { key: 'senderoluminoso', label: 'Documental: Sendero Luminoso - Violencia Armada y Derrota Estratégica', filename: 'SENDEROLUMINOSO.mp4', category: 'Documental Histórico' },
  { key: 'mrta', label: 'Reseña: MRTA y Operación Militar Chavín de Huántar', filename: 'MRTA.mp4', category: 'Reseña Audiovisual' },
  { key: 'belaunde', label: 'Fernando Belaúnde Terry: "Se trata de una banda de asesinos" (Panorama 1982)', filename: 'BELAUNDE.mp4', category: 'La Lucha Contra el Terrorismo' },
  { key: 'chavindehuantar', label: '1997 Operación Chavín de Huántar - Declaraciones Presidente Alberto Fujimori', filename: 'CHAVINDEHUANTAR.mp4', category: 'La Lucha Contra el Terrorismo' },
  { key: 'chavindehuantar2', label: 'Alberto Fujimori: Operación Chavín de Huántar (Parte 2)', filename: 'CHAVINDEHUANTAR2.mp4', category: 'La Lucha Contra el Terrorismo' },
  { key: 'chavin_operacion_documental', label: 'Operación Militar Chavín de Huántar (Documental Histórico)', filename: 'OPERACION_MILITAR_CHAVIN_DE_HUANTAR.mp4', category: 'La Lucha Contra el Terrorismo' },
  { key: 'fujimorialaescoriaterrorista', label: 'Fujimori a la escoria terrorista: Aquellos que desangran a nuestro país van a ser eliminados', filename: 'FUJIMORIALAESCORIATERRORISTA.mp4', category: 'La Lucha Contra el Terrorismo' },
  { key: 'conterroristasnosnegocia', label: 'Alberto Fujimori: Con terroristas no se negocia', filename: 'CONTERRORISTASNOSNEGOCIA.mp4', category: 'La Lucha Contra el Terrorismo' },
  { key: 'alangarcia', label: 'Alan García: "El terrorismo derrotado no se burlará del Perú"', filename: 'ALANGARCIA.mp4', category: 'La Lucha Contra el Terrorismo' },
  { key: 'alangarcia_libertad', label: 'Alan García: "Ningún carnicero terrorista saldrá en libertad"', filename: 'ALANGARCIA_LIBERTAD.mp4', category: 'La Lucha Contra el Terrorismo' },
];

interface StorageVideoAdminProps {
  catalog?: VideoCatalogItem[];
  screenTitle?: string;
}

export const StorageVideoAdmin: React.FC<StorageVideoAdminProps> = ({
  catalog = TERRORISMO_VIDEO_CATALOG,
  screenTitle = 'Terrorismo y Pacificación',
}) => {
  const [detectedVideos, setDetectedVideos] = useState<Record<string, DetectedVideoInfo>>(
    nativeVideoService.getDetectedVideos()
  );
  const [isScanning, setIsScanning] = useState(false);
  const [scannedDirs, setScannedDirs] = useState<string[]>([]);
  const [customPath, setCustomPath] = useState(
    localStorage.getItem('kiosk_custom_video_path') || ''
  );
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);
  const [permStatus, setPermStatus] = useState<PermissionStatus | null>(null);

  const checkPerms = async () => {
    const p = await nativeVideoService.checkPermissions();
    setPermStatus(p);
  };

  useEffect(() => {
    checkPerms();
    const unsub = nativeVideoService.subscribe(() => {
      setDetectedVideos({ ...nativeVideoService.getDetectedVideos() });
    });
    return () => unsub();
  }, []);

  const handleRequestPermissions = async () => {
    try {
      await nativeVideoService.requestPermissions();
      setTimeout(() => {
        checkPerms();
      }, 1500);
    } catch (err: any) {
      setStatusMsg({ text: 'Error al solicitar permisos: ' + (err?.message || err), type: 'err' });
    }
  };

  const handleOpenSettings = async () => {
    await nativeVideoService.openAppSettings();
  };

  const handleScan = async () => {
    setIsScanning(true);
    setStatusMsg(null);
    try {
      await checkPerms();
      const res = await nativeVideoService.scanStorageVideos(customPath || undefined);
      setDetectedVideos({ ...nativeVideoService.getDetectedVideos() });
      if (res && res.scannedDirs) {
        setScannedDirs(res.scannedDirs);
      }
      setStatusMsg({
        text: `Escaneo completado: ${res.totalFound} video(s) físico(s) encontrado(s) en la TV.`,
        type: 'ok',
      });
    } catch (err: any) {
      setStatusMsg({
        text: 'Error durante el escaneo: ' + (err?.message || err),
        type: 'err',
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleSavePath = () => {
    localStorage.setItem('kiosk_custom_video_path', customPath.trim());
    setStatusMsg({ text: 'Ruta de almacenamiento guardada correctamente.', type: 'ok' });
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleTestPlay = (key: string, label: string) => {
    nativeVideoService.playVideo(key, {
      title: `Prueba Admin: ${label}`,
      forceInternalActivity: true,
      onFallback: () => {
        alert(`El video "${label}" no se encuentra en el almacenamiento local de la TV.`);
      },
    });
  };

  const isNative = nativeVideoService.isNative();
  const detectedKeys = Object.keys(detectedVideos);

  const catalogKeys = new Set(catalog.map((c) => c.key.toLowerCase()));
  const extraVideos = Object.entries(detectedVideos).filter(([k, v]) => {
    const cleanK = k.toLowerCase();
    const cleanFilename = v.filename.replace(/\.mp4$/i, '').toLowerCase();
    const isCatalogItem = catalog.some((cat) => {
      const itemDetected = nativeVideoService.getVideo(cat.key);
      return itemDetected && itemDetected.path === v.path;
    });
    return !isCatalogItem && !catalogKeys.has(cleanK) && !catalogKeys.has(cleanFilename);
  });

  return (
    <div className="space-y-6">
      {/* Banner de Permisos en Android TV */}
      {isNative && permStatus && !permStatus.hasPermission && (
        <div className="p-4 rounded-2xl bg-amber-950/80 border-2 border-amber-500/80 text-amber-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-amber-400 flex-shrink-0 animate-pulse" />
            <div>
              <h4 className="text-sm font-black text-white uppercase tracking-wider">
                Permiso de Acceso a Todos los Archivos Requerido (Android 11+)
              </h4>
              <p className="text-xs text-amber-300/90 mt-0.5">
                Para leer memorias USB y el almacenamiento interno en Android TV, la app necesita el permiso de administración total de archivos.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 flex-shrink-0 w-full md:w-auto">
            <button
              onClick={handleRequestPermissions}
              className="flex-1 md:flex-initial px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg cursor-pointer"
            >
              Conceder Permiso
            </button>
            <button
              onClick={handleOpenSettings}
              className="px-3 py-2.5 rounded-xl bg-slate-900 border border-amber-500/40 hover:bg-slate-800 text-amber-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              title="Abrir Ajustes de la Aplicación"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Ajustes</span>
            </button>
          </div>
        </div>
      )}

      {/* Banner de Estado de la Plataforma */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`p-4 rounded-2xl border flex items-center gap-3.5 ${
          isNative
            ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
            : 'bg-cyan-950/30 border-cyan-500/30 text-cyan-300'
        }`}>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
            isNative ? 'bg-emerald-900/60 text-emerald-400' : 'bg-cyan-900/40 text-cyan-400'
          }`}>
            <Tv className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider block opacity-70">
              Plataforma del Dispositivo
            </span>
            <span className="text-sm font-black text-white block">
              {isNative ? 'Android TV Nativa (MediaTek)' : 'Navegador Web / Modo Simulación'}
            </span>
            <span className="text-[11px] opacity-80 block">
              {isNative
                ? (permStatus?.hasPermission ? '✓ Permisos de almacenamiento concedidos' : '⚠️ Requiere permiso de almacenamiento')
                : 'En la TV física leerá desde almacenamiento interno o USB'}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center flex-shrink-0 text-emerald-400">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider block text-slate-400">
              Videos Detectados en TV
            </span>
            <span className="text-sm font-black text-white block">
              {detectedKeys.length} clave(s) indexada(s)
            </span>
            <span className="text-[11px] text-slate-400 block">
              Escaneo recursivo profundo activo (4 niveles)
            </span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider block text-slate-400">
              Acción de Detección
            </span>
            <span className="text-xs font-bold text-white block">
              Escanear Almacenamiento TV
            </span>
            <span className="text-[10px] text-slate-500 block">
              Busca en /storage, /Movies, /Download, USBs
            </span>
          </div>
          <button
            onClick={handleScan}
            disabled={isScanning}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg cursor-pointer flex-shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'Escaneando...' : 'Escanear TV'}</span>
          </button>
        </div>
      </div>

      {/* Mensaje de Estado */}
      {statusMsg && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2.5 ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
              : 'bg-red-950/60 border-red-500/50 text-red-200'
          }`}
        >
          {statusMsg.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Configuración de Ruta Personalizada */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
          <Settings className="w-4 h-4" /> Configuración de Directorio de Videos en la TV (Opcional)
        </h3>
        <p className="text-[11px] text-slate-400">
          El sistema escanea recursivamente <code className="text-emerald-300 font-mono">/storage/emulated/0/ejercito_videos</code>, <code className="text-emerald-300 font-mono">videos_para_tv</code>, <code className="text-emerald-300 font-mono">Movies</code>, <code className="text-emerald-300 font-mono">Download</code> y pendrives USB. Si los videos están en otra carpeta específica:
        </p>
        <div className="flex gap-2.5 max-w-2xl">
          <input
            type="text"
            placeholder="Ej: /storage/emulated/0/ejercito_videos o /storage/1234-5678/videos"
            value={customPath}
            onChange={(e) => setCustomPath(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
          />
          <button
            onClick={handleSavePath}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Guardar Ruta</span>
          </button>
        </div>
      </div>

      {/* Catálogo de Videos de la Pantalla */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
            <Film className="w-4 h-4 text-emerald-400" /> Catálogo de Videos: {screenTitle}
          </h3>
          <span className="text-[11px] text-slate-400">
            {catalog.filter((v) => nativeVideoService.hasVideoInStorage(v.key)).length} de {catalog.length} detectados en la TV
          </span>
        </div>

        <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl overflow-hidden bg-slate-950/40">
          {catalog.map((item) => {
            const detected = nativeVideoService.getVideo(item.key);
            return (
              <div
                key={item.key}
                className="p-4 flex items-center justify-between gap-4 hover:bg-slate-900/50 transition-colors flex-wrap sm:flex-nowrap"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5">
                    {detected ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-[10px] font-black">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" /> EN TV
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950/80 border border-amber-500/40 text-amber-300 text-[10px] font-black">
                        <AlertCircle className="w-3 h-3 text-amber-400" /> NO DETECTADO
                      </span>
                    )}
                    <span className="font-bold text-white text-xs">{item.label}</span>
                    <span className="text-[11px] text-slate-500 font-mono">({item.filename})</span>
                  </div>

                  {detected ? (
                    <div className="mt-1 flex items-center gap-3 text-[11px] text-emerald-300/80 font-mono">
                      <span className="truncate max-w-md">{detected.path}</span>
                      <span className="opacity-60 flex-shrink-0">
                        • {Math.round(detected.sizeBytes / 1024 / 1024)} MB
                      </span>
                    </div>
                  ) : (
                    <p className="mt-1 text-[11px] text-slate-500">
                      No localizado en almacenamiento interno ni USB. Coloque el archivo en la TV o conecte un pendrive.
                    </p>
                  )}
                </div>

                <button
                  onClick={() => handleTestPlay(item.key, item.label)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-emerald-600 hover:text-slate-950 text-slate-200 font-bold text-xs transition-all flex-shrink-0 cursor-pointer"
                  title="Probar reproducción nativa a pantalla completa con ExoPlayer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Probar</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Videos Adicionales Detectados */}
      {extraVideos.length > 0 && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <FolderSearch className="w-4 h-4 text-cyan-400" /> Otros Videos Encontrados en la TV ({extraVideos.length})
          </h3>
          <p className="text-[11px] text-slate-400">
            Videos presentes en las carpetas de la TV o memorias USB que no forman parte del catálogo fijo:
          </p>
          <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl overflow-hidden bg-slate-950/40">
            {extraVideos.map(([key, video]) => (
              <div key={key} className="p-3 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0 flex-1">
                  <span className="font-mono text-white font-bold">{video.filename}</span>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">
                    {video.path} • {Math.round(video.sizeBytes / 1024 / 1024)} MB
                  </p>
                </div>
                <button
                  onClick={() => handleTestPlay(key, video.filename)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-cyan-600 text-slate-200 hover:text-white font-bold text-[11px] transition-all flex-shrink-0"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Probar</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rutas Escaneadas (Información Diagnóstica) */}
      {scannedDirs.length > 0 && (
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-2">
            Directorios Raíz Analizados en la TV (Exploración recursiva hasta 4 niveles):
          </span>
          <div className="flex flex-wrap gap-1.5">
            {scannedDirs.map((dir, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400"
              >
                {dir}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
