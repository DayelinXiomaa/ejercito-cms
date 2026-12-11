import React, { useRef, useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X, Play, Pause, RotateCcw } from 'lucide-react';
import { useI18n } from '../context/I18nContext';

interface VideoPlayerModalProps {
  videoUrl: string;
  title: string;
  onClose: () => void;
  onViewDetails?: () => void;
}

function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
  );
  return match ? match[1] : null;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  videoUrl,
  title,
  onClose,
}) => {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [showCenterIcon, setShowCenterIcon] = useState<boolean>(false);
  const [isEnded, setIsEnded] = useState<boolean>(false);

  const youtubeId = extractYouTubeId(videoUrl);
  const isYouTube = !!youtubeId;
  const youtubeEmbedUrl = youtubeId
    ? `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&controls=1&playsinline=1&vq=hd1080&hd=1&enablejsapi=1`
    : null;

  const resolvedVideoUrl = React.useMemo(() => {
    if (!videoUrl) return '';
    if (videoUrl.startsWith('http') || videoUrl.startsWith('blob:') || videoUrl.includes('/')) {
      return videoUrl;
    }
    if (videoUrl === 'batalla_arica' || videoUrl === 'sobrebatalladearica') {
      return '/sobrebatalladearica.mp4';
    }
    return `/${videoUrl}.mp4`;
  }, [videoUrl]);

  // AutoPlay al montar
  useEffect(() => {
    const video = videoRef.current;
    if (!video || isYouTube) return;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setIsPlaying(true))
        .catch(() => {
          // Si el navegador bloquea autoplay con sonido, intentar en mute
          video.muted = true;
          video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        });
    }

    const handleTimeUpdate = () => {
      if (progressBarRef.current && video.duration) {
        const pct = (video.currentTime / video.duration) * 100;
        progressBarRef.current.style.width = `${pct}%`;
      }
    };
    const handleEnded = () => {
      setIsPlaying(false);
      setIsEnded(true);
      if (progressBarRef.current) {
        progressBarRef.current.style.width = '100%';
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
      try {
        video.pause();
        video.removeAttribute('src');
        video.load();
      } catch (ignored) {}
    };
  }, [isYouTube]);

  // Suspender renderizado de fondo para dar 100% de GPU/CPU al decodificador de video
  useEffect(() => {
    document.body.classList.add('video-modal-open');
    return () => {
      document.body.classList.remove('video-modal-open');
    };
  }, []);

  // Tecla Escape para cerrar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleClose = useCallback(() => {
    if (videoRef.current) {
      try {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
        videoRef.current.removeAttribute('src');
        videoRef.current.load();
      } catch (ignored) {}
    }
    onClose();
  }, [onClose]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isEnded) {
      video.currentTime = 0;
      if (progressBarRef.current) progressBarRef.current.style.width = '0%';
      video.play();
      setIsPlaying(true);
      setIsEnded(false);
      return;
    }

    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
      setShowCenterIcon(true);
    } else {
      video.play();
      setIsPlaying(true);
      setShowCenterIcon(true);
      setTimeout(() => setShowCenterIcon(false), 900);
    }
  };

  return createPortal(
    <div
      style={{ zIndex: 9999, transform: 'translateZ(0)', willChange: 'transform' }}
      className="fixed inset-0 bg-black w-screen h-screen overflow-hidden select-none flex items-center justify-center animate-fade-in"
    >
      {/* BOTÓN SALIR DEL VIDEO PERMANENTE EN LA PARTE SUPERIOR DERECHA */}
      <button
        onClick={handleClose}
        className="fixed top-6 right-6 z-[99999] flex items-center gap-3 px-7 py-3.5 sm:px-8 sm:py-4 rounded-2xl sm:rounded-full bg-gradient-to-r from-red-600 via-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-black text-sm sm:text-base tracking-wider uppercase shadow-[0_0_35px_rgba(239,68,68,0.9)] border-2 border-white/95 backdrop-blur-md cursor-pointer touch-active hover:scale-105 active:scale-95 transition-all animate-fade-in"
        title={t.exit_video || 'SALIR DEL VIDEO'}
      >
        <X className="w-6 h-6 stroke-[3]" />
        <span>{t.exit_video || 'SALIR DEL VIDEO'}</span>
      </button>

      {/* VIDEO A PANTALLA COMPLETA DIRECTA */}
      {isYouTube && youtubeEmbedUrl ? (
        <div className="w-full h-full bg-black relative">
          <iframe
            src={youtubeEmbedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      ) : (
        <div
          onClick={togglePlay}
          className="w-full h-full bg-black relative flex items-center justify-center cursor-pointer"
        >
          <video
            ref={videoRef}
            src={resolvedVideoUrl}
            playsInline
            preload="auto"
            autoPlay
            className="w-full h-full object-contain"
            style={{ transform: 'translateZ(0)' }}
          />

          {/* OVERLAY CENTRAL FLOTANTE DE PLAY / PAUSA / REINICIO */}
          {(!isPlaying || showCenterIcon || isEnded) && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none animate-fade-in">
              <div className="w-24 h-24 rounded-full bg-emerald-500/95 text-slate-950 flex items-center justify-center shadow-[0_0_50px_rgba(16,185,129,0.9)] border-4 border-white transform hover:scale-110 transition-all">
                {isEnded ? (
                  <RotateCcw className="w-12 h-12 stroke-[2.5]" />
                ) : isPlaying ? (
                  <Pause className="w-12 h-12 fill-current" />
                ) : (
                  <Play className="w-12 h-12 fill-current ml-1.5" />
                )}
              </div>
            </div>
          )}

          {/* BARRA DE PROGRESO INFERIOR */}
          <div className="absolute bottom-0 left-0 right-0 h-2 bg-white/20 pointer-events-none">
            <div
              ref={progressBarRef}
              className="h-full bg-emerald-400"
              style={{ width: '0%' }}
            />
          </div>
        </div>
      )}
    </div>,
    document.body
  );
};
