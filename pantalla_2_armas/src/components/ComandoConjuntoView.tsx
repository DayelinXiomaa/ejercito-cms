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
  Shield,
  Award,
  Building2,
  Flame,
  AlertTriangle,
  Globe,
  Layers,
} from 'lucide-react';
import jefesData from '../data/jefes_comando_conjunto.json';
import { nativeVideoService } from '../services/nativeVideoService';
import { useArmaAudio } from '../hooks/useArmaAudio';
import { useArmas } from '../context/ArmasContext';
import { useI18n } from '../context/I18nContext';
import { VideoPlayerModal } from './VideoPlayerModal';

export interface JefeComandoConjunto {
  id: string;
  orden: number;
  paginaPdf: number;
  nombreCompleto: string;
  nombre: string;
  grado: string;
  grado_en?: string;
  grado_qu?: string;
  cargo: string;
  cargo_en?: string;
  cargo_qu?: string;
  periodo: string;
  periodo_en?: string;
  periodo_qu?: string;
  biografia: string;
  biografia_en?: string;
  biografia_qu?: string;
  imagen: string;
  resolucionOriginal?: string;
}

interface ComandoConjuntoViewProps {
  onClose: () => void;
  videoUrl?: string;
  himnoUrl?: string;
}

export const ComandoConjuntoView: React.FC<ComandoConjuntoViewProps> = ({
  onClose,
  videoUrl = '/assets/multimedia/videos/comando_conjunto.mp4',
  himnoUrl = '/assets/multimedia/audio/himnodelcomandoconjunto.mp3',
}) => {
  const { selectedJefeCcffaaIndex, setSelectedJefeCcffaaIndex } = useArmas();
  const { t, language } = useI18n();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [fullscreenImage, setFullscreenImage] = useState<{ url: string; title: string; description?: string } | null>(null);
  const [activeVideo, setActiveVideo] = useState<{ url: string; title: string } | null>(null);
  const [showInstitucionalModal, setShowInstitucionalModal] = useState<boolean>(false);

  const gridScrollRef = useRef<HTMLDivElement>(null);
  const savedGridScrollRef = useRef<number>(0);

  // Reproductor del Himno del Comando Conjunto
  const { isPlaying, isMuted, toggleMute } = useArmaAudio({
    audioUrl: himnoUrl,
    isPausedExternally: Boolean(activeVideo),
  });

  const allJefes: JefeComandoConjunto[] = jefesData as JefeComandoConjunto[];

  // Filtrado de Jefes por búsqueda
  const filteredJefes = useMemo(() => {
    if (!searchQuery.trim()) return allJefes;
    const q = searchQuery.toLowerCase().trim();
    return allJefes.filter(
      (j) =>
        j.nombreCompleto.toLowerCase().includes(q) ||
        j.nombre.toLowerCase().includes(q) ||
        j.periodo.toLowerCase().includes(q) ||
        j.grado.toLowerCase().includes(q) ||
        j.cargo.toLowerCase().includes(q) ||
        j.biografia.toLowerCase().includes(q)
    );
  }, [allJefes, searchQuery]);

  // Restaurar posición de scroll al regresar a la grilla
  useEffect(() => {
    if (selectedJefeCcffaaIndex === null && gridScrollRef.current) {
      requestAnimationFrame(() => {
        if (gridScrollRef.current) {
          gridScrollRef.current.scrollTop = savedGridScrollRef.current;
        }
      });
    }
  }, [selectedJefeCcffaaIndex]);

  const handleSelectJefe = (indexInAll: number) => {
    if (gridScrollRef.current) {
      savedGridScrollRef.current = gridScrollRef.current.scrollTop;
    }
    setSelectedJefeCcffaaIndex(indexInAll);
  };

  const handlePrev = () => {
    if (selectedJefeCcffaaIndex === null) return;
    if (selectedJefeCcffaaIndex > 0) {
      setSelectedJefeCcffaaIndex(selectedJefeCcffaaIndex - 1);
    } else {
      setSelectedJefeCcffaaIndex(allJefes.length - 1); // Wrap around
    }
  };

  const handleNext = () => {
    if (selectedJefeCcffaaIndex === null) return;
    if (selectedJefeCcffaaIndex < allJefes.length - 1) {
      setSelectedJefeCcffaaIndex(selectedJefeCcffaaIndex + 1);
    } else {
      setSelectedJefeCcffaaIndex(0); // Wrap around
    }
  };

  // Navegación por teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeVideo) return;
      if (fullscreenImage) {
        if (e.key === 'Escape') setFullscreenImage(null);
        return;
      }
      if (showInstitucionalModal) {
        if (e.key === 'Escape') setShowInstitucionalModal(false);
        return;
      }
      if (selectedJefeCcffaaIndex !== null) {
        if (e.key === 'ArrowLeft') handlePrev();
        else if (e.key === 'ArrowRight') handleNext();
        else if (e.key === 'Escape') setSelectedJefeCcffaaIndex(null);
      } else {
        if (e.key === 'Escape') onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedJefeCcffaaIndex, fullscreenImage, showInstitucionalModal, activeVideo]);

  const handlePlayVideo = () => {
    const videoTitle = 'Comando Conjunto de las Fuerzas Armadas del Perú — Video Institucional';
    nativeVideoService.playVideo('comando_conjunto', {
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

  const currentJefe = selectedJefeCcffaaIndex !== null ? allJefes[selectedJefeCcffaaIndex] : null;

  const strategicRoles = useMemo(() => {
    if (language === 'en') {
      return [
        {
          num: '1',
          title: 'Guarantee independence, sovereignty, and territorial integrity',
          subtitle: 'National Defense and Sovereignty',
          icon: <Shield className="w-6 h-6 text-red-400" />,
          color: 'border-red-500/40 bg-red-950/30',
          tagColor: 'bg-red-950 text-red-300 border-red-500/40',
          description:
            'Planning, coordination, and command of military power across land, maritime, aerospace, and cyber domains to deter threats and defend the homeland.',
          highlights: [
            'Operational deterrence and response to external aggressions',
            'Sovereignty defense along terrestrial borders, 200 maritime miles, and airspace',
            'Tactical and strategic interoperability between Army, Navy, and Air Force',
          ],
        },
        {
          num: '2',
          title: 'Participate in internal order maintenance',
          subtitle: 'Security and National Pacification',
          icon: <Flame className="w-6 h-6 text-amber-400" />,
          color: 'border-amber-500/40 bg-amber-950/30',
          tagColor: 'bg-amber-950 text-amber-300 border-amber-500/40',
          description:
            'Military operations in emergency zones and support to the National Police in combating terrorism and illicit drug trafficking.',
          highlights: [
            'Continuous operations in the VRAEM for definitive pacification',
            'Neutralization of terrorist remnants and illegal mining',
            'Internal order control in states of emergency under constitutional mandate',
          ],
        },
        {
          num: '3',
          title: 'Participate in national development',
          subtitle: 'Integration and Social Action',
          icon: <Building2 className="w-6 h-6 text-emerald-400" />,
          color: 'border-emerald-500/40 bg-emerald-950/30',
          tagColor: 'bg-emerald-950 text-emerald-300 border-emerald-500/40',
          description:
            'Contribution to socioeconomic development through infrastructure projects, integrated civic actions, and support for vulnerable populations.',
          highlights: [
            'Integrated Civic Actions in indigenous communities and border areas',
            'Construction and maintenance of communication routes and bridges',
            'Itinerant Platforms of Social Action (PIAS) by river and air',
          ],
        },
        {
          num: '4',
          title: 'Participate in SINAGERD',
          subtitle: 'Disaster Risk Management',
          icon: <AlertTriangle className="w-6 h-6 text-orange-400" />,
          color: 'border-orange-500/40 bg-orange-950/30',
          tagColor: 'bg-orange-950 text-orange-300 border-orange-500/40',
          description:
            'Immediate response, logistical deployment, search and rescue, and humanitarian assistance during natural disasters and emergencies nationwide.',
          highlights: [
            'Air and river bridges for mass evacuations',
            'Deployment of field hospitals and food distribution',
            'Rapid Intervention Companies for Disasters (CIRD)',
          ],
        },
        {
          num: '5',
          title: 'Participate in foreign policy',
          subtitle: 'International Presence and Peacekeeping',
          icon: <Globe className="w-6 h-6 text-sky-400" />,
          color: 'border-sky-500/40 bg-sky-950/30',
          tagColor: 'bg-sky-950 text-sky-300 border-sky-500/40',
          description:
            'Active participation in UN Peacekeeping Operations (Blue Helmets), interoperability, and multinational combined exercises.',
          highlights: [
            'Peru Engineering Company in the MONUSCO Mission (DR Congo)',
            'Combined multinational exercises (RIMPAC, UNITAS, Resolute Sentinel)',
            'Scientific presence in Antarctica and international defense cooperation treaties',
          ],
        },
      ];
    }
    if (language === 'qu') {
      return [
        {
          num: '1',
          title: 'Mamallaktapa qispisqanta, kikin kayninta amachay',
          subtitle: 'Mamallaqta Amachay',
          icon: <Shield className="w-6 h-6 text-red-400" />,
          color: 'border-red-500/40 bg-red-950/30',
          tagColor: 'bg-red-950 text-red-300 border-red-500/40',
          description:
            'Allpa, mama qucha, wayra hinaspa ciberespacio awqaqkunapa kuska llamk’aynin mamallaktata amachanapaq.',
          highlights: [
            'Hawa awqakunamanta mamallaktata amachay',
            'Saywakunapi, 200 millas mama quchapi hinaspa wayra pachapi amachay',
            'Awqaqpacha, Mama Qucha, Wayra awqaqkuna kuska llamk’ayninku',
          ],
        },
        {
          num: '2',
          title: 'Ukhu allin kawsaypi llamk’ay',
          subtitle: 'Qasikay hinaspa Allin Kawsay',
          icon: <Flame className="w-6 h-6 text-amber-400" />,
          color: 'border-amber-500/40 bg-amber-950/30',
          tagColor: 'bg-amber-950 text-amber-300 border-amber-500/40',
          description:
            'VRAEM suyupi terrorismo hinaspa narcotráfico chinkachinapaq Policía Nacional yanapay.',
          highlights: [
            'VRAEM suyupi wiñay llamk’ay qasikay tarinapaq',
            'Terroristakunata hinaspa mana allin quri hurquqkunata saruy',
            'Sasachakuy pachapi ukhu hawkayayta kamachiy',
          ],
        },
        {
          num: '3',
          title: 'Mamallaqta wiñariypi yanapay',
          subtitle: 'Huñunakuy hinaspa Llaqta Yanapay',
          icon: <Building2 className="w-6 h-6 text-emerald-400" />,
          color: 'border-emerald-500/40 bg-emerald-950/30',
          tagColor: 'bg-emerald-950 text-emerald-300 border-emerald-500/40',
          description:
            'Ñankuna, chakakuna ruraspa hinaspa sacha suyukunapi runakunata yanapaspa llamk’ay.',
          highlights: [
            'Suyu saywakunapi runakunaman hampikuy hinaspa mikuy apay',
            'Musuq ñankunata hinaspa chakakunata kicharipuy',
            'PIAS sutiyuq mayu hinaspa wayra pusaqkunawan llaqtakunata yanapay',
          ],
        },
        {
          num: '4',
          title: 'SINAGERD nisqapi llamk’ay',
          subtitle: 'Llaqta Llakikuy Amachay',
          icon: <AlertTriangle className="w-6 h-6 text-orange-400" />,
          color: 'border-orange-500/40 bg-orange-950/30',
          tagColor: 'bg-orange-950 text-orange-300 border-orange-500/40',
          description:
            'Pacha kuyuy, llukllakuna rikurimuptin chinkasqakunata qispichiy hinaspa yanapay.',
          highlights: [
            'Wayrawan hinaspa mayuwan runakunata qispichiy',
            'Hampi wasikuna sayachiy hinaspa mikuy aypuy',
            'CIRD sutiyuq utqaylla chayaq awqaqkuna',
          ],
        },
        {
          num: '5',
          title: 'Hawa mamallaqtakunawan llamk’ay',
          subtitle: 'Pacha Qasikay Yanapay',
          icon: <Globe className="w-6 h-6 text-sky-400" />,
          color: 'border-sky-500/40 bg-sky-950/30',
          tagColor: 'bg-sky-950 text-sky-300 border-sky-500/40',
          description:
            'ONU pacha qasikay Cascos Azules nisqapi hinaspa kuska ejercicio ruraykunapi llamk’ay.',
          highlights: [
            'MONUSCO Congo suyupi Piruw awqaqkuna llamk’aynin',
            'RIMPAC, UNITAS, Resolute Sentinel kuska ejercicios',
            'Antártida chiri suyupi yachay maskay hinaspa amachay',
          ],
        },
      ];
    }
    return [
      {
        num: '1',
        title: 'Garantizar la independencia, soberanía e integridad territorial',
        subtitle: 'Defensa Nacional y Soberanía',
        icon: <Shield className="w-6 h-6 text-red-400" />,
        color: 'border-red-500/40 bg-red-950/30',
        tagColor: 'bg-red-950 text-red-300 border-red-500/40',
        description:
          'Planeamiento, coordinación y conducción del poder militar en los espacios terrestre, marítimo, aéreo y ciberespacial para disuadir amenazas y defender la patria.',
        highlights: [
          'Disuasión y respuesta operativa ante agresiones externas',
          'Defensa de la soberanía en fronteras terrestres, 200 millas marítimas y espacio aéreo',
          'Interoperabilidad táctica y estratégica entre Ejército, Marina y FAP',
        ],
      },
      {
        num: '2',
        title: 'Participar en el orden interno',
        subtitle: 'Seguridad y Pacificación Nacional',
        icon: <Flame className="w-6 h-6 text-amber-400" />,
        color: 'border-amber-500/40 bg-amber-950/30',
        tagColor: 'bg-amber-950 text-amber-300 border-amber-500/40',
        description:
          'Conducción de operaciones militares en zonas de emergencia y apoyo a la Policía Nacional del Perú en la lucha contra el terrorismo y el narcotráfico.',
        highlights: [
          'Operaciones continuas en el VRAEM para la pacificación definitiva',
          'Neutralización de remanentes terroristas y minería ilegal',
          'Control del orden interno en estados de emergencia bajo mandato constitucional',
        ],
      },
      {
        num: '3',
        title: 'Participar en el desarrollo nacional',
        subtitle: 'Integración y Acción Social',
        icon: <Building2 className="w-6 h-6 text-emerald-400" />,
        color: 'border-emerald-500/40 bg-emerald-950/30',
        tagColor: 'bg-emerald-950 text-emerald-300 border-emerald-500/40',
        description:
          'Contribución al desarrollo socioeconómico del país mediante obras de infraestructura, acciones cívicas integradas y apoyo a poblaciones vulnerables.',
        highlights: [
          'Acciones Cívicas Integradas en comunidades nativas y zonas de frontera',
          'Apertura y mantenimiento de vías de comunicación y puentes',
          'Plataformas Itinerantes de Acción Social (PIAS) fluviales y aéreas',
        ],
      },
      {
        num: '4',
        title: 'Participar en el SINAGERD',
        subtitle: 'Gestión del Riesgo de Desastres',
        icon: <AlertTriangle className="w-6 h-6 text-orange-400" />,
        color: 'border-orange-500/40 bg-orange-950/30',
        tagColor: 'bg-orange-950 text-orange-300 border-orange-500/40',
        description:
          'Respuesta inmediata, despliegue logístico, rescate y asistencia humanitaria ante catástrofes naturales y emergencias a nivel nacional.',
        highlights: [
          'Puentes aéreos y fluviales para evacuaciones masivas',
          'Instalación de hospitales de campaña y distribución de víveres',
          'Compañías de Intervención Rápida para Desastres (CIRD)',
        ],
      },
      {
        num: '5',
        title: 'Participar en la política exterior',
        subtitle: 'Proyección Internacional y Misiones de Paz',
        icon: <Globe className="w-6 h-6 text-sky-400" />,
        color: 'border-sky-500/40 bg-sky-950/30',
        tagColor: 'bg-sky-950 text-sky-300 border-sky-500/40',
        description:
          'Participación activa en Operaciones de Mantenimiento de la Paz de la ONU (Cascos Azules), interoperabilidad y ejercicios combinados multinacionales.',
        highlights: [
          'Compañía de Ingeniería Perú en la Misión MONUSCO (República Democrática del Congo)',
          'Ejercicios multinacionales combinados (RIMPAC, UNITAS, Resolute Sentinel)',
          'Presencia y cooperación en la Antártida y acuerdos de defensa internacional',
        ],
      },
    ];
  }, [language]);

  return (
    <div className="flex-1 min-h-0 bg-slate-900/90 backdrop-blur-2xl rounded-3xl border border-red-500/30 overflow-hidden shadow-2xl animate-fade-in flex flex-col justify-between select-none">
      {/* ============================================================ */}
      {/* TOP BAR                                                      */}
      {/* ============================================================ */}
      <div className="px-5 py-3 md:px-7 md:py-3.5 bg-slate-950/95 border-b border-red-500/20 flex items-center justify-between gap-4 flex-shrink-0 z-20 backdrop-blur-xl">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-red-500/40 text-red-300 hover:bg-red-600 hover:text-white transition-all shadow-xl text-xs font-black min-h-[40px] touch-active flex-shrink-0 cursor-pointer"
            title={t.close || "Cerrar galería y volver a armas"}
          >
            <X className="w-4 h-4 text-red-400" />
            <span>{t.close || 'Cerrar'}</span>
          </button>


          <div className="min-w-0 flex items-center gap-2.5">
            <div className="w-3.5 h-3.5 rounded-full border border-white/60 bg-red-600 shadow flex-shrink-0" />
            <h2 className="text-base md:text-xl font-black text-white truncate">
              {t.gallery_jc_title || 'JEFES DEL COMANDO CONJUNTO DE LAS FUERZAS ARMADAS DEL PERÚ'}
            </h2>
          </div>
        </div>

        {/* Acciones: Audio + Video + Organigrama */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          {/* Botón Información Institucional, Roles y Organigrama */}
          <button
            onClick={() => setShowInstitucionalModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900/90 hover:bg-red-950/80 text-red-300 border border-red-500/40 text-xs font-black transition-all shadow-md touch-active cursor-pointer"
            title="Ver Misión, Visión, Roles Estratégicos y Organigrama del CCFFAA"
          >
            <span>{t.info_organigram || '🏛️ Roles y Organigrama'}</span>
          </button>

          {/* Audio Himno */}
          {himnoUrl && (
            <button
              onClick={toggleMute}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black transition-all shadow-md touch-active border cursor-pointer ${
                isPlaying && !isMuted
                  ? 'bg-red-950/90 text-red-300 border-red-400/60 shadow-red-950/60'
                  : 'bg-slate-900/90 text-slate-400 border-slate-700 hover:text-white'
              }`}
              title={isPlaying && !isMuted ? 'Silenciar Himno Oficial' : 'Reproducir Himno Oficial'}
            >
              {isPlaying && !isMuted ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-red-400 animate-pulse flex-shrink-0" />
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
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-black transition-all shadow-lg shadow-red-950/60 touch-active cursor-pointer"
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
      {selectedJefeCcffaaIndex === null ? (
        /* ------------------------------------------------------------ */
        /* MODO 1: GRILLA DE THUMBNAILS                                 */
        /* ------------------------------------------------------------ */
        <div className="flex-1 min-h-0 flex flex-col p-4 md:p-6 overflow-hidden">
          {/* Banner de Información Institucional y Organigrama */}
          <div className="mb-4 p-4 rounded-2xl bg-gradient-to-r from-slate-950/95 via-red-950/30 to-slate-950/95 border border-red-500/30 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4 flex-shrink-0">
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-red-400 bg-red-950/80 px-2.5 py-0.5 rounded-full border border-red-500/30">
                  {language === 'en' ? 'CCFFAA • Joint Strategic Command' : language === 'qu' ? 'CCFFAA • Kuska Estratégico Pusay' : 'CCFFAA • Conducción Estratégica Conjunta'}
                </span>
                <span className="text-[10px] font-bold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-500/30">
                  {language === 'en' ? 'Created on February 1, 1957' : language === 'qu' ? '1 Hatun Poqoy 1957 watapi paqarichisqa' : 'Creado el 1 de Febrero de 1957'}
                </span>
              </div>
              <h3 className="text-sm md:text-base font-black text-white">
                {language === 'en' ? 'Unity, Interoperability and Defense of National Sovereignty' : language === 'qu' ? "Hukllawakuy, Kuska Llamk'ay hinaspa Mamallaqta Amachay" : 'Unidad, Interoperabilidad y Defensa de la Soberanía Nacional'}
              </h3>
              <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed text-justify">
                <strong>{language === 'en' ? 'Mission: ' : language === 'qu' ? "Llamk'ay Misión: " : 'Misión: '}</strong>
                {language === 'en'
                  ? 'Plan, prepare, coordinate, and conduct joint military operations of the Armed Forces across land, sea, air, and cyber domains to guarantee independence, sovereignty, and territorial integrity, and participate in internal order and national development.'
                  : language === 'qu'
                  ? "Piruw Awqaqkunapa kuska llamk'ayninta allichay, kamachiy hinaspa pusay allpa, lamar qucha, wayra pachapi mamallaqta qispisqanta amachanapaq hinaspa wiñariy yanapanapaq."
                  : 'Planear, preparar, coordinar y conducir las operaciones y acciones militares conjuntas de las Fuerzas Armadas en los espacios terrestre, marítimo, aéreo y ciberespacial para garantizar la independencia, soberanía e integridad territorial, y participar en el orden interno y el desarrollo del país.'}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-red-300">
                <span className="font-bold text-slate-400">
                  {language === 'en' ? 'Component Services:' : language === 'qu' ? 'Huñusqa Wasikuna:' : 'Institutos Componentes:'}
                </span>
                <span className="bg-slate-900 px-2.5 py-0.5 rounded border border-emerald-500/30 text-emerald-300 font-bold">
                  {language === 'en' ? '🪖 Army' : language === 'qu' ? '🪖 Awqaqpacha' : '🪖 Ejército'}
                </span>
                <span className="bg-slate-900 px-2.5 py-0.5 rounded border border-blue-500/30 text-blue-300 font-bold">
                  {language === 'en' ? '⚓ Navy' : language === 'qu' ? '⚓ Mama Qucha Awqaqkuna' : '⚓ Marina de Guerra'}
                </span>
                <span className="bg-slate-900 px-2.5 py-0.5 rounded border border-sky-500/30 text-sky-300 font-bold">
                  {language === 'en' ? '✈️ Air Force' : language === 'qu' ? '✈️ Wayra Awqaqkuna' : '✈️ Fuerza Aérea'}
                </span>
              </div>
            </div>

            {/* Thumbnail Interactivo del Organigrama */}
            <div
              onClick={() =>
                setFullscreenImage({
                  url: '/assets/armas/organigrama_ccffaa.png',
                  title: language === 'en' ? 'Organizational Chart of the Armed Forces Joint Command' : language === 'qu' ? 'Awqaqkuna Huñusqa Kamachiypa Organigraman' : 'Organigrama del Comando Conjunto de las Fuerzas Armadas',
                  description: language === 'en' ? 'Operational Structure and Operational Commands' : language === 'qu' ? "Awqanakuy Wasi Allichay" : 'Estructura Orgánica Operativa y Comandos Operacionales',
                })
              }
              className="w-full md:w-56 h-28 bg-white/95 rounded-xl border-2 border-red-400 overflow-hidden shadow-lg group/org cursor-pointer relative flex items-center justify-center p-1 flex-shrink-0 hover:scale-[1.02] transition-transform"
            >
              <img
                src="/assets/armas/organigrama_ccffaa.png"
                alt="Organigrama del CCFFAA"
                className="w-full h-full object-contain"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover/org:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-white text-[11px] font-black p-2 text-center">
                <ZoomIn className="w-5 h-5 text-red-400 animate-pulse" />
                <span>{language === 'en' ? 'View HD Org Chart' : language === 'qu' ? 'HD Organigrama Qhaway' : 'Ver Organigrama HD'}</span>
              </div>
              <div className="absolute bottom-1 right-1 bg-black/80 text-[9px] font-extrabold text-red-300 px-2 py-0.5 rounded border border-red-500/40">
                🔍 {language === 'en' ? 'CCFFAA Org Chart' : language === 'qu' ? 'CCFFAA Organigrama' : 'Organigrama CCFFAA'}
              </div>
            </div>
          </div>

          {/* Barra de Búsqueda y Conteo */}
          <div className="flex items-center justify-between gap-4 mb-3 flex-shrink-0">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-red-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={t.search_cmdte_placeholder || 'Buscar por nombre, período, grado o cargo...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950/90 border border-red-500/30 rounded-full pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-400 shadow-inner"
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

            <div className="text-xs text-red-400/90 font-bold bg-slate-950/80 px-3.5 py-1.5 rounded-full border border-red-500/20">
              <span>{filteredJefes.length} de {allJefes.length} {t.total_chiefs || t.total_registered || 'Jefes del CCFFAA'}</span>
            </div>
          </div>

          {/* Grilla de Miniaturas */}
          <div
            ref={gridScrollRef}
            className="flex-1 min-h-0 overflow-y-auto kiosk-scroll grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 p-1 content-start auto-rows-max"
          >
            {filteredJefes.map((jefe) => {
              const originalIndex = allJefes.findIndex((j) => j.id === jefe.id);
              return (
                <button
                  key={jefe.id}
                  onClick={() => handleSelectJefe(originalIndex)}
                  className="kiosk-grid-item group rounded-2xl bg-slate-950 border border-red-500/20 hover:border-red-400 hover:shadow-[0_0_20px_rgba(239,68,68,0.25)] transition-all duration-150 overflow-hidden flex flex-col text-left touch-active cursor-pointer h-60"
                >
                  {/* Imagen */}
                  <div className="w-full flex-1 bg-black/60 overflow-hidden flex items-center justify-center p-2 relative">
                    <img
                      src={jefe.imagen}
                      alt={jefe.nombreCompleto}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="absolute top-2 right-2 bg-black/75 px-1.5 py-0.5 rounded text-[10px] font-mono font-black text-amber-300 border border-amber-500/30">
                      #{jefe.orden}
                    </div>
                  </div>

                  {/* Info inferior */}
                  <div className="w-full bg-slate-950 border-t border-slate-800/90 p-2.5 flex flex-col justify-between flex-shrink-0">
                    <div className="text-[10px] font-bold text-amber-400 truncate mb-0.5">
                      {jefe.periodo || 'Histórico'}
                    </div>
                    <h4 className="text-xs font-black text-white group-hover:text-red-300 transition-colors line-clamp-2 leading-tight">
                      {jefe.nombreCompleto}
                    </h4>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* ------------------------------------------------------------ */
        /* MODO 2: DETALLE DEL JEFE (FOTO IZQ, TEXTO DER)              */
        /* ------------------------------------------------------------ */
        currentJefe && (
          <div className="flex-1 min-h-0 flex flex-col p-4 md:p-6 overflow-hidden">
            {/* Barra de Navegación entre Jefes */}
            <div className="flex items-center justify-between gap-4 mb-3 pb-3 border-b border-slate-800/80 flex-shrink-0 flex-wrap">
              <button
                onClick={() => setSelectedJefeCcffaaIndex(null)}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-950/90 border-2 border-red-500/50 text-red-300 hover:bg-red-600 hover:text-white transition-all text-xs font-black touch-active shadow-md cursor-pointer"
                title={t.btn_back_bio_list || "Cerrar biografía y volver a la lista de Jefes"}
              >
                <ArrowLeft className="w-4 h-4 text-red-400" />
                <span>{t.btn_back_bio_list || 'Volver a Lista de Biografías'} ({allJefes.length})</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrev}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-950 border border-slate-700 text-slate-200 hover:text-white hover:border-red-400 text-xs font-bold transition-all touch-active cursor-pointer"
                  title={t.btn_prev || "Jefe anterior"}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{t.btn_prev || 'Anterior'}</span>
                </button>

                <span className="text-xs font-mono font-bold text-amber-400 bg-slate-950 px-3 py-1.5 rounded-full border border-slate-800">
                  {currentJefe.orden} / {allJefes.length}
                </span>

                <button
                  onClick={handleNext}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-950 border border-slate-700 text-slate-200 hover:text-white hover:border-red-400 text-xs font-bold transition-all touch-active cursor-pointer"
                  title={t.btn_next || "Siguiente Jefe"}
                >
                  <span>{t.btn_next || 'Siguiente'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

              </div>
            </div>

            {/* Cuerpo: 2 Columnas (Foto + Fechas + Nombre a la izquierda, Biografía a la derecha) */}
            <div className="flex-1 min-h-0 flex flex-col md:flex-row gap-6 overflow-hidden">
              {/* COLUMNA IZQUIERDA: Foto, Fechas y Nombre */}
              <div className="w-full md:w-[320px] lg:w-[360px] flex flex-col items-center bg-slate-950/80 rounded-2xl border border-red-500/30 p-4 shadow-xl flex-shrink-0 overflow-y-auto kiosk-scroll">
                {/* Foto Retrato */}
                <div
                  onClick={() => setFullscreenImage({ url: currentJefe.imagen, title: currentJefe.nombreCompleto })}
                  className="w-48 h-60 md:w-56 md:h-72 rounded-xl bg-black border-2 border-red-500/40 overflow-hidden shadow-2xl flex items-center justify-center p-1.5 relative group cursor-pointer mb-4"
                >
                  <img
                    src={currentJefe.imagen}
                    alt={currentJefe.nombreCompleto}
                    className="w-full h-full object-contain rounded-lg group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-red-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                    <ZoomIn className="w-8 h-8 text-white drop-shadow" />
                  </div>
                </div>

                {/* Período / Fechas */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-black mb-2 shadow-sm text-center">
                  <Calendar className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span>{currentJefe.periodo}</span>
                </div>

                {/* Cargo */}
                <div className="text-[11px] font-bold text-slate-300 bg-slate-900/90 px-3 py-1 rounded-full border border-slate-700/80 mb-2 text-center">
                  {language === 'en' ? (currentJefe.cargo_en || currentJefe.cargo) : language === 'qu' ? (currentJefe.cargo_qu || currentJefe.cargo) : currentJefe.cargo}
                </div>

                {/* Nombre Completo */}
                <h3 className="text-base md:text-lg font-black text-white text-center leading-tight mb-2">
                  {currentJefe.nombreCompleto}
                </h3>

                {/* Grado */}
                {currentJefe.grado && (
                  <span className="text-[11px] font-bold text-red-400 bg-red-950/60 px-2.5 py-0.5 rounded-md border border-red-500/30 uppercase tracking-wide text-center">
                    {language === 'en' ? (currentJefe.grado_en || currentJefe.grado) : language === 'qu' ? (currentJefe.grado_qu || currentJefe.grado) : currentJefe.grado}
                  </span>
                )}
              </div>

              {/* COLUMNA DERECHA: Biografía Exacta */}
              <div className="flex-1 min-h-0 bg-slate-950/60 rounded-2xl border border-slate-800/80 p-5 md:p-7 overflow-y-auto kiosk-scroll flex flex-col justify-start">
                <p className="text-slate-200 text-sm md:text-base leading-relaxed md:leading-loose text-justify font-normal tracking-wide">
                  {language === 'en' && currentJefe.biografia_en ? currentJefe.biografia_en : language === 'qu' && currentJefe.biografia_qu ? currentJefe.biografia_qu : currentJefe.biografia}
                </p>

                {/* Botón inferior para volver a la lista tras terminar la lectura */}
                <div className="mt-8 pt-5 border-t border-slate-800/80 flex items-center justify-between gap-4 flex-wrap flex-shrink-0">
                  <button
                    onClick={() => setSelectedJefeCcffaaIndex(null)}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-950/90 border border-red-500/50 text-red-300 hover:bg-red-600 hover:text-white text-xs font-black transition-all touch-active shadow-md cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 text-red-400" />
                    <span>{t.btn_back_bio_list || 'Volver a la Lista de Biografías'}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handlePrev}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-900 border border-slate-700 text-slate-200 hover:text-white hover:border-red-400 text-xs font-bold transition-all touch-active cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>{t.btn_prev || 'Anterior'}</span>
                    </button>
                    <button
                      onClick={handleNext}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-900 border border-slate-700 text-slate-200 hover:text-white hover:border-red-400 text-xs font-bold transition-all touch-active cursor-pointer"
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
      {/* MODAL INSTITUCIONAL: ROLES ESTRATÉGICOS Y ORGANIGRAMA        */}
      {/* ============================================================ */}
      {showInstitucionalModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 md:p-8 animate-fade-in">
          <div className="bg-slate-900 border-2 border-red-500/40 rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            {/* Header del modal */}
            <div className="px-6 py-4 bg-slate-950 border-b border-red-500/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <h3 className="text-base md:text-lg font-black text-white">
                  {language === 'en' ? 'Constitutional Roles & Organic Structure of the CCFFAA' : language === 'qu' ? 'CCFFAA Kamachiykuna hinaspa Wasi Allichay' : 'Roles Constitucionales y Estructura Orgánica del CCFFAA'}
                </h3>
              </div>
              <button
                onClick={() => setShowInstitucionalModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contenido del modal con scroll */}
            <div className="p-6 overflow-y-auto space-y-6 kiosk-scroll text-slate-200">
              {/* Bloque Misión y Visión */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950/80 border border-red-500/20">
                  <h4 className="text-xs font-black uppercase text-red-400 mb-1 flex items-center gap-1.5">
                    <Shield className="w-4 h-4" /> {language === 'en' ? 'Institutional Mission' : language === 'qu' ? "Llamk'ay Misión" : 'Misión Institucional'}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed text-justify">
                    {language === 'en'
                      ? 'Plan, prepare, coordinate, and conduct joint military operations of the Armed Forces across land, sea, air, and cyber domains to guarantee independence, sovereignty, and territorial integrity, and participate in internal order and national development.'
                      : language === 'qu'
                      ? "Piruw Awqaqkunapa kuska llamk'ayninta allichay, kamachiy hinaspa pusay allpa, lamar qucha, wayra pachapi mamallaqta qispisqanta amachanapaq hinaspa wiñariy yanapanapaq."
                      : 'Planear, preparar, coordinar y conducir las operaciones y acciones militares conjuntas de las Fuerzas Armadas en los espacios terrestre, marítimo, aéreo y ciberespacial, a fin de garantizar la independencia, soberanía e integridad territorial, y participar en el orden interno y desarrollo nacional.'}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/80 border border-red-500/20">
                  <h4 className="text-xs font-black uppercase text-red-400 mb-1 flex items-center gap-1.5">
                    <Award className="w-4 h-4" /> {language === 'en' ? 'Strategic Vision' : language === 'qu' ? 'Estratégica Visión' : 'Visión Estratégica'}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed text-justify">
                    {language === 'en'
                      ? 'To be a modern, interoperable, highly deterrent, and efficient joint military organization, with immediate response capability to any threat against national defense and security, recognized for its ethical leadership and patriotism.'
                      : language === 'qu'
                      ? "Musuq, llapan awqaqkunawan huñunasqa, ch'ulla shunkuwan amachaq hinaspa utqaylla kutichiq wasi kay, mamallaqtapaq allin llamk'aypi riqsisqa."
                      : 'Ser un organismo militar conjunto moderno, interoperable, altamente disuasivo y eficiente, con capacidad de respuesta inmediata ante cualquier amenaza a la seguridad y defensa nacional, reconocido por su liderazgo ético y compromiso con la patria.'}
                  </p>
                </div>
              </div>

              {/* Organigrama Interactivo */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-red-500/30 flex flex-col items-center">
                <div className="w-full flex items-center justify-between mb-2">
                  <h4 className="text-xs font-black uppercase text-red-400 flex items-center gap-1.5">
                    <Layers className="w-4 h-4" /> {language === 'en' ? 'Organizational Chart of the Joint Command' : language === 'qu' ? 'Huñusqa Kamachiypa Organigraman' : 'Organigrama del Comando Conjunto'}
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    {language === 'en' ? 'Click to expand in fullscreen' : language === 'qu' ? 'Hatun qhawanapaq llankay' : 'Clic para ampliar en pantalla completa'}
                  </span>
                </div>
                <div
                  onClick={() => {
                    setShowInstitucionalModal(false);
                    setFullscreenImage({
                      url: '/assets/armas/organigrama_ccffaa.png',
                      title: language === 'en' ? 'Organizational Chart of the Armed Forces Joint Command' : language === 'qu' ? 'Awqaqkuna Huñusqa Kamachiypa Organigraman' : 'Organigrama del Comando Conjunto de las Fuerzas Armadas',
                      description: language === 'en' ? 'Operational Structure and Operational Commands' : language === 'qu' ? "Awqanakuy Wasi Allichay" : 'Estructura Operativa y Comandos Operacionales',
                    });
                  }}
                  className="w-full max-h-72 bg-white rounded-lg p-2 cursor-pointer border border-red-500/40 hover:border-red-400 transition-colors flex items-center justify-center overflow-hidden"
                >
                  <img
                    src="/assets/armas/organigrama_ccffaa.png"
                    alt="Organigrama CCFFAA"
                    className="max-h-64 object-contain"
                  />
                </div>
              </div>

              {/* 5 Roles Estratégicos */}
              <div>
                <h4 className="text-xs font-black uppercase text-amber-400 mb-3 flex items-center gap-1.5">
                  <Shield className="w-4 h-4" /> {language === 'en' ? '5 Constitutional Strategic Roles' : language === 'qu' ? '5 Hatun Kamachiy Llamk’aykuna' : '5 Roles Estratégicos Constitucionales'}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {strategicRoles.map((role) => (
                    <div
                      key={role.num}
                      className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-red-500/40 transition-colors"
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="w-5 h-5 rounded-full bg-red-950 border border-red-500/40 text-red-400 text-[11px] font-black flex items-center justify-center">
                          {role.num}
                        </span>
                        <h5 className="text-xs font-black text-white">{role.title}</h5>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed text-justify mb-2">
                        {role.description}
                      </p>
                      <ul className="space-y-1">
                        {role.highlights.map((h, i) => (
                          <li key={i} className="text-[10px] text-slate-400 flex items-start gap-1.5">
                            <span className="text-red-400 font-bold">•</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer modal */}
            <div className="px-6 py-3 bg-slate-950 border-t border-red-500/20 flex justify-end">
              <button
                onClick={() => setShowInstitucionalModal(false)}
                className="px-5 py-1.5 rounded-full bg-red-950/80 hover:bg-red-900 border border-red-500/50 text-white text-xs font-bold transition-all cursor-pointer"
              >
                {t.close || 'Cerrar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL FULLSCREEN ZOOM DE IMAGEN                             */}
      {/* ============================================================ */}
      {fullscreenImage && (
        <div
          onClick={() => setFullscreenImage(null)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl max-h-[90vh] bg-slate-950 rounded-3xl border border-red-500/40 p-4 flex flex-col items-center shadow-2xl overflow-hidden"
          >
            <button
              onClick={() => setFullscreenImage(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-slate-900 border border-red-500/50 text-red-300 hover:text-white hover:bg-red-950 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-full flex items-center justify-center max-h-[78vh] overflow-hidden p-2">
              <img
                src={fullscreenImage.url}
                alt={fullscreenImage.title}
                className="max-w-full max-h-[75vh] object-contain rounded-xl shadow-2xl"
              />
            </div>
            <div className="w-full mt-2 text-center">
              <h4 className="text-sm font-black text-white">{fullscreenImage.title}</h4>
              {fullscreenImage.description && (
                <p className="text-xs text-slate-400 mt-0.5">{fullscreenImage.description}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL REPRODUCTOR DE VIDEO FALLBACK                         */}
      {/* ============================================================ */}
      {activeVideo && (
        <VideoPlayerModal
          videoUrl={activeVideo.url}
          title={activeVideo.title}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </div>
  );
};
