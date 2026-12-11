import React from 'react';
import { createPortal } from 'react-dom';
import { X, Play, Film, CheckCircle2, Tv, Clock } from 'lucide-react';
import { nativeVideoService } from '../services/nativeVideoService';

export interface FujimoriVideoItem {
  id: string;
  key: string;
  title: string;
  subtitle: string;
  description: string;
  duration: string;
  badge: string;
  filename: string;
  fallbackUrl: string;
  poster: string;
  youtubeUrl?: string;
}

export const FUJIMORI_VIDEOS: FujimoriVideoItem[] = [
  {
    id: 'belaunde-1',
    key: 'belaunde',
    title: 'Fernando Belaúnde Terry: "Se trata de una banda de asesinos"',
    subtitle: 'Declaraciones sobre la subversión y defensa de las víctimas (1982)',
    description: 'Firme posición del Presidente constitucional en Panorama rechazando categorizaciones políticas a los grupos terroristas y reivindicando los derechos de la población pacífica.',
    duration: '01:17 min',
    badge: 'Panorama • 1982',
    filename: 'BELAUNDE.mp4',
    fallbackUrl: '/assets/terrorismo/BELAUNDE.mp4',
    poster: '/assets/terrorismo/thumb_belaunde.jpg',
  },
  {
    id: 'chavin-1',
    key: 'chavindehuantar',
    title: '1997 Operación Chavín de Huántar: Declaraciones Presidente Fujimori',
    subtitle: 'Declaraciones tras el rescate en la residencia del embajador de Japón',
    description: 'Palabras del Presidente de la República inmediatamente después de la exitosa incursión de comandos y liberación de 71 rehenes.',
    duration: '02:08 min',
    badge: 'Chavín de Huántar • 1997',
    filename: 'CHAVINDEHUANTAR.mp4',
    fallbackUrl: '/assets/terrorismo/CHAVINDEHUANTAR.mp4',
    poster: '/assets/terrorismo/thumb_chavindehuantar.jpg',
  },
  {
    id: 'chavin-2',
    key: 'chavindehuantar2',
    title: 'Alberto Fujimori: Operación Chavín de Huántar',
    subtitle: 'Reseña militar y mensaje presidencial detallando la victoria',
    description: 'Cobertura del mensaje y análisis táctico del operativo de inteligencia y rescate militar reconocido a nivel mundial.',
    duration: '10:05 min',
    badge: 'Rescate Militar',
    filename: 'CHAVINDEHUANTAR2.mp4',
    fallbackUrl: '/assets/terrorismo/CHAVINDEHUANTAR2.mp4',
    poster: '/assets/terrorismo/thumb_chavindehuantar2.jpg',
  },
  {
    id: 'chavin-operacion-documental',
    key: 'chavin_operacion_documental',
    title: 'Operación Militar Chavín de Huántar: Documental',
    subtitle: 'Registro documental completo de la incursión y rescate de los 71 rehenes',
    description: 'Documental militar con las acciones tácticas del comando conjunto en la liberación de la residencia y derrota definitiva del MRTA.',
    duration: '15:47 min',
    badge: 'Documental Militar • 1997',
    filename: 'OPERACION_MILITAR_CHAVIN_DE_HUANTAR.mp4',
    fallbackUrl: '/assets/terrorismo/OPERACION_MILITAR_CHAVIN_DE_HUANTAR.mp4',
    poster: '/assets/terrorismo/thumb_chavin_operacion.jpg',
  },
  {
    id: 'escoria-terrorista',
    key: 'fujimorialaescoriaterrorista',
    title: 'Fujimori a la escoria terrorista: "Aquellos que desangran a nuestro país van a ser eliminados"',
    subtitle: 'Mensaje frontal a los grupos subversivos armados',
    description: 'Firme posición y advertencia constitucional del Jefe del Estado contra Sendero Luminoso y el MRTA para restablecer el orden interno.',
    duration: '01:04 min',
    badge: 'Mensaje a la Nación',
    filename: 'FUJIMORIALAESCORIATERRORISTA.mp4',
    fallbackUrl: '/assets/terrorismo/FUJIMORIALAESCORIATERRORISTA.mp4',
    poster: '/assets/terrorismo/thumb_fujimorialaescoriaterrorista.jpg',
  },
  {
    id: 'no-negocia',
    key: 'conterroristasnosnegocia',
    title: 'Alberto Fujimori: "Con terroristas no se negocia"',
    subtitle: 'Doctrina de no concesión frente a la violencia y el chantaje',
    description: 'Declaración enfática y principio rector del Estado peruano de rechazo absoluto al chantaje de los grupos subversivos.',
    duration: '03:32 min',
    badge: 'Doctrina de Pacificación',
    filename: 'CONTERRORISTASNOSNEGOCIA.mp4',
    fallbackUrl: '/assets/terrorismo/CONTERRORISTASNOSNEGOCIA.mp4',
    poster: '/assets/terrorismo/thumb_conterroristasnosnegocia.jpg',
  },
  {
    id: 'alan-1',
    key: 'alangarcia',
    title: 'Alan García: "El terrorismo derrotado no se burlará del Perú"',
    subtitle: 'Mensaje a la Nación sobre reparaciones y firmeza del Estado',
    description: 'Posición categórica del Estado peruano denegando indemnizaciones a criminales terroristas y priorizando el resarcimiento a las víctimas.',
    duration: '00:55 min',
    badge: 'Mensaje a la Nación',
    filename: 'ALANGARCIA.mp4',
    fallbackUrl: '/assets/terrorismo/ALANGARCIA.mp4',
    poster: '/assets/terrorismo/thumb_alangarcia.jpg',
  },
  {
    id: 'alan-2',
    key: 'alangarcia_libertad',
    title: 'Alan García: "Ningún carnicero terrorista saldrá en libertad"',
    subtitle: 'Declaraciones presidenciales contra la impunidad y apología terrorista',
    description: 'Firme posición del mandatario asegurando que ningún cabecilla subversivo saldrá libre y advirtiendo intervención enérgica ante intentos de infiltración.',
    duration: '01:12 min',
    badge: 'Declaraciones • Firmeza',
    filename: 'ALANGARCIA_LIBERTAD.mp4',
    fallbackUrl: '/assets/terrorismo/ALANGARCIA_LIBERTAD.mp4',
    poster: '/assets/terrorismo/thumb_alangarcia_libertad.jpg',
  },
];

interface FujimoriVideosModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectVideoForWebPlayer: (video: {
    url: string;
    poster: string;
    title: string;
    subtitle: string;
    badge: string;
    accentColor: 'sky' | 'red' | 'amber';
  }) => void;
}

export const FujimoriVideosModal: React.FC<FujimoriVideosModalProps> = ({
  isOpen,
  onClose,
  onSelectVideoForWebPlayer,
}) => {
  if (!isOpen) return null;

  const handlePlayVideo = (item: FujimoriVideoItem) => {
    nativeVideoService.playVideo(item.key, {
      fallbackUrl: item.fallbackUrl,
      title: item.title,
      onFallback: () => {
        onClose();
        onSelectVideoForWebPlayer({
          url: item.fallbackUrl,
          poster: item.poster,
          title: item.title,
          subtitle: item.subtitle,
          badge: item.badge,
          accentColor: 'sky',
        });
      },
    });
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/85 backdrop-blur-md animate-fade-in select-none"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl bg-gradient-to-b from-slate-900 via-[#061525] to-slate-950 border-2 border-sky-500/50 rounded-2xl md:rounded-3xl shadow-[0_0_60px_rgba(14,165,233,0.35)] overflow-hidden flex flex-col max-h-[92vh] animate-scale-up"
      >
        {/* Glow de fondo */}
        <div className="absolute top-0 right-1/4 w-96 h-40 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-32 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Encabezado del Modal */}
        <div className="relative z-10 px-5 py-4 md:px-7 md:py-5 border-b border-sky-500/25 flex items-center justify-between bg-slate-950/70">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-sky-950 border-2 border-sky-500/60 p-1 flex items-center justify-center shadow-lg shadow-sky-950/50 flex-shrink-0">
              <Film className="w-6 h-6 text-sky-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="bg-sky-950/90 text-sky-300 text-[9px] md:text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-sky-500/40">
                  REGISTRO AUDIOVISUAL
                </span>
                <span className="text-[10px] text-sky-400 font-bold hidden sm:inline">
                  • {FUJIMORI_VIDEOS.length} VIDEOS DOCUMENTALES
                </span>
              </div>
              <h3 className="text-lg md:text-xl font-black text-white tracking-wide truncate">
                LA LUCHA CONTRA EL TERRORISMO
              </h3>
              <p className="text-xs text-slate-300 font-normal truncate">
                Declaraciones presidenciales, Operación Chavín de Huántar y doctrina del Estado frente al terrorismo
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-slate-800/80 hover:bg-sky-600 border border-slate-700 hover:border-sky-400 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer flex-shrink-0 ml-3"
            title="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lista de Videos en Cuadrícula 2x2 */}
        <div className="relative z-10 p-4 md:p-6 overflow-y-auto no-scrollbar grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-4.5">
          {FUJIMORI_VIDEOS.map((item) => {
            const isLocal = nativeVideoService.hasVideoInStorage(item.key);
            return (
              <div
                key={item.id}
                onClick={() => handlePlayVideo(item)}
                className="group relative bg-slate-900/90 hover:bg-slate-850 border-2 border-sky-500/30 hover:border-sky-400 rounded-2xl p-3.5 md:p-4 flex flex-col justify-between shadow-xl hover:shadow-[0_0_30px_rgba(56,189,248,0.25)] hover:scale-[1.015] transition-all cursor-pointer overflow-hidden touch-active"
              >
                <div className="flex gap-3.5">
                  {/* Thumbnail con botón Play */}
                  <div className="relative w-32 h-20 md:w-36 md:h-22 rounded-xl overflow-hidden border border-sky-500/40 bg-black flex-shrink-0 shadow-md">
                    <img
                      src={item.poster}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 flex items-center justify-center transition-colors">
                      <div className="w-9 h-9 rounded-full bg-sky-500 text-slate-950 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-sky-400 transition-transform">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </div>
                    </div>
                    {/* Duración */}
                    <div className="absolute bottom-1 right-1 bg-black/80 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold text-sky-300 border border-sky-500/30">
                      {item.duration}
                    </div>
                  </div>

                  {/* Contenido Textual */}
                  <div className="min-w-0 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="bg-sky-950 text-sky-300 text-[8.5px] font-black uppercase tracking-wider px-2 py-0.5 rounded border border-sky-500/40">
                          {item.badge}
                        </span>
                        {isLocal && (
                          <span className="flex items-center gap-1 text-[8.5px] text-emerald-400 font-bold bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-500/40">
                            <CheckCircle2 className="w-2.5 h-2.5" /> En TV
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs md:text-sm font-bold text-white group-hover:text-sky-200 transition-colors line-clamp-2 leading-tight">
                        {item.title}
                      </h4>
                      <p className="text-[10.5px] md:text-[11px] text-slate-400 mt-1 line-clamp-2 leading-snug">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Barra de acción inferior */}
                <div className="mt-3 pt-2.5 border-t border-sky-500/20 flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-sky-400" /> {item.duration}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-black text-sky-400 group-hover:text-sky-300">
                    <span>REPRODUCIR VIDEO</span>
                    <Play className="w-3 h-3 fill-current" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pie de Página */}
        <div className="relative z-10 px-5 py-3 md:px-6 md:py-3.5 bg-slate-950/90 border-t border-sky-500/20 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Tv className="w-4 h-4 text-sky-400" />
            <span className="text-[11px] md:text-xs">
              Optimizado para reproducción en pantalla completa en el Kiosco Interactivo
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
