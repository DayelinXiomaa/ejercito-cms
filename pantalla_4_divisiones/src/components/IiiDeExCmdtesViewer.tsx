import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import slidesData from '../data/iii_de_ex_cmdtes.json';

interface Commander {
  grado: string;
  nombre: string;
  periodo: string;
  foto: string;
}

interface SlideItem {
  slideNumero: number;
  pdfSlide: number;
  badge: string;
  periodo: string;
  commanders: Commander[];
}

export const IiiDeExCmdtesViewer: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const total = slidesData.length; // 9 slides (PDF slides 2 al 10)
  const activeSlide: SlideItem = slidesData[currentIndex];

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goToSlide = (idx: number) => {
    if (idx === currentIndex) return;
    setCurrentIndex(idx);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        e.preventDefault();
        goToNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPrev();
      } else if (e.key === 'Home') {
        goToSlide(0);
      } else if (e.key === 'End') {
        goToSlide(total - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToNext, goToPrev, total]);

  // Touch Swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;
    if (distance > minSwipeDistance) {
      goToNext();
    } else if (distance < -minSwipeDistance) {
      goToPrev();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex flex-col bg-[#020B06] text-white select-none overflow-hidden rounded-2xl border border-emerald-500/30"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Glow de ambientación táctica */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-950/30 via-transparent to-black" />

      {/* Barra Superior: Contador de Lámina */}
      <div className="relative z-30 px-6 pt-4 pb-2 flex items-center justify-between flex-shrink-0">
        <div className="bg-[#03140A]/90 border border-emerald-500/40 px-3.5 py-1 rounded-full text-xs font-black text-emerald-300 tracking-wider flex items-center gap-1.5 backdrop-blur-md shadow-lg">
          <span className="text-white">LÁMINA {currentIndex + 1}</span>
          <span className="text-emerald-500/60">/</span>
          <span>{total}</span>
        </div>
      </div>

      {/* Área Central: Galería de Comandantes de la Diapositiva Activa */}
      <div className="flex-1 min-h-0 relative z-10 flex flex-col justify-center px-4 md:px-8 py-2 overflow-y-auto kiosk-scroll">
        <div className="max-w-6xl mx-auto w-full my-auto flex flex-col justify-center">
          {/* Cabecera de la Lámina */}
          <div className="text-center mb-5">
            <span className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 text-[10px] md:text-xs font-black uppercase tracking-widest px-3.5 py-1 rounded-full inline-block mb-1.5 shadow-md">
              {activeSlide.badge}
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wide">
              EX COMANDANTES GENERALES DE LA III DE
            </h2>
            <p className="text-xs font-black text-emerald-400 uppercase tracking-widest mt-0.5">
              III DIVISIÓN DE EJÉRCITO • {activeSlide.periodo}
            </p>
          </div>

          {/* Grid horizontal de Comandantes en estricto orden */}
          <div
            className={`grid gap-3 md:gap-4 justify-center items-stretch ${
              activeSlide.commanders.length <= 3
                ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 max-w-3xl mx-auto'
                : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5'
            }`}
          >
            {activeSlide.commanders.map((cmd, idx) => (
              <div
                key={idx}
                className="bg-[#04140B] border border-emerald-500/40 rounded-2xl p-2.5 flex flex-col items-center shadow-xl hover:border-emerald-300 hover:scale-[1.02] transition-all group"
              >
                {/* Foto Oficial */}
                <div className="w-full aspect-[4/5] rounded-xl overflow-hidden bg-slate-950 border border-emerald-500/30 mb-2.5 relative shadow-inner">
                  <img
                    src={cmd.foto}
                    alt={cmd.nombre}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {/* Badge de Grado */}
                  <div className="absolute top-1.5 right-1.5 bg-emerald-950/90 border border-emerald-400/60 px-1.5 py-0.5 rounded text-[9px] font-black text-emerald-300 tracking-wider shadow">
                    {cmd.grado}
                  </div>
                </div>

                {/* Nombre Completo / Oficial */}
                <h4 className="text-xs md:text-[13px] font-black text-white text-center leading-tight">
                  {cmd.nombre}
                </h4>

                {/* Período */}
                <div className="mt-1.5 bg-[#020B06] border border-emerald-500/30 px-2.5 py-0.5 rounded text-[10px] font-extrabold text-emerald-400 text-center tracking-wide">
                  {cmd.periodo}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Controles de Navegación Flotantes */}
      {/* Botón Flecha Izquierda (Anterior) */}
      <button
        onClick={goToPrev}
        title="Diapositiva anterior"
        className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#03140A]/90 hover:bg-emerald-600 border-2 border-emerald-400/60 hover:border-emerald-300 text-emerald-300 hover:text-slate-950 backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.8)] flex items-center justify-center transition-all hover:scale-110 active:scale-95 touch-active z-30 group"
      >
        <ChevronLeft className="w-6 h-6 group-hover:-translate-x-0.5 transition-transform" />
      </button>

      {/* Botón Flecha Derecha (Siguiente) */}
      <button
        onClick={goToNext}
        title="Diapositiva siguiente"
        className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#03140A]/90 hover:bg-emerald-600 border-2 border-emerald-400/60 hover:border-emerald-300 text-emerald-300 hover:text-slate-950 backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.8)] flex items-center justify-center transition-all hover:scale-110 active:scale-95 touch-active z-30 group"
      >
        <ChevronRight className="w-6 h-6 group-hover:translate-x-0.5 transition-transform" />
      </button>

      {/* Indicadores Minimalistas de Barra Inferior (Láminas 1 a 9) */}
      <div className="relative z-30 pb-3 flex items-center justify-center gap-1.5 flex-shrink-0">
        {slidesData.map((_, i) => (
          <button
            key={i}
            onClick={() => goToSlide(i)}
            title={`Ir a lámina ${i + 1} (${slidesData[i].periodo})`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === currentIndex
                ? 'w-7 bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]'
                : 'w-2 bg-emerald-950 border border-emerald-700/50 hover:bg-emerald-800'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
