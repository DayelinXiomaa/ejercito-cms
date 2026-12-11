import React, { useState, useEffect } from 'react';
import { HardDrive, RefreshCw, Play, CheckCircle2, AlertCircle, Settings, X, Film } from 'lucide-react';
import { nativeVideoService, type DetectedVideoInfo } from '../services/nativeVideoService';

interface StorageVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ALL_VIDEO_KEYS = [
  { key: '1de', label: 'I División de Ejército (idivision.mp4)' },
  { key: '2de', label: 'II División de Ejército (iidivision.mp4)' },
  { key: '3de', label: 'III División de Ejército (iiidivision.mp4)' },
  { key: '4de', label: 'IV División de Ejército (ivdivision.mp4)' },
  { key: '5de', label: 'V División de Ejército (vdivision.mp4)' },
  { key: 'ae', label: 'Aviación del Ejército (aviaciondelejercito.mp4)' },
  { key: 'himno', label: 'Himno del Ejército (himno_ejercito.mp4)' },
  { key: 'roles', label: 'Roles del Ejército (roles_ejercito.mp4)' },
  { key: 'construccion-cge', label: 'Construcción CGE (construccion_cge.mp4)' },
];

export const StorageVideoModal: React.FC<StorageVideoModalProps> = ({ isOpen, onClose }) => {
  const [detectedVideos, setDetectedVideos] = useState<Record<string, DetectedVideoInfo>>(
    nativeVideoService.getDetectedVideos()
  );
  const [isScanning, setIsScanning] = useState(false);
  const [customPath, setCustomPath] = useState(
    localStorage.getItem('kiosk_custom_video_path') || ''
  );
  const [autoPlayOnStartup, setAutoPlayOnStartup] = useState(
    localStorage.getItem('kiosk_autoplay_on_startup') === 'true'
  );
  const [autoPlayKey, setAutoPlayKey] = useState(
    localStorage.getItem('kiosk_autoplay_key') || 'himno'
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsub = nativeVideoService.subscribe(() => {
      setDetectedVideos({ ...nativeVideoService.getDetectedVideos() });
    });
    return () => unsub();
  }, []);

  if (!isOpen) return null;

  const handleScan = async () => {
    setIsScanning(true);
    setStatusMsg(null);
    try {
      const res = await nativeVideoService.scanStorageVideos(customPath || undefined);
      setDetectedVideos({ ...nativeVideoService.getDetectedVideos() });
      setStatusMsg(`Escaneo finalizado: ${res.totalFound} videos detectados en el almacenamiento.`);
    } catch (err: any) {
      setStatusMsg('Error durante el escaneo: ' + (err?.message || err));
    } finally {
      setIsScanning(false);
    }
  };

  const handleSaveSettings = () => {
    localStorage.setItem('kiosk_custom_video_path', customPath.trim());
    localStorage.setItem('kiosk_autoplay_on_startup', autoPlayOnStartup ? 'true' : 'false');
    localStorage.setItem('kiosk_autoplay_key', autoPlayKey);
    setStatusMsg('Configuración guardada correctamente.');
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleTestPlay = (key: string) => {
    nativeVideoService.playVideo(key, {
      title: `Prueba Nativa - ${key}`,
      onFallback: () => {
        alert('Este video no está en el almacenamiento local de la TV. Reproduciendo fallback web.');
      },
    });
  };

  const isNative = nativeVideoService.isNative();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fade-in select-none">
      <div className="bg-slate-950 border border-emerald-500/40 rounded-2xl w-full max-w-2xl overflow-hidden shadow-[0_0_50px_rgba(16,185,129,0.2)] flex flex-col max-h-[90vh]">
        {/* Cabecera */}
        <div className="px-6 py-4 border-b border-emerald-500/20 flex items-center justify-between bg-emerald-950/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-900/50 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-white flex items-center gap-2">
                Almacenamiento TV MediaTek • Videos Nativo
              </h2>
              <p className="text-[11px] text-emerald-400/80">
                {isNative
                  ? 'Modo Android Nativo activo — Decodificación acelerada por hardware'
                  : 'Modo Web/Navegador (Simulación) — En la TV leerá desde /storage/'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contenido con scroll */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-200 text-xs">
          {/* Opciones de inicio automático */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
              <Settings className="w-4 h-4" /> Configuración de Auto-Inicio
            </h3>

            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-white block">Reproducir al cargar la aplicación</span>
                <span className="text-[11px] text-slate-400">
                  Abre inmediatamente a pantalla completa el video seleccionado con el reproductor nativo
                </span>
              </div>
              <input
                type="checkbox"
                checked={autoPlayOnStartup}
                onChange={(e) => setAutoPlayOnStartup(e.target.checked)}
                className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
              />
            </div>

            {autoPlayOnStartup && (
              <div className="pt-2">
                <label className="block text-[11px] text-slate-400 mb-1">Video a reproducir al inicio:</label>
                <select
                  value={autoPlayKey}
                  onChange={(e) => setAutoPlayKey(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-medium"
                >
                  {ALL_VIDEO_KEYS.map((v) => (
                    <option key={v.key} value={v.key}>
                      {v.label} {detectedVideos[v.key] ? '✔ (Detectado en TV)' : '⚠ (No detectado)'}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Ruta de carpeta personalizada en la TV (Opcional):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ej: /storage/emulated/0/ejercito_videos o /storage/USB..."
                  value={customPath}
                  onChange={(e) => setCustomPath(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono text-[11px]"
                />
                <button
                  onClick={handleSaveSettings}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-lg transition-colors"
                >
                  Guardar
                </button>
              </div>
            </div>
          </div>

          {/* Estado de Escaneo y Botón de re-escaneo */}
          <div className="flex items-center justify-between bg-slate-900/50 p-3 rounded-xl border border-slate-800">
            <div>
              <span className="font-bold text-white text-xs block">
                Videos en Storage TV: {Object.keys(detectedVideos).length} de {ALL_VIDEO_KEYS.length} detectados
              </span>
              <span className="text-[10px] text-slate-400">
                Ubicaciones escaneadas: /storage/emulated/0/Movies, Download, USBs externos
              </span>
            </div>
            <button
              onClick={handleScan}
              disabled={isScanning}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold rounded-xl flex items-center gap-2 transition-all shadow-md cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
              {isScanning ? 'Escaneando...' : 'Escanear TV'}
            </button>
          </div>

          {statusMsg && (
            <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-emerald-300 text-[11px]">
              {statusMsg}
            </div>
          )}

          {/* Lista de videos */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Film className="w-4 h-4 text-emerald-400" /> Catálogo de Videos de la Pantalla
            </h3>

            <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl bg-slate-900/40 overflow-hidden">
              {ALL_VIDEO_KEYS.map((v) => {
                const detected = detectedVideos[v.key];
                return (
                  <div key={v.key} className="p-3 flex items-center justify-between hover:bg-slate-900/60 transition-colors">
                    <div className="min-w-0 flex-1 pr-3">
                      <div className="flex items-center gap-2">
                        {detected ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-amber-400/70 flex-shrink-0" />
                        )}
                        <span className="font-bold text-white text-xs truncate">{v.label}</span>
                      </div>
                      {detected ? (
                        <p className="text-[10px] text-emerald-300/80 font-mono mt-0.5 truncate">
                          {detected.path} ({Math.round(detected.sizeBytes / 1024 / 1024)} MB)
                        </p>
                      ) : (
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          No detectado en storage externo — Usando video empaquetado en app
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => handleTestPlay(v.key)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-emerald-600 hover:text-slate-950 text-slate-300 font-bold rounded-lg flex items-center gap-1.5 text-[10px] transition-all flex-shrink-0 cursor-pointer"
                      title="Probar reproducción nativa a pantalla completa"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      Probar
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Pie */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/40 flex justify-between items-center text-[10px] text-slate-400">
          <span>Presione SALIR o la tecla BACK en el mando para volver</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
