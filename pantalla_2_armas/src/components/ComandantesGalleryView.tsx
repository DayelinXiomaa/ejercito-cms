import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  X,
  Search,
  Play,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Calendar,
  ZoomIn,
  ArrowLeft,
} from 'lucide-react';
import comandantesData from '../data/comandantes_generales.json';
import { nativeVideoService } from '../services/nativeVideoService';
import { useArmaAudio } from '../hooks/useArmaAudio';
import { useArmas } from '../context/ArmasContext';
import { useI18n } from '../context/I18nContext';
import { VideoPlayerModal } from './VideoPlayerModal';
import { CmsStorageManager } from '../services/CmsStorageManager';

export interface Comandante {
  id: string;
  orden: number;
  paginaPdf: number;
  nombreCompleto: string;
  grado: string;
  grado_en?: string;
  grado_qu?: string;
  periodo: string;
  periodo_en?: string;
  periodo_qu?: string;
  biografia: string;
  biografia_en?: string;
  biografia_qu?: string;
  imagen: string;
}

interface ComandantesGalleryViewProps {
  onClose: () => void;
  videoUrl?: string;
  himnoUrl?: string;
}

const formatPeriod = (period: string | undefined, lang: string): string => {
  if (!period) return lang === 'en' ? 'Historical' : lang === 'qu' ? 'Wiñaykawsay' : 'Histórico';
  if (lang === 'en') {
    return period
      .replace(/\bENE\b/gi, 'JAN')
      .replace(/\bABR\b/gi, 'APR')
      .replace(/\bAGO\b/gi, 'AUG')
      .replace(/\bSET\b/gi, 'SEP')
      .replace(/\bDIC\b/gi, 'DEC');
  }
  return period;
};

export const ComandantesGalleryView: React.FC<ComandantesGalleryViewProps> = ({
  onClose,
  videoUrl = '/assets/multimedia/videos/comandantes.mp4',
  himnoUrl = '/assets/multimedia/audio/himnodelejercito.mp3',
}) => {
  const { selectedCmdteIndex, setSelectedCmdteIndex } = useArmas();
  const { t, language } = useI18n();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [fullscreenImage, setFullscreenImage] = useState<{ url: string; title: string } | null>(null);
  const [activeVideo, setActiveVideo] = useState<{ url: string; title: string } | null>(null);
  const [showInstitucionalModal, setShowInstitucionalModal] = useState<boolean>(false);

  const gridScrollRef = useRef<HTMLDivElement>(null);
  const savedGridScrollRef = useRef<number>(0);

  // Himno audio player
  const { isPlaying, isMuted, toggleMute } = useArmaAudio({
    audioUrl: himnoUrl,
    isPausedExternally: Boolean(activeVideo),
  });

  const [comandantesList, setComandantesList] = useState<Comandante[]>(() => {
    return CmsStorageManager.loadContent<Comandante[]>('armas', 'comandantes', comandantesData as Comandante[]);
  });

  useEffect(() => {
    const unsubscribe = CmsStorageManager.onContentChange((detail) => {
      if ((detail.screen === 'armas' && (detail.resource === 'comandantes' || !detail.resource)) || detail.screen === '*') {
        const updated = CmsStorageManager.loadContent<Comandante[]>('armas', 'comandantes', comandantesData as Comandante[]);
        setComandantesList(updated);
      }
    });
    return unsubscribe;
  }, []);

  const allComandantes: Comandante[] = comandantesList;

  // Filter commanders by search query
  const filteredComandantes = useMemo(() => {
    if (!searchQuery.trim()) return allComandantes;
    const q = searchQuery.toLowerCase().trim();
    return allComandantes.filter(
      (c) =>
        c.nombreCompleto.toLowerCase().includes(q) ||
        c.periodo.toLowerCase().includes(q) ||
        c.grado.toLowerCase().includes(q) ||
        c.biografia.toLowerCase().includes(q)
    );
  }, [allComandantes, searchQuery]);

  // Restore scroll when returning to grid
  useEffect(() => {
    if (selectedCmdteIndex === null && gridScrollRef.current) {
      requestAnimationFrame(() => {
        if (gridScrollRef.current) {
          gridScrollRef.current.scrollTop = savedGridScrollRef.current;
        }
      });
    }
  }, [selectedCmdteIndex]);

  const handleSelectCommander = (indexInAll: number) => {
    if (gridScrollRef.current) {
      savedGridScrollRef.current = gridScrollRef.current.scrollTop;
    }
    setSelectedCmdteIndex(indexInAll);
  };

  const handlePrev = () => {
    if (selectedCmdteIndex === null) return;
    if (selectedCmdteIndex > 0) {
      setSelectedCmdteIndex(selectedCmdteIndex - 1);
    } else {
      setSelectedCmdteIndex(allComandantes.length - 1); // Wrap around
    }
  };

  const handleNext = () => {
    if (selectedCmdteIndex === null) return;
    if (selectedCmdteIndex < allComandantes.length - 1) {
      setSelectedCmdteIndex(selectedCmdteIndex + 1);
    } else {
      setSelectedCmdteIndex(0); // Wrap around
    }
  };

  const handlePlayVideo = () => {
    const videoTitle = 'Comandantes Generales del Ejército del Perú — Video Institucional';
    nativeVideoService.playVideo('comandantes_generales', {
      fallbackUrl: videoUrl,
      title: videoTitle,
      onFallback: () => {
        setActiveVideo({
          url: videoUrl,
          title: videoTitle,
        });
      },
    });
  };

  const currentCmdte = selectedCmdteIndex !== null ? allComandantes[selectedCmdteIndex] : null;

  return (
    <div className="flex-1 min-h-0 bg-slate-900/90 backdrop-blur-2xl rounded-3xl border border-emerald-500/30 overflow-hidden shadow-2xl animate-fade-in flex flex-col justify-between select-none">
      {/* ============================================================ */}
      {/* TOP BAR                                                      */}
      {/* ============================================================ */}
      <div className="px-5 py-3 md:px-7 md:py-3.5 bg-slate-950/95 border-b border-emerald-500/20 flex items-center justify-between gap-4 flex-shrink-0 z-20 backdrop-blur-xl">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600 hover:text-slate-950 transition-all shadow-xl text-xs font-black min-h-[40px] touch-active flex-shrink-0 cursor-pointer"
            title={t.close || "Cerrar galería"}
          >
            <X className="w-4 h-4 text-emerald-400" />
            <span>{t.close || 'Cerrar'}</span>
          </button>


          <div className="min-w-0 flex items-center gap-2.5">
            <div className="w-3.5 h-3.5 rounded-full border border-white/60 bg-emerald-600 shadow flex-shrink-0" />
            <h2 className="text-base md:text-xl font-black text-white truncate">
              {t.gallery_cmdte_title || 'COMANDANTES GENERALES DEL EJÉRCITO DEL PERÚ'}
            </h2>
          </div>
        </div>

        {/* Acciones: Audio + Video + Organigrama */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          {/* Botón Información Institucional y Organigrama */}
          <button
            onClick={() => setShowInstitucionalModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900/90 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-500/40 text-xs font-black transition-all shadow-md touch-active cursor-pointer"
            title="Ver Misión, Visión y Organigrama Institucional"
          >
            <span>{t.info_organigram || '🏛️ Info y Organigrama'}</span>
          </button>

          {/* Audio Himno */}
          {himnoUrl && (
            <button
              onClick={toggleMute}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black transition-all shadow-md touch-active border cursor-pointer ${
                isPlaying && !isMuted
                  ? 'bg-emerald-950/90 text-emerald-300 border-emerald-400/60 shadow-emerald-950/60'
                  : 'bg-slate-900/90 text-slate-400 border-slate-700 hover:text-white'
              }`}
              title={isPlaying && !isMuted ? 'Silenciar Himno Oficial' : 'Reproducir Himno Oficial'}
            >
              {isPlaying && !isMuted ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse flex-shrink-0" />
                  <span>{t.btn_anthem || 'Himno'}</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span>{t.btn_anthem || 'Himno'}</span>
                </>
              )}
            </button>
          )}

          {/* Botón Ver Video */}
          <button
            onClick={handlePlayVideo}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-slate-950 text-xs font-black transition-all shadow-lg shadow-emerald-950/60 touch-active cursor-pointer"
            title="Reproducir video institucional"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{t.btn_watch_video || 'Ver Video'}</span>
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* CONTENIDO PRINCIPAL: GRILLA DE THUMBNAILS O DETALLE          */}
      {/* ============================================================ */}
      {selectedCmdteIndex === null ? (
        /* ------------------------------------------------------------ */
        /* MODO 1: GRILLA DE THUMBNAILS                                 */
        /* ------------------------------------------------------------ */
        <div className="flex-1 min-h-0 flex flex-col p-4 md:p-6 overflow-hidden">
          {/* Banner de Información Institucional y Organigrama */}
          <div className="mb-4 p-4 rounded-2xl bg-gradient-to-r from-slate-950/95 via-emerald-950/30 to-slate-950/95 border border-emerald-500/30 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4 flex-shrink-0">
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                  {language === 'en'
                    ? 'Peruvian Army • Institutional Information'
                    : language === 'qu'
                    ? 'Piruw Awqaqpacha • Wasi Willakuy'
                    : 'Ejército del Perú • Información Institucional'}
                </span>
              </div>
              <h3 className="text-sm md:text-base font-black text-white">
                {language === 'en'
                  ? 'Defense, Sovereignty and National Integration'
                  : language === 'qu'
                  ? 'Amachay, Qispisqa Kay hinaspa Mamallaqta Huñunakuy'
                  : 'Defensa, Soberanía e Integración Nacional'}
              </h3>
              <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed text-justify">
                <strong>{language === 'en' ? 'Mission: ' : language === 'qu' ? "Llamk'ay Misión: " : 'Misión: '}</strong>
                {language === 'en'
                  ? 'Protect the nation and national interests from any threat or aggression using land military power, participate in Sinagerd actions, sustainable development, internal order, and foreign policy.'
                  : language === 'qu'
                  ? "Mamallaqtata allpa awqaq kallpawan amachay ima sasachakuymantapas, Sinagerd nisqapi llamk'ay, mamallaqta wiñariypi, ukhu kawsaypi hinaspa hawa suyukunawan kamachiykuna nisqanman hina."
                  : 'Proteger a la nación y los intereses nacionales de cualquier amenaza o agresión empleando el poder militar terrestre, participar en las acciones de Sinagerd, desarrollo sostenible del país, control del orden interno y política exterior.'}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-emerald-300">
                <span className="font-bold text-slate-400">
                  {language === 'en' ? 'Values:' : language === 'qu' ? 'Chaninkuna:' : 'Valores:'}
                </span>
                <span className="bg-slate-900 px-2 py-0.5 rounded border border-emerald-500/20">
                  {language === 'en' ? 'Discipline' : language === 'qu' ? 'Kamachikuy' : 'Disciplina'}
                </span>
                <span className="bg-slate-900 px-2 py-0.5 rounded border border-emerald-500/20">
                  {language === 'en' ? 'Service Vocation' : language === 'qu' ? "Llamk'ay Sunqu" : 'Vocación de servicio'}
                </span>
                <span className="bg-slate-900 px-2 py-0.5 rounded border border-emerald-500/20">
                  {language === 'en' ? 'Leadership' : language === 'qu' ? 'Pusaq Kay' : 'Liderazgo'}
                </span>
                <span className="bg-slate-900 px-2 py-0.5 rounded border border-emerald-500/20">
                  {language === 'en' ? 'Identity' : language === 'qu' ? 'Kikin Kay' : 'Identidad'}
                </span>
                <span className="bg-slate-900 px-2 py-0.5 rounded border border-emerald-500/20">
                  {language === 'en' ? 'Initiative' : language === 'qu' ? 'Qallariy Sunqu' : 'Iniciativa'}
                </span>
                <span className="bg-slate-900 px-2 py-0.5 rounded border border-emerald-500/20">
                  {language === 'en' ? 'Improvement' : language === 'qu' ? 'Ñawpaqman Riy' : 'Superación'}
                </span>
              </div>
            </div>

            {/* Thumbnail Interactivo del Organigrama */}
            <div
              onClick={() => setFullscreenImage({
                url: '/assets/armas/organigrama_ejercito.png',
                title: language === 'en' ? 'Peruvian Army Organizational Chart' : language === 'qu' ? 'Piruw Awqaqpachapa Organigraman' : 'Organigrama del Ejército del Perú'
              })}
              className="w-full md:w-56 h-28 bg-white/95 rounded-xl border-2 border-emerald-400 overflow-hidden shadow-lg group/org cursor-pointer relative flex items-center justify-center p-1 flex-shrink-0 hover:scale-[1.02] transition-transform"
            >
              <img
                src="/assets/armas/organigrama_ejercito.png"
                alt={language === 'en' ? 'Peruvian Army Organizational Chart' : language === 'qu' ? 'Piruw Awqaqpachapa Organigraman' : 'Organigrama del Ejército del Perú'}
                className="w-full h-full object-contain"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover/org:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-white text-[11px] font-black p-2 text-center">
                <ZoomIn className="w-5 h-5 text-emerald-400 animate-pulse" />
                <span>{language === 'en' ? 'View HD Org Chart' : language === 'qu' ? 'HD Organigrama Qhaway' : 'Ver Organigrama HD'}</span>
              </div>
              <div className="absolute bottom-1 right-1 bg-black/80 text-[9px] font-extrabold text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/40">
                🔍 {language === 'en' ? 'Org Chart' : language === 'qu' ? 'Organigrama' : 'Organigrama'}
              </div>
            </div>
          </div>

          {/* Barra de Búsqueda y Conteo */}
          <div className="flex items-center justify-between gap-4 mb-3 flex-shrink-0">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-emerald-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={t.search_cmdte_placeholder || 'Buscar por nombre, período o grado...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950/90 border border-emerald-500/30 rounded-full pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 shadow-inner"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="text-xs text-emerald-400/90 font-bold bg-slate-950/80 px-3.5 py-1.5 rounded-full border border-emerald-500/20">
              <span>{filteredComandantes.length} {language === 'en' ? 'of' : language === 'qu' ? '/' : 'de'} {allComandantes.length} {t.total_registered || 'Registrados'}</span>
            </div>
          </div>

          {/* Grilla de Miniaturas */}
          <div
            ref={gridScrollRef}
            className="flex-1 min-h-0 overflow-y-auto kiosk-scroll grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 p-1 content-start auto-rows-max"
          >
            {filteredComandantes.map((cmdte) => {
              const originalIndex = allComandantes.findIndex((c) => c.id === cmdte.id);
              return (
                <button
                  key={cmdte.id}
                  onClick={() => handleSelectCommander(originalIndex)}
                  className="kiosk-grid-item group rounded-2xl bg-slate-950 border border-emerald-500/20 hover:border-emerald-400 hover:shadow-[0_0_20px_rgba(16,185,129,0.25)] transition-all duration-150 overflow-hidden flex flex-col text-left touch-active cursor-pointer h-60"
                >
                  {/* Imagen */}
                  <div className="w-full flex-1 bg-black/60 overflow-hidden flex items-center justify-center p-2 relative">
                    <img
                      src={cmdte.imagen}
                      alt={cmdte.nombreCompleto}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="absolute top-2 right-2 bg-black/75 px-1.5 py-0.5 rounded text-[10px] font-mono font-black text-amber-300 border border-amber-500/30">
                      #{cmdte.orden}
                    </div>
                  </div>

                  {/* Info inferior */}
                  <div className="w-full bg-slate-950 border-t border-slate-800/90 p-2.5 flex flex-col justify-between flex-shrink-0">
                    <div className="text-[10px] font-bold text-amber-400 truncate mb-0.5">
                      {formatPeriod(cmdte.periodo, language)}
                    </div>
                    <h4 className="text-xs font-black text-white group-hover:text-emerald-300 transition-colors line-clamp-2 leading-tight">
                      {cmdte.nombreCompleto}
                    </h4>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* ------------------------------------------------------------ */
        /* MODO 2: DETALLE DEL COMANDANTE (FOTO IZQ, TEXTO DER)        */
        /* ------------------------------------------------------------ */
        currentCmdte && (
          <div className="flex-1 min-h-0 flex flex-col p-4 md:p-6 overflow-hidden">
            {/* Barra de Navegación entre Comandantes */}
            <div className="flex items-center justify-between gap-4 mb-3 pb-3 border-b border-slate-800/80 flex-shrink-0 flex-wrap">
              <button
                onClick={() => setSelectedCmdteIndex(null)}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-950/90 border-2 border-emerald-500/50 text-emerald-300 hover:bg-emerald-600 hover:text-slate-950 transition-all text-xs font-black touch-active shadow-md cursor-pointer"
                title={t.btn_back_bio_list || "Volver a la lista de comandantes"}
              >
                <ArrowLeft className="w-4 h-4 text-emerald-400" />
                <span>{t.btn_back_bio_list || 'Volver a Lista de Biografías'} ({allComandantes.length})</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrev}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-950 border border-slate-700 text-slate-200 hover:text-white hover:border-emerald-400 text-xs font-bold transition-all touch-active cursor-pointer"
                  title={t.btn_prev || "Comandante anterior"}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{t.btn_prev || 'Anterior'}</span>
                </button>

                <span className="text-xs font-mono font-bold text-amber-400 bg-slate-950 px-3 py-1.5 rounded-full border border-slate-800">
                  {currentCmdte.orden} / {allComandantes.length}
                </span>

                <button
                  onClick={handleNext}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-950 border border-slate-700 text-slate-200 hover:text-white hover:border-emerald-400 text-xs font-bold transition-all touch-active cursor-pointer"
                  title={t.btn_next || "Siguiente comandante"}
                >
                  <span>{t.btn_next || 'Siguiente'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

              </div>
            </div>

            {/* Cuerpo: 2 Columnas (Foto + Fechas + Nombre a la izquierda, Biografía a la derecha) */}
            <div className="flex-1 min-h-0 flex flex-col md:flex-row gap-6 overflow-hidden">
              {/* COLUMNA IZQUIERDA: Foto, Fechas y Nombre */}
              <div className="w-full md:w-[320px] lg:w-[360px] flex flex-col items-center bg-slate-950/80 rounded-2xl border border-emerald-500/30 p-4 shadow-xl flex-shrink-0 overflow-y-auto kiosk-scroll">
                {/* Foto Retrato */}
                <div
                  onClick={() => setFullscreenImage({ url: currentCmdte.imagen, title: currentCmdte.nombreCompleto })}
                  className="w-48 h-60 md:w-56 md:h-72 rounded-xl bg-black border-2 border-emerald-500/40 overflow-hidden shadow-2xl flex items-center justify-center p-1.5 relative group cursor-pointer mb-4"
                >
                  <img
                    src={currentCmdte.imagen}
                    alt={currentCmdte.nombreCompleto}
                    className="w-full h-full object-contain rounded-lg group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-emerald-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                    <ZoomIn className="w-8 h-8 text-white drop-shadow" />
                  </div>
                </div>

                {/* Período / Fechas */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-black mb-2 shadow-sm">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>{formatPeriod(currentCmdte.periodo, language)}</span>
                </div>

                {/* Nombre Completo */}
                <h3 className="text-base md:text-lg font-black text-white text-center leading-tight mb-2">
                  {currentCmdte.nombreCompleto}
                </h3>

                {/* Grado */}
                {currentCmdte.grado && (
                  <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-md border border-emerald-500/30 uppercase tracking-wide text-center">
                    {language === 'en' ? (currentCmdte.grado_en || currentCmdte.grado) : language === 'qu' ? (currentCmdte.grado_qu || currentCmdte.grado) : currentCmdte.grado}
                  </span>
                )}
              </div>

              {/* COLUMNA DERECHA: Biografía Exacta */}
              <div className="flex-1 min-h-0 bg-slate-950/60 rounded-2xl border border-slate-800/80 p-5 md:p-7 overflow-y-auto kiosk-scroll flex flex-col justify-start">
                <p className="text-slate-200 text-sm md:text-base leading-relaxed md:leading-loose text-justify font-normal tracking-wide">
                  {language === 'en' && currentCmdte.biografia_en ? currentCmdte.biografia_en : language === 'qu' && currentCmdte.biografia_qu ? currentCmdte.biografia_qu : currentCmdte.biografia}
                </p>

                {/* Botón inferior para volver a la lista tras terminar la lectura */}
                <div className="mt-8 pt-5 border-t border-slate-800/80 flex items-center justify-between gap-4 flex-wrap flex-shrink-0">
                  <button
                    onClick={() => setSelectedCmdteIndex(null)}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-600 hover:text-slate-950 text-xs font-black transition-all touch-active shadow-md cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 text-emerald-400" />
                    <span>{t.btn_back_bio_list || 'Volver a la Lista de Biografías'}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handlePrev}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-900 border border-slate-700 text-slate-200 hover:text-white hover:border-emerald-400 text-xs font-bold transition-all touch-active cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>{t.btn_prev || 'Anterior'}</span>
                    </button>
                    <button
                      onClick={handleNext}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-900 border border-slate-700 text-slate-200 hover:text-white hover:border-emerald-400 text-xs font-bold transition-all touch-active cursor-pointer"
                    >
                      <span>{t.btn_next || 'Siguiente'}</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* ============================================================ */}
      {/* MODAL: ZOOM DE IMAGEN                                        */}
      {/* ============================================================ */}
      {fullscreenImage && (
        <div
          onClick={() => setFullscreenImage(null)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex flex-col justify-between p-4 md:p-8 animate-fade-in"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-shrink-0">
            <h3 className="text-base md:text-xl font-black text-white truncate">
              {fullscreenImage.title}
            </h3>
            <button
              onClick={() => setFullscreenImage(null)}
              className="p-2.5 rounded-full bg-slate-900 text-slate-300 hover:text-white border border-slate-700"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center p-4">
            <img
              src={fullscreenImage.url}
              alt={fullscreenImage.title}
              className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
            />
          </div>

          <div className="text-center text-xs text-slate-500 pb-2 flex-shrink-0">
            {t.touch_close || (language === 'en' ? 'Tap anywhere to close' : language === 'qu' ? 'Mayllapipas llankay wichqanapaq' : 'Toque en cualquier lugar para cerrar')}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: INFORMACIÓN INSTITUCIONAL Y ORGANIGRAMA               */}
      {/* ============================================================ */}
      {showInstitucionalModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-6 animate-fade-in select-none">
          <div className="w-full max-w-4xl max-h-[90vh] bg-slate-900 border-2 border-emerald-500/50 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
            {/* Header Modal */}
            <div className="p-4 md:p-5 bg-slate-950 border-b border-emerald-500/30 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🏛️</span>
                <div>
                  <h3 className="text-base md:text-lg font-black text-white">
                    {language === 'en' ? 'Peruvian Army — Institutional Information' : language === 'qu' ? 'Piruw Awqaqpacha — Wasi Willakuy' : 'Ejército del Perú — Información Institucional'}
                  </h3>
                  <p className="text-xs text-emerald-400 font-bold">
                    {language === 'en' ? 'Ministry of Defense • State of Peru' : language === 'qu' ? 'Defensa Wasinchik • Piruw Suyu' : 'Ministerio de Defensa • Estado Peruano'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowInstitucionalModal(false)}
                className="p-2 rounded-full bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body Modal Scrollable */}
            <div className="p-5 md:p-7 overflow-y-auto kiosk-scroll space-y-6 flex-1 text-left">
              {/* ¿Qué hacemos? */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                <h4 className="text-xs font-black uppercase tracking-widest text-emerald-400">
                  {language === 'en' ? 'What We Do' : language === 'qu' ? 'Imatam ruranchik?' : '¿Qué hacemos?'}
                </h4>
                <p className="text-xs md:text-sm text-slate-200 leading-relaxed text-justify">
                  {language === 'en'
                    ? 'We control, monitor, and defend the Nation and national interests against any threat or aggression using land military power. We participate in socioeconomic development, internal order maintenance, civil defense actions, and foreign policy according to law, to guarantee independence, sovereignty, territorial integrity, and the general welfare of the population.'
                    : language === 'qu'
                    ? 'Mamallaqtata hinaspa suyunchikpa allinninta allpa awqaq kallpawan qhawayku, amachayku ima sasachakuymantapas. Llamk’anchiktaq musuq wiñariypi, ukhu allin kawsaypi, defensa civil nisqapi hinaspa hawa suyukunawan kuska llamk’aypi kamachiykuna nisqanman hina, qispisqa kayta, kikin kayta hinaspa allin kawsayta taqyachinapaq.'
                    : 'Controlamos, vigilamos y defendemos la Nación y los intereses nacionales de cualquier amenaza o agresión, empleando el poder militar terrestre. Participamos en el desarrollo económico y social, control del orden interno, acciones de defensa civil y política exterior de acuerdo a ley, con el fin de garantizar la independencia, soberanía, integridad territorial y bienestar general de la población.'}
                </p>
              </div>

              {/* Misión y Visión */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-widest text-amber-400">
                    {language === 'en' ? 'Mission' : language === 'qu' ? "Llamk'ay Misión" : 'Misión'}
                  </h4>
                  <p className="text-xs text-slate-200 leading-relaxed text-justify">
                    {language === 'en'
                      ? 'Protect the nation and national interests from any threat or aggression using land military power, participate in Sinagerd actions, sustainable development, internal order, and foreign policy according to law, permanently and effectively; contributing to independence, sovereignty, territorial integrity, and the welfare of the people.'
                      : language === 'qu'
                      ? "Mamallaqtata allpa awqaq kallpawan amachay, Sinagerd nisqapi llamk'ay, mamallaqta wiñariypi, ukhu kawsaypi hinaspa hawa suyukunawan kamachiykuna nisqanman hina wiñaypaq llamk'ay; mamallaqtapa qispisqanta hinaspa allin kawsayninta yanapanapaq."
                      : 'Proteger a la nación y los intereses nacionales de cualquier amenaza o agresión empleando el poder militar terrestre, participar en las acciones de Sinagerd, desarrollo sostenible del país, control de orden interno y política exterior de acuerdo a la ley, de manera permanente y eficaz; con el fin de contribuir a garantizar la independencia, soberanía, integridad territorial y bienestar de la población.'}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-widest text-sky-400">
                    {language === 'en' ? 'Vision' : language === 'qu' ? 'Rikuy Visión' : 'Visión'}
                  </h4>
                  <p className="text-xs text-slate-200 leading-relaxed text-justify">
                    {language === 'en'
                      ? 'Our vision is to be a deterrent, recognized, respected army integrated into society.'
                      : language === 'qu'
                      ? "Ñawpaqman rikuyñiykuqa: ch'ulla shunkuwan amachaq, riqsisqa, yupaychasqa hinaspa llapan runakunawan huñusqa awqaqpacha kaymi."
                      : 'Nuestra visión es ser un ejército disuasivo, reconocido, respetado e integrado a la sociedad.'}
                  </p>
                </div>
              </div>

              {/* Valores Institucionales */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <h4 className="text-xs font-black uppercase tracking-widest text-emerald-400">
                  {language === 'en' ? 'Our Institutional Values' : language === 'qu' ? 'Kawsayninpa Chaninkuna' : 'Nuestros Valores Institucionales'}
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/20 text-xs font-bold text-slate-200 flex items-center gap-2">
                    <span className="text-emerald-400">🛡️</span> {language === 'en' ? 'Discipline' : language === 'qu' ? 'Kamachikuy' : 'Disciplina'}
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/20 text-xs font-bold text-slate-200 flex items-center gap-2">
                    <span className="text-emerald-400">🤝</span> {language === 'en' ? 'Service Vocation' : language === 'qu' ? "Llamk'ay Sunqu" : 'Vocación de servicio'}
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/20 text-xs font-bold text-slate-200 flex items-center gap-2">
                    <span className="text-emerald-400">⭐</span> {language === 'en' ? 'Leadership' : language === 'qu' ? 'Pusaq Kay' : 'Liderazgo'}
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/20 text-xs font-bold text-slate-200 flex items-center gap-2">
                    <span className="text-emerald-400">🇵🇪</span> {language === 'en' ? 'Identity' : language === 'qu' ? 'Kikin Kay' : 'Identidad'}
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/20 text-xs font-bold text-slate-200 flex items-center gap-2">
                    <span className="text-emerald-400">⚡</span> {language === 'en' ? 'Initiative' : language === 'qu' ? 'Qallariy Sunqu' : 'Iniciativa'}
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/20 text-xs font-bold text-slate-200 flex items-center gap-2">
                    <span className="text-emerald-400">📈</span> {language === 'en' ? 'Improvement' : language === 'qu' ? 'Ñawpaqman Riy' : 'Superación'}
                  </div>
                </div>
              </div>

              {/* Organigrama Institucional */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-emerald-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                    <span>📊</span> {language === 'en' ? 'Peruvian Army Organizational Chart' : language === 'qu' ? 'Piruw Awqaqpachapa Organigraman' : 'Organigrama del Ejército del Perú'}
                  </h4>
                  <span className="text-[10px] text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-500/30 font-bold">
                    {language === 'en' ? 'Official Organic Structure' : language === 'qu' ? 'Kikin Awqaq Wasi Allichay' : 'Estructura Orgánica Oficial'}
                  </span>
                </div>

                <div
                  onClick={() => {
                    setShowInstitucionalModal(false);
                    setFullscreenImage({
                      url: '/assets/armas/organigrama_ejercito.png',
                      title: language === 'en' ? 'Peruvian Army Organizational Chart' : language === 'qu' ? 'Piruw Awqaqpachapa Organigraman' : 'Organigrama del Ejército del Perú',
                    });
                  }}
                  className="w-full h-48 md:h-64 bg-white rounded-xl border-2 border-emerald-500/50 overflow-hidden group cursor-pointer relative flex items-center justify-center p-2 shadow-inner hover:border-emerald-400 transition-colors"
                >
                  <img
                    src="/assets/armas/organigrama_ejercito.png"
                    alt="Organigrama del Ejército del Perú"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 text-white font-bold text-xs p-4 text-center">
                    <ZoomIn className="w-8 h-8 text-emerald-400 animate-pulse" />
                    <span className="text-sm font-black">
                      {language === 'en' ? 'Tap to view Organizational Chart in Fullscreen (HD)' : language === 'qu' ? "Hatun rikch'aypi qhawanaykipaq llankay (HD)" : 'Toque para ver Organigrama en Pantalla Completa (HD)'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Modal */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-between items-center flex-shrink-0">
              <span className="text-[11px] text-slate-500 font-mono">Fuente: gob.pe/institucion/ejercito</span>
              <button
                onClick={() => setShowInstitucionalModal(false)}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black text-xs transition-colors cursor-pointer"
              >
                {t.close || 'Cerrar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: VIDEO PLAYER                                          */}
      {/* ============================================================ */}
      {activeVideo && (
        <VideoPlayerModal
          videoUrl={activeVideo.url}
          title={activeVideo.title}
          fromDetail={true}
          onClose={() => setActiveVideo(null)}
          onBackToCards={() => {
            setActiveVideo(null);
            setSelectedCmdteIndex(null);
          }}
        />
      )}
    </div>
  );
};
