import React, { useState, useEffect } from 'react';
import { I18nProvider, useI18n } from './context/I18nContext';
import { KioskShellProvider, useKioskShell } from './context/KioskShellContext';
import { ArmasProvider, useArmas } from './context/ArmasContext';
import { AttractMode } from './components/AttractMode';
import { BottomBar } from './components/BottomBar';
import { ArmasView } from './components/ArmasView';
import { AdminApp } from './admin/AdminApp';
import { Shield, Search, Lock, Award, Play, X } from 'lucide-react';
import { useKioskPreloader } from './hooks/useKioskPreloader';
import { ARMAS_MEDIA } from './config/armasMediaMap';
import { nativeVideoService } from './services/nativeVideoService';
import './index.css';

const ArmasAppContent: React.FC = () => {
  const { screen, highContrast, largeText, goToAttract } = useKioskShell();
  const { language, setLanguage, t } = useI18n();
  const {
    armas,
    activeFilter,
    setActiveFilter,
    searchQuery,
    setSearchQuery,
    selectedItem,
    setSelectedItem,
    activeSlide,
    setActiveSlide,
    setShowHeroesModal,
    setActiveVideo,
    selectedCmdteIndex,
    setSelectedCmdteIndex,
    selectedJefeCcffaaIndex,
    setSelectedJefeCcffaaIndex,
  } = useArmas();

  // Precarga inteligente de imágenes en segundo plano en CacheStorage y RAM
  useKioskPreloader(armas);

  // Auto-escanear videos locales en Android TV al iniciar
  useEffect(() => {
    nativeVideoService.autoScanOnStartup();
  }, []);

  // Restablecer idioma a español al regresar al modo reposo/attract por inactividad
  useEffect(() => {
    if (screen === 'ATTRACT') {
      setLanguage('es');
    }
  }, [screen, setLanguage]);

  if (screen === 'ATTRACT') {
    return <AttractMode />;
  }

  // 2 botones de slides según requerimiento
  const slideTitles = [
    {
      idx: 0,
      title: language === 'en' ? 'Patron & Coat of Arms' : language === 'qu' ? 'Patrono hinaspa Escudo' : 'Patrono y Escudo',
    },
    {
      idx: 1,
      title: language === 'en' ? 'Mission & Employment' : language === 'qu' ? 'Misión hinaspa Llank’ay' : 'Misión y Empleo',
    },
  ];

  return (
    <div
      className={`h-screen w-full overflow-hidden bg-[#030A06] text-slate-100 flex flex-col justify-between select-none ${
        highContrast ? 'high-contrast-mode' : ''
      } ${largeText ? 'large-text-mode' : ''}`}
    >

      {/* Header Informativo Superior (Se oculta al entrar al detalle de un Arma o Servicio) */}
      {!selectedItem && (
        <header className="z-30 w-full bg-[#030A06]/90 backdrop-blur-xl border-b border-emerald-500/20 px-8 py-4 shadow-xl flex-shrink-0 animate-fade-in">
          <div className="max-w-[1920px] mx-auto flex items-center justify-between">
            {/* Toda esta zona (Escudo + Badge + Título) vuelve al modo Reposo (Attract Mode) */}
            <button
              onClick={goToAttract}
              className="flex items-center gap-4 text-left cursor-pointer group hover:opacity-95 active:scale-[0.98] transition-all touch-active p-1.5 -m-1.5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              title="Volver al modo reposo / Inicio"
              aria-label="Volver al modo reposo"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-b from-green-900 to-emerald-600 p-0.5 shadow-lg flex items-center justify-center group-hover:scale-105 transition-transform flex-shrink-0">
                <div className="w-full h-full rounded-full bg-[#040D07] group-hover:bg-emerald-950/60 flex items-center justify-center border border-emerald-400 transition-colors">
                  <Shield className="w-6 h-6 text-emerald-400 group-hover:text-emerald-300 transition-colors" />
                </div>
              </div>
              <div>
                <span className="inline-block bg-green-900/80 group-hover:bg-green-800 text-emerald-200 text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded-full font-bold border border-emerald-500/30 transition-colors">
                  {t.virtual_museum_tag || 'EJÉRCITO DEL PERÚ • MUSEO VIRTUAL'}
                </span>
                <h1 className="text-sm sm:text-base md:text-lg lg:text-xl font-black text-white leading-tight max-w-2xl group-hover:text-emerald-300 transition-colors">
                  {t.app_title}
                </h1>
              </div>
            </button>

            <div className="flex items-center gap-3">
              {/* Botones de Acceso Rápido a los 2 últimos cards */}
              <button
                onClick={() => {
                  const item = armas.find((a) => a.id === 'comandantes_generales');
                  if (item) setSelectedItem(item);
                }}
                className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 hover:text-white text-xs font-black transition-all shadow-md touch-active cursor-pointer"
                title="Abrir galería de Comandantes Generales del Ejército"
              >
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'en' ? 'Commanding Generals' : language === 'qu' ? 'Hatun Kamachiqkuna' : 'Comandantes Generales'}</span>
              </button>

              <button
                onClick={() => {
                  const item = armas.find((a) => a.id === 'comando_conjunto');
                  if (item) setSelectedItem(item);
                }}
                className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/80 hover:bg-red-900 border border-red-500/50 text-red-300 hover:text-white text-xs font-black transition-all shadow-md touch-active cursor-pointer"
                title="Abrir Comando Conjunto de las Fuerzas Armadas"
              >
                <Shield className="w-3.5 h-3.5 text-red-400" />
                <span>{language === 'en' ? 'Joint Command Armed Forces' : language === 'qu' ? 'Huñusqa Kamachiy' : 'Comando Conjunto FF.AA.'}</span>
              </button>

              <a
                href="#/admin"
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-600 text-[11px] font-bold transition-all"
                title="Administración de contenido (acceso restringido)"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Admin</span>
              </a>
            </div>
          </div>
        </header>
      )}

      <main className="flex-1 min-h-0 w-full relative z-10 overflow-hidden flex flex-col">
        <ArmasView />
      </main>

      {/* Bottom Bar: Se adapta dinámicamente según si está en la lista o en el detalle */}
      <BottomBar>
        {selectedItem ? (
          <div className="flex items-center gap-2 flex-1 min-w-0 overflow-x-auto no-scrollbar animate-fade-in">
            {/* Botón Cerrar Detalle en la barra inferior (fácil interacción táctil en televisor) */}
            <button
              onClick={() => {
                if (selectedItem.id === 'comandantes_generales' && selectedCmdteIndex !== null) {
                  setSelectedCmdteIndex(null);
                } else if (selectedItem.id === 'comando_conjunto' && selectedJefeCcffaaIndex !== null) {
                  setSelectedJefeCcffaaIndex(null);
                } else {
                  setSelectedItem(null);
                }
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900 border-2 border-emerald-500/50 hover:bg-red-950/80 hover:border-red-500 text-white text-xs font-black min-h-[38px] transition-all touch-active flex-shrink-0 shadow-md cursor-pointer group"
              title={
                (selectedItem.id === 'comandantes_generales' && selectedCmdteIndex !== null) ||
                (selectedItem.id === 'comando_conjunto' && selectedJefeCcffaaIndex !== null)
                  ? 'Volver a la lista de biografías'
                  : 'Cerrar detalle y volver al menú principal'
              }
            >
              <X className="w-4 h-4 text-red-400 group-hover:text-white transition-colors" />
              <span>
                {(selectedItem.id === 'comandantes_generales' && selectedCmdteIndex !== null) ||
                (selectedItem.id === 'comando_conjunto' && selectedJefeCcffaaIndex !== null)
                  ? (language === 'en' ? 'Back to Biographies' : language === 'qu' ? 'Kawsaykuna Lista' : 'Volver a Biografías')
                  : (language === 'en' ? 'Close Detail' : language === 'qu' ? 'Wichqay' : 'Cerrar Detalle')}
              </span>
            </button>

            {((selectedItem.id === 'comandantes_generales' && selectedCmdteIndex !== null) ||
              (selectedItem.id === 'comando_conjunto' && selectedJefeCcffaaIndex !== null)) && (
              <button
                onClick={() => {
                  setSelectedCmdteIndex(null);
                  setSelectedJefeCcffaaIndex(null);
                  setSelectedItem(null);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950 border border-slate-700 hover:border-red-500 text-slate-400 hover:text-white text-xs font-bold min-h-[38px] transition-all touch-active flex-shrink-0 cursor-pointer"
                title="Cerrar y salir a la pantalla de armas"
              >
                <span>{language === 'en' ? 'Main Menu' : 'Menú Principal'}</span>
              </button>
            )}

            {selectedItem.id !== 'comandantes_generales' && selectedItem.id !== 'comando_conjunto' && (
              <>
                {/* Selector de Píldoras de los 2 Slides Principales */}
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-full border border-slate-800 flex-shrink-0 shadow-inner">
                  {slideTitles.map((st) => (
                    <button
                      key={st.idx}
                      onClick={() => setActiveSlide(st.idx)}
                      className={`px-3 py-1.5 rounded-full text-xs font-black transition-all min-h-[34px] flex items-center gap-1.5 touch-active ${
                        activeSlide === st.idx
                          ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30 ring-1 ring-emerald-400'
                          : 'text-slate-400 hover:text-white hover:bg-slate-900'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-slate-900/80 text-[10px] flex items-center justify-center font-black">
                        {st.idx + 1}
                      </span>
                      <span>{st.title}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Botón Ver Video en la barra inferior (fácil interacción táctil en televisor) */}
            {ARMAS_MEDIA[selectedItem.id]?.videoUrl && (
              <button
                onClick={() => {
                  const m = ARMAS_MEDIA[selectedItem.id];
                  if (m?.videoUrl) {
                    const videoTitle = m.videoTitle || `Video Institucional — ${selectedItem.nombre}`;
                    nativeVideoService.playVideo(selectedItem.id, {
                      fallbackUrl: m.videoUrl,
                      title: videoTitle,
                      onFallback: () => {
                        setActiveVideo({
                          url: m.videoUrl!,
                          title: videoTitle,
                        });
                      },
                    });
                  }
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-slate-950 font-black text-xs min-h-[38px] transition-all touch-active flex-shrink-0 shadow-lg shadow-emerald-950/60 cursor-pointer animate-pulse-subtle"
                title="Reproducir video institucional"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{language === 'en' ? 'Watch Video' : language === 'qu' ? 'Videota Qaway' : 'Ver Video'}</span>
              </button>
            )}

            {/* Botón Fallecidos / Inmolados de este Arma */}
            {selectedItem.id !== 'comandantes_generales' && selectedItem.id !== 'comando_conjunto' && (() => {
              const heroesCount = (selectedItem.personajes || []).filter((p) => p.publicado !== false).length;
              return (
                <button
                  onClick={() => setShowHeroesModal(true)}
                  disabled={heroesCount === 0}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black min-h-[38px] transition-all touch-active flex-shrink-0 shadow-lg ${
                    heroesCount > 0
                      ? 'bg-gradient-to-r from-red-950 via-red-900 to-red-800 text-white border-2 border-red-500/60 hover:brightness-125 active:scale-95 shadow-red-950/80 cursor-pointer animate-pulse-subtle'
                      : 'bg-slate-900/60 text-slate-500 border border-slate-800 cursor-not-allowed'
                  }`}
                  title={
                    heroesCount > 0
                      ? `Ver ${heroesCount} registros de combatientes inmolados`
                      : 'Sin registros de inmolados para este servicio'
                  }
                >
                  <Award className="w-4 h-4 text-red-300 flex-shrink-0" />
                  <span>
                    {language === 'en' ? 'Fallen Heroes' : language === 'qu' ? 'Wañusqakuna' : 'Fallecidos'}
                  </span>
                  {heroesCount > 0 && (
                    <span className="bg-black/60 text-red-200 text-[10px] font-black px-2 py-0.5 rounded-full border border-red-400/50">
                      {heroesCount}
                    </span>
                  )}
                </button>
              );
            })()}
          </div>
        ) : (
          /* ============================================================ */
          /* FILTROS Y BÚSQUEDA EN LA LISTA PRINCIPAL                     */
          /* ============================================================ */
          <>
            <div className="relative mr-2 flex-shrink-0">
              <Search className="w-4 h-4 text-emerald-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={t.search_placeholder || (language === 'en' ? 'Search...' : language === 'qu' ? 'Maskay...' : 'Buscar...')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-900/90 border border-emerald-500/30 rounded-full pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 w-44"
              />
            </div>

            <button
              onClick={() => setActiveFilter('TODOS')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all min-h-[48px] touch-active ${
                activeFilter === 'TODOS'
                  ? 'bg-emerald-500 text-slate-950 font-extrabold scale-105 shadow-lg'
                  : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {t.filter_all}
            </button>
            <button
              onClick={() => setActiveFilter('ARMA')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all min-h-[48px] touch-active ${
                activeFilter === 'ARMA'
                  ? 'bg-emerald-500 text-slate-950 font-extrabold scale-105 shadow-lg'
                  : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {t.filter_armas}
            </button>
            <button
              onClick={() => setActiveFilter('SERVICIO')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all min-h-[48px] touch-active ${
                activeFilter === 'SERVICIO'
                  ? 'bg-emerald-500 text-slate-950 font-extrabold scale-105 shadow-lg'
                  : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {t.filter_servicios}
            </button>

            {/* Separador vertical */}
            <div className="h-8 w-px bg-slate-800 mx-1 flex-shrink-0 hidden md:block" />

            {/* 2 Botones para abrir directamente los 2 últimos cards */}
            <button
              onClick={() => {
                const item = armas.find((a) => a.id === 'comandantes_generales');
                if (item) setSelectedItem(item);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 hover:from-emerald-900 hover:to-emerald-800 border-2 border-emerald-500/60 text-emerald-300 hover:text-white text-xs font-black min-h-[48px] transition-all shadow-lg touch-active flex-shrink-0 hover:scale-105 active:scale-95 cursor-pointer group"
              title="Abrir galería histórica de Comandantes Generales del Ejército"
            >
              <Award className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform flex-shrink-0" />
              <span>Comandantes Generales</span>
            </button>

            <button
              onClick={() => {
                const item = armas.find((a) => a.id === 'comando_conjunto');
                if (item) setSelectedItem(item);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-red-950 via-slate-900 to-red-950 hover:from-red-900 hover:to-red-800 border-2 border-red-500/60 text-red-300 hover:text-white text-xs font-black min-h-[48px] transition-all shadow-lg touch-active flex-shrink-0 hover:scale-105 active:scale-95 cursor-pointer group"
              title="Abrir Comando Conjunto de las Fuerzas Armadas"
            >
              <Shield className="w-4 h-4 text-red-400 group-hover:scale-110 transition-transform flex-shrink-0" />
              <span>Comando Conjunto FF.AA.</span>
            </button>
          </>
        )}
      </BottomBar>
    </div>
  );
};

export const App: React.FC = () => {
  const [isAdmin, setIsAdmin] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    (window.location.hash === '#/admin' || new URLSearchParams(window.location.search).get('admin') !== null)
  );

  useEffect(() => {
    const onHash = () => setIsAdmin(window.location.hash === '#/admin');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (isAdmin) {
    return <AdminApp defaultScreenId="armas" />;
  }

  return (
    <I18nProvider>
      <KioskShellProvider>
        <ArmasProvider>
          <ArmasAppContent />
        </ArmasProvider>
      </KioskShellProvider>
    </I18nProvider>
  );
};

export default App;
