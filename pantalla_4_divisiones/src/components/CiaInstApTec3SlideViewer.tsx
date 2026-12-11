import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Shield,
  FileText,
  Award,
  Target,
  Flame,
  Zap,
  Sun,
  Crosshair,
  Rocket,
  Volume2,
  Cpu,
  GraduationCap
} from 'lucide-react';
import type { UnitSlide } from '../context/DivisionesContext';
import { useI18n } from '../context/I18nContext';

interface UnitSlideViewerProps {
  slides?: UnitSlide[];
  unitName?: string;
  unitSede?: string;
  unitEscudo?: string;
  onClose?: () => void;
}

export const CiaInstApTec3SlideViewer: React.FC<UnitSlideViewerProps> = ({
  unitEscudo,
  onClose,
}) => {
  const { language } = useI18n();
  const [currentIndex, setCurrentIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // 7 diapositivas estructuradas al estilo Cazadores / 6ª Brigada:
  // Slide 1: Reseña Histórica e Información Institucional
  // Slide 2: Reseña Biográfica del Patrono (Tte Inf Williams Leyva Cárdenas)
  // Slide 3: Galería de Ex Comandantes (2009 – 2015)
  // Slide 4: Galería de Ex Comandantes (2016 – 2026)
  // Slide 5: Heráldica y Simbología del Escudo
  // Slide 6: Lema Oficial «Un Solo Puño, Un Solo Corazón»
  // Slide 7: Mística y Doctrina de Instrucción Técnica Antitanque
  const totalSlides = 7;

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : totalSlides - 1));
  }, [totalSlides]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev < totalSlides - 1 ? prev + 1 : 0));
  }, [totalSlides]);

  // Navegación por teclado (Flechas Izquierda / Derecha / Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goToPrev();
      if (e.key === 'ArrowRight') goToNext();
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToPrev, goToNext, onClose]);

  // Gestos táctiles Swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const diff = touchStartX.current - touchEndX.current;
    const threshold = 50;
    if (diff > threshold) {
      goToNext();
    } else if (diff < -threshold) {
      goToPrev();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  // Textos y contenido localizado (es, en, qu)
  const content = {
    es: {
      unitBadge: 'COMPAÑÍA DE INSTRUCCIÓN Y APOYO TÉCNICO N° 3',
      unitSub: '«TENIENTE WILLIAMS LEYVA CÁRDENAS»',
      groupBadge: 'AGRUPAMIENTO ANTITANQUE «CAZADORES» N° 3 • III DE',
      sedeBadge: 'FUERTE ARICA • LOCUMBA, TACNA',
      motto: '«UN SOLO PUÑO • UN SOLO CORAZÓN»',
      slide1: {
        badge: 'MISIÓN DOCTRINARIA Y CAPACITACIÓN ANTITANQUE',
        title: 'COMPAÑÍA DE INSTRUCCIÓN Y APOYO TÉCNICO N° 3',
        subtitle: 'RESEÑA HISTÓRICA E INFORMACIÓN INSTITUCIONAL',
        paragraphs: [
          'La Compañía de Instrucción y Apoyo Técnico N° 3 «Tte Williams Leyva Cárdenas» fue creada formalmente mediante Resolución Ministerial N° 779-2009/DE/EP el 14 de agosto de 2009 en la ciudad de Lima, erigiéndose como el núcleo especializado de doctrina, instrucción y sostenimiento técnico del Agrupamiento Antitanque «Cazadores» N° 3 de la III División de Ejército.',
          'A lo largo de su trayectoria militar y operativa, la unidad se instaló sucesivamente en el Cuartel General del Ejército en San Borja, Fuerte Hoyos Rubio en el Rímac, Cuartel San Martín en Miraflores, Centro de Educación del Ejército (COEDE) en Chorrillos, Cuartel Coronel Gregorio Albarracín en Tacna, y actualmente consolida sus operaciones en el emblemático Fuerte Arica en Locumba.',
          'La evolución constante de la doctrina y la tecnología en la guerra moderna trajo como consecuencia imperiosa incrementar la capacidad bélica en armas contracarro para su empleo decisivo contra blindados enemigos en el teatro de operaciones del sur.',
          'Con la adquisición e incorporación para el país de los avanzados misiles antitanque SPIKE-IR, SPIKE LR y KORNET-E, la compañía asumió con gallardía y precisión la alta responsabilidad de instruir, certificar y preparar a los oficiales y suboficiales operadores de sistemas antitanque, garantizando la superioridad táctica y la defensa de la soberanía nacional.',
        ],
      },
      slide2: {
        badge: 'PATRONO Y HÉROE TUTELAR',
        title: 'TENIENTE DE INFANTERÍA WILLIAMS LEYVA CÁRDENAS',
        subtitle: 'RESEÑA BIOGRÁFICA DEL PATRONO DE LA UNIDAD (1966 – 1992)',
        paragraphs: [
          'El Teniente de Infantería Williams Leyva Cárdenas nació el 26 de mayo de 1966 en Chocope – Ascope, departamento de La Libertad. Hijo de don Orlando Leyva Torres y doña Francisca Cárdenas Cabrera, disfrutó de una infancia guiada por valores éticos familiares y culminó su educación secundaria con excelencia académica en el Colegio Nacional «Ramón Castilla» de La Libertad.',
          'Guiado por una firme vocación militar y amor patrio, ingresó a la Escuela Militar de Chorrillos el 14 de marzo de 1987. En su etapa de cadete sobresalió por su disciplina, compañerismo y altas calificaciones tácticas, graduándose con honores como Oficial del Arma de Infantería en junio de 1990.',
          'Posteriormente fue destacado al frente de operaciones en Lamas, departamento de San Martín, asumiendo con valentía el combate contra la subversión terrorista para salvaguardar a las poblaciones rurales y restablecer el orden interno y la pacificación nacional.',
          'El 2 de agosto de 1992, en el marco de un riguroso operativo táctico nocturno para la captura de una columna sediciosa, el Teniente Leyva cumplió una labor heroica al frente de su patrulla, ofrendando su vida en el cumplimiento del deber. Su sacrificio supremo perdura como ejemplo imperecedero de lealtad, valor y patriotismo para todos los Cazadores Antitanque.',
        ],
      },
      slide3: {
        badge: 'HISTORIAL DE COMANDO • 2009 A 2015',
        title: 'GALERÍA DE EX COMANDANTES',
        subtitle: 'COMPAÑÍA DE INSTRUCCIÓN Y APOYO TÉCNICO N° 3',
        commanders: [
          { rank: 'CAP EP', name: 'L. CACHAY D.', period: 'AGO 2009 – DIC 2011', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_1_l_cachay_d.jpg' },
          { rank: 'CAP CAB', name: 'R. LEVANO B.', period: 'ENE 2012 – JUN 2012', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_2_r_levano_b.jpg' },
          { rank: 'CAP INF', name: 'D. MENDOZA M.', period: 'JUL 2012 – DIC 2012', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_3_d_mendoza_m.jpg' },
          { rank: 'MY CAB', name: 'H. OLAZABAL R.', period: 'ENE 2013 – DIC 2013', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_4_h_olazabal_r.jpg' },
          { rank: 'MY CAB', name: 'L. BUSTAMANTE P.', period: 'ENE 2014 – DIC 2015', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_5_l_bustamante_p.jpg' },
        ],
      },
      slide4: {
        badge: 'HISTORIAL DE COMANDO • 2016 A 2026',
        title: 'GALERÍA DE EX COMANDANTES',
        subtitle: 'COMPAÑÍA DE INSTRUCCIÓN Y APOYO TÉCNICO N° 3',
        commanders: [
          { rank: 'MY CAB', name: 'A. MONJA M.', period: 'ENE 2016 – DIC 2017', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_6_a_monja_m.jpg' },
          { rank: 'MY CAB', name: 'R. LOZA F.', period: 'ENE 2018 – DIC 2019', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_7_r_loza_f.jpg' },
          { rank: 'MY CAB', name: 'J. CASTILLO C.', period: 'ENE 2020 – DIC 2021', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_8_j_castillo_c.jpg' },
          { rank: 'MY CAB', name: 'J. CATERIANO J.', period: 'ENE 2022 – DIC 2022', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_9_j_cateriano_j.jpg' },
          { rank: 'MY CAB', name: 'M. MENDOZA L.', period: 'ENE 2023 – DIC 2024', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_10_m_mendoza_l.jpg' },
          { rank: 'MY CAB', name: 'R. SILVA M.', period: 'ENE 2025 – DIC 2026', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_11_r_silva_m.jpg' },
        ],
      },
      slide5: {
        badge: 'HERÁLDICA Y SIMBOLOGÍA INSTITUCIONAL',
        title: 'ESCUDO OFICIAL DE LA UNIDAD',
        subtitle: 'SIGNIFICADO DE LOS ELEMENTOS EMBLEMÁTICOS DEL EMBLEMA',
        items: [
          {
            title: 'SISTEMA SPIKE LR',
            desc: 'Sistema antitanque electroóptico de 4ª generación con capacidad de ataque superior (top-attack) y guiado por fibra óptica, permitiendo máxima precisión hasta los 4,000 metros.',
            icon: Crosshair,
          },
          {
            title: 'LANZADOR KORNET-E',
            desc: 'Sistema contracarro guiado por haz láser de alta velocidad, diseñado para batir y penetrar blindajes reactivos pesados con cabeza en tándem de alto impacto.',
            icon: Target,
          },
          {
            title: 'MISILES SPIKE Y KORNET',
            desc: 'Simbolizan el poder destructivo letal, la listeza operativa y la capacidad antiblindaje para neutralizar cualquier masa de tanques hostiles en el teatro de operaciones.',
            icon: Rocket,
          },
          {
            title: 'LA ESPADA Y EL SOL',
            desc: 'La espada representa el Don de Mando, autoridad marcial y temple guerrero; el Sol resplandeciente simboliza las raíces milenarias y la grandeza del Imperio de los Incas.',
            icon: Sun,
          },
          {
            title: 'LA FRANJA BICOLOR ROJA Y BLANCA',
            desc: 'Representa el Pabellón Nacional del Perú, la soberanía territorial inalienable y el juramento solemne de entrega absoluta a la Patria.',
            icon: Shield,
          },
          {
            title: 'PATRONO TTE WILLIAMS LEYVA',
            desc: 'Inscripción perenne del nombre de la compañía y su héroe patrono, recordando la abnegación y vocación de entrega que guía a la unidad.',
            icon: Award,
          },
        ],
      },
      slide6: {
        badge: 'DOCTRINA Y MÍSTICA MILITAR',
        title: '«UN SOLO PUÑO, UN SOLO CORAZÓN»',
        subtitle: 'LEMA OFICIAL DE LA COMPAÑÍA DE INSTRUCCIÓN Y APOYO TÉCNICO N° 3',
        pillars: [
          {
            num: '01',
            title: 'UN SOLO PUÑO',
            subtitle: 'FUERZA, UNIDAD Y DETERMINACIÓN',
            desc: 'Representa la fuerza, unidad y determinación de los Cazadores para afrontar cualquier desafío. Simboliza que, cuando todos avanzan con un mismo propósito, las dificultades se convierten en oportunidades para demostrar fortaleza, disciplina y espíritu de cuerpo.',
            icon: Zap,
          },
          {
            num: '02',
            title: 'UN SOLO CORAZÓN',
            subtitle: 'HERMANDAD Y LEALTAD EN ARMAS',
            desc: 'Representa la hermandad, lealtad y el sentimiento profundo que une a cada integrante del Agrupamiento. Compartir los mismos ideales, defender los mismos valores y permanecer juntos en los momentos de exigencia, sacrificio y dificultad.',
            icon: Flame,
          },
          {
            num: '03',
            title: 'VOLUNTAD COLECTIVA',
            subtitle: 'TEMPLE INQUEBRANTABLE',
            desc: 'Expresa la convicción de que la verdadera fortaleza reside en la unión indisoluble de sus hombres. Un solo puño para mantenernos firmes y un solo corazón para mantenernos unidos en el cumplimiento de la sagrada misión.',
            icon: Shield,
          },
        ],
        footerSummary:
          '«Somos Cazadores, unidos por el honor, fortalecidos por la lealtad y comprometidos con una misma causa: servir a nuestra institución y a la patria, como un solo puño y un solo corazón.»',
      },
      slide7: {
        badge: 'CENTRO DOCTRINARIO Y CAPACITACIÓN AVANZADA',
        title: 'MÍSTICA Y DOCTRINA DE INSTRUCCIÓN TÉCNICA',
        subtitle: 'EXCELENCIA EN FORMACIÓN Y SOSTENIMIENTO ANTITANQUE',
        banner: '¡UN SOLO PUÑO, UN SOLO CORAZÓN • INVENCIBLES EN EL SUR!',
        pillars: [
          {
            title: 'INSTRUCCIÓN TÉCNICA ESPECIALIZADA',
            desc: 'Cursos de especialización táctica y formación de operadores de misiles guiados de última generación para todas las unidades de la Gran División.',
            icon: GraduationCap,
          },
          {
            title: 'SIMULADORES Y TECNOLOGÍA DIGITAL',
            desc: 'Entrenamiento intensivo en simuladores de tiro computarizados de alta fidelidad, recreando escenarios de combate realistas contra blancos móviles.',
            icon: Cpu,
          },
          {
            title: 'MANTENIMIENTO Y APOYO TÉCNICO',
            desc: 'Diagnóstico, verificación optrónica y sostenimiento preventivo-correctivo continuo de puestos de tiro Spike y lanzadores Kornet.',
            icon: Target,
          },
        ],
        dialogue: [
          { call: '¿QUIÉNES SOMOS?', resp: '¡CAZADORES DE INSTRUCCIÓN!' },
          { call: '¿NUESTRO LEMA?', resp: '¡UN SOLO PUÑO, UN SOLO CORAZÓN!' },
          { call: '¿NUESTRO PATRONO?', resp: '¡TENIENTE WILLIAMS LEYVA CÁRDENAS!' },
          { call: '¿NUESTRA MISIÓN?', resp: '¡DESTRUIR CADA BLINDAJE!' },
          { call: '¡VIVA EL PERÚ!', resp: '¡VIVA!' },
        ],
      },
    },
    en: {
      unitBadge: 'INSTRUCTION AND TECHNICAL SUPPORT COMPANY NO. 3',
      unitSub: '«1ST LIEUTENANT WILLIAMS LEYVA CÁRDENAS»',
      groupBadge: 'ANTITANK GROUP "CAZADORES" NO. 3 • 3RD ARMY DIVISION',
      sedeBadge: 'FUERTE ARICA • LOCUMBA, TACNA',
      motto: '«ONE SINGLE FIST • ONE SINGLE HEART»',
      slide1: {
        badge: 'DOCTRINAL MISSION AND ANTITANK TRAINING',
        title: 'INSTRUCTION AND TECHNICAL SUPPORT COMPANY NO. 3',
        subtitle: 'HISTORICAL OVERVIEW AND INSTITUTIONAL INFORMATION',
        paragraphs: [
          'The Instruction and Technical Support Company No. 3 «1st Lt Williams Leyva Cárdenas» was established by Ministerial Resolution No. 779-2009/DE/EP on August 14, 2009, in Lima, as the specialized doctrinal and training core of the Antitank Group "Cazadores" No. 3 and the 3rd Army Division.',
          'Throughout its history, the unit operated at the Army Headquarters in San Borja, Fuerte Hoyos Rubio in Rímac, Cuartel San Martín in Miraflores, COEDE in Chorrillos, Cuartel Albarracín in Tacna, and currently at Fuerte Arica in Locumba.',
          'The constant evolution of modern warfare doctrine and technology required maximizing antitank firepower to defeat adversary armored formations in the southern operational theater.',
          'With the acquisition of advanced SPIKE-IR, SPIKE LR, and KORNET-E missiles, the company assumed the vital responsibility of training, certifying, and preparing antitank missile operators.',
        ],
      },
      slide2: {
        badge: 'PATRON HERO',
        title: 'FIRST LIEUTENANT OF INFANTRY WILLIAMS LEYVA CÁRDENAS',
        subtitle: 'BIOGRAPHICAL SKETCH OF THE UNIT PATRON (1966 – 1992)',
        paragraphs: [
          'First Lieutenant of Infantry Williams Leyva Cárdenas was born on May 26, 1966, in Chocope – Ascope, La Libertad. He completed his secondary education at the Ramón Castilla School with outstanding academic merit.',
          'Driven by a strong military vocation, he entered the Escuela Militar de Chorrillos on March 14, 1987, graduating with honors as an Infantry Officer in June 1990.',
          'Assigned to counter-subversion operations in Lamas, San Martín, he fought courageously to protect civilian communities and restore national peace.',
          'On August 2, 1992, during a night combat operation leading his patrol, Lieutenant Leyva fell heroically in the line of duty. His supreme sacrifice remains an eternal source of inspiration for all Antitank Hunters.',
        ],
      },
      slide3: {
        badge: 'COMMAND HISTORY • 2009 TO 2015',
        title: 'FORMER COMMANDERS GALLERY',
        subtitle: 'INSTRUCTION AND TECHNICAL SUPPORT COMPANY NO. 3',
        commanders: [
          { rank: 'CAP EP', name: 'L. CACHAY D.', period: 'AUG 2009 – DEC 2011', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_1_l_cachay_d.jpg' },
          { rank: 'CAP CAB', name: 'R. LEVANO B.', period: 'JAN 2012 – JUN 2012', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_2_r_levano_b.jpg' },
          { rank: 'CAP INF', name: 'D. MENDOZA M.', period: 'JUL 2012 – DEC 2012', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_3_d_mendoza_m.jpg' },
          { rank: 'MY CAB', name: 'H. OLAZABAL R.', period: 'JAN 2013 – DEC 2013', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_4_h_olazabal_r.jpg' },
          { rank: 'MY CAB', name: 'L. BUSTAMANTE P.', period: 'JAN 2014 – DEC 2015', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_5_l_bustamante_p.jpg' },
        ],
      },
      slide4: {
        badge: 'COMMAND HISTORY • 2016 TO 2026',
        title: 'FORMER COMMANDERS GALLERY',
        subtitle: 'INSTRUCTION AND TECHNICAL SUPPORT COMPANY NO. 3',
        commanders: [
          { rank: 'MY CAB', name: 'A. MONJA M.', period: 'JAN 2016 – DEC 2017', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_6_a_monja_m.jpg' },
          { rank: 'MY CAB', name: 'R. LOZA F.', period: 'JAN 2018 – DEC 2019', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_7_r_loza_f.jpg' },
          { rank: 'MY CAB', name: 'J. CASTILLO C.', period: 'JAN 2020 – DEC 2021', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_8_j_castillo_c.jpg' },
          { rank: 'MY CAB', name: 'J. CATERIANO J.', period: 'JAN 2022 – DEC 2022', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_9_j_cateriano_j.jpg' },
          { rank: 'MY CAB', name: 'M. MENDOZA L.', period: 'JAN 2023 – DEC 2024', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_10_m_mendoza_l.jpg' },
          { rank: 'MY CAB', name: 'R. SILVA M.', period: 'JAN 2025 – DEC 2026', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_11_r_silva_m.jpg' },
        ],
      },
      slide5: {
        badge: 'HERALDRY AND INSTITUTIONAL SYMBOLISM',
        title: 'OFFICIAL UNIT EMBLEM',
        subtitle: 'MEANING OF EMBLEMATIC ELEMENTS',
        items: [
          {
            title: 'SPIKE LR SYSTEM',
            desc: '4th generation electro-optical antitank missile system with top-attack capability and fiber-optic guidance up to 4,000 meters.',
            icon: Crosshair,
          },
          {
            title: 'KORNET-E LAUNCHER',
            desc: 'High-speed laser beam-riding antitank system designed to defeat heavy reactive armor with tandem warheads.',
            icon: Target,
          },
          {
            title: 'SPIKE & KORNET MISSILES',
            desc: 'Symbolizes lethal firepower, tactical readiness, and decisive armored vehicle destruction.',
            icon: Rocket,
          },
          {
            title: 'SWORD AND THE SUN',
            desc: 'The sword represents command leadership and martial discipline; the radiant Sun reflects Inca heritage and glory.',
            icon: Sun,
          },
          {
            title: 'RED AND WHITE BICOLOR',
            desc: 'Represents the Peruvian National Flag, national sovereignty, and unconditional loyalty to the homeland.',
            icon: Shield,
          },
          {
            title: 'PATRON 1ST LT WILLIAMS LEYVA',
            desc: 'Perpetual honoring of the unit’s patron hero, exemplifying courage and selflessness.',
            icon: Award,
          },
        ],
      },
      slide6: {
        badge: 'DOCTRINE AND MILITARY TRADITION',
        title: '«ONE SINGLE FIST, ONE SINGLE HEART»',
        subtitle: 'OFFICIAL MOTTO OF INSTRUCTION AND TECHNICAL SUPPORT COMPANY NO. 3',
        pillars: [
          {
            num: '01',
            title: 'ONE SINGLE FIST',
            subtitle: 'STRENGTH, UNITY AND DETERMINATION',
            desc: 'Represents strength, collective will, and unwavering determination to overcome any challenge under one single objective.',
            icon: Zap,
          },
          {
            num: '02',
            title: 'ONE SINGLE HEART',
            subtitle: 'BROTHERHOOD AND LOYALTY IN ARMS',
            desc: 'Represents brotherhood and deep mutual loyalty. Sharing identical ideals and standing together through sacrifice.',
            icon: Flame,
          },
          {
            num: '03',
            title: 'COLLECTIVE WILL',
            subtitle: 'UNBREAKABLE TEMPER',
            desc: 'True strength lies in the indissoluble bond of comrades-in-arms: one fist to stand firm, one heart to remain united.',
            icon: Shield,
          },
        ],
        footerSummary:
          '«We are Hunters, united by honor, strengthened by loyalty, and dedicated to one sacred cause: serving our nation as one single fist and one single heart.»',
      },
      slide7: {
        badge: 'DOCTRINAL CENTER & ADVANCED TRAINING',
        title: 'ANTITANK INSTRUCTION MYSTIQUE',
        subtitle: 'EXCELLENCE IN TRAINING AND TECHNICAL SUSTAINMENT',
        banner: '¡ONE SINGLE FIST, ONE SINGLE HEART • UNBEATABLE IN THE SOUTH!',
        pillars: [
          {
            title: 'SPECIALIZED INSTRUCTION',
            desc: 'Tactical courses and advanced certification for antitank missile operators across the Division.',
            icon: GraduationCap,
          },
          {
            title: 'SIMULATORS & DIGITAL TECH',
            desc: 'Realistic simulation training recreating live battlefield engagements against high-speed armored threats.',
            icon: Cpu,
          },
          {
            title: 'MAINTENANCE & TECH SUPPORT',
            desc: 'Continuous optronic calibration and preventive maintenance of Spike and Kornet launch systems.',
            icon: Target,
          },
        ],
        dialogue: [
          { call: 'WHO ARE WE?', resp: 'INSTRUCTION HUNTERS!' },
          { call: 'OUR MOTTO?', resp: 'ONE SINGLE FIST, ONE SINGLE HEART!' },
          { call: 'OUR PATRON?', resp: 'FIRST LIEUTENANT WILLIAMS LEYVA CÁRDENAS!' },
          { call: 'OUR MISSION?', resp: 'DESTROY EVERY ENEMY ARMOR!' },
          { call: 'LONG LIVE PERU!', resp: 'VIVA!' },
        ],
      },
    },
    qu: {
      unitBadge: 'COMPAÑÍA DE INSTRUCCIÓN Y APOYO TÉCNICO N° 3',
      unitSub: '«TENIENTE WILLIAMS LEYVA CÁRDENAS»',
      groupBadge: 'AGRUPAMIENTO ANTITANQUE «CAZADORES» N° 3 • III DE',
      sedeBadge: 'FUERTE ARICA • LOCUMBA, TACNA',
      motto: '«HUK MAKILLA • HUK SUNQULLA»',
      slide1: {
        badge: 'YACHACHIY CHAYMANTA ANTITANQUE LLAMK’AY',
        title: 'COMPAÑÍA DE INSTRUCCIÓN Y APOYO TÉCNICO N° 3',
        subtitle: 'WIÑAY KAWSAY WILLAKUY CHAYMANTA WILLAYKUNA',
        paragraphs: [
          'Compañía de Instrucción y Apoyo Técnico N° 3 «Tte Williams Leyva Cárdenas»qa 14 agosto 2009 p’unchawmi Lima llaqtapi kamasqa karqan Resolución Ministerial N° 779-2009/DE/EP nisqawan, Agrupamiento Antitanque «Cazadores» N° 3 nisqapa yachachiynin kananpaq.',
          'Ñawpaqmantapacha San Borja, Fuerte Hoyos Rubio Rímac, Cuartel San Martín Miraflores, COEDE Chorrillos, Cuartel Albarracín Tacna llaqtakunapi llamk’arqan, kunantaq Fuerte Arica Locumba llaqtapi kachkan.',
          'Mosoq tecnología guerra nisqapi blindados hark’anapaqmi kallpachakurqan, SPIKE-IR, SPIKE LR chaymanta KORNET-E misiles chaskispa.',
          'Kay unidadqa soldadokunata yachachin, capacitación qun, chaymanta sistemas antitanque allin waqaychayta ruwan suyunchik hark’anapaq.',
        ],
      },
      slide2: {
        badge: 'PATRONO Y HÉROE TUTELAR',
        title: 'TENIENTE DE INFANTERÍA WILLIAMS LEYVA CÁRDENAS',
        subtitle: 'PATRONOMANTA WIÑAY KAWSAY WILLAKUY (1966 – 1992)',
        paragraphs: [
          'Teniente Williams Leyva Cárdenasqa 26 mayo 1966 watapi Chocope – Ascope, La Libertad suyupi paqarimurqan. Orlando Leyva Torreswan Francisca Cárdenas Cabrerawanpa churinmi karqan.',
          'Escuela Militar de Chorrillos nisqamanmi 14 marzo 1987 watapi haykurqan, allin soldado kaspa Oficial de Infantería junio 1990 watapi tukurqan.',
          'Lamas, San Martín suyuman kachasqa karqan subversión nisqata chinkachinanpaq, suyunchikpa runankunata hark’aspa.',
          '2 agosto 1992 p’unchawpi, awqaypi héroe hina wañurqan suyunchik rayku. Paypa kawsayninmi llapa Cazadorespa sunqunta k’ancharichin.',
        ],
      },
      slide3: {
        badge: 'HISTORIAL DE COMANDO • 2009 A 2015',
        title: 'ÑAWPAQ UMALLIQKUNAQ WANKIN',
        subtitle: 'COMPAÑÍA DE INSTRUCCIÓN Y APOYO TÉCNICO N° 3',
        commanders: [
          { rank: 'CAP EP', name: 'L. CACHAY D.', period: 'AGO 2009 – DIC 2011', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_1_l_cachay_d.jpg' },
          { rank: 'CAP CAB', name: 'R. LEVANO B.', period: 'ENE 2012 – JUN 2012', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_2_r_levano_b.jpg' },
          { rank: 'CAP INF', name: 'D. MENDOZA M.', period: 'JUL 2012 – DIC 2012', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_3_d_mendoza_m.jpg' },
          { rank: 'MY CAB', name: 'H. OLAZABAL R.', period: 'ENE 2013 – DIC 2013', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_4_h_olazabal_r.jpg' },
          { rank: 'MY CAB', name: 'L. BUSTAMANTE P.', period: 'ENE 2014 – DIC 2015', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_5_l_bustamante_p.jpg' },
        ],
      },
      slide4: {
        badge: 'HISTORIAL DE COMANDO • 2016 A 2026',
        title: 'ÑAWPAQ UMALLIQKUNAQ WANKIN',
        subtitle: 'COMPAÑÍA DE INSTRUCCIÓN Y APOYO TÉCNICO N° 3',
        commanders: [
          { rank: 'MY CAB', name: 'A. MONJA M.', period: 'ENE 2016 – DIC 2017', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_6_a_monja_m.jpg' },
          { rank: 'MY CAB', name: 'R. LOZA F.', period: 'ENE 2018 – DIC 2019', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_7_r_loza_f.jpg' },
          { rank: 'MY CAB', name: 'J. CASTILLO C.', period: 'ENE 2020 – DIC 2021', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_8_j_castillo_c.jpg' },
          { rank: 'MY CAB', name: 'J. CATERIANO J.', period: 'ENE 2022 – DIC 2022', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_9_j_cateriano_j.jpg' },
          { rank: 'MY CAB', name: 'M. MENDOZA L.', period: 'ENE 2023 – DIC 2024', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_10_m_mendoza_l.jpg' },
          { rank: 'MY CAB', name: 'R. SILVA M.', period: 'ENE 2025 – DIC 2026', img: '/assets/divisiones/cia_inst_ap_tec_3/cmdte_11_r_silva_m.jpg' },
        ],
      },
      slide5: {
        badge: 'WIPHALA UNANCHAKUNA',
        title: 'ESCUDO OFICIAL DE LA UNIDAD',
        subtitle: 'SIGNIFICADO DE LOS ELEMENTOS EMBLEMÁTICOS DEL EMBLEMA',
        items: [
          {
            title: 'SISTEMA SPIKE LR',
            desc: 'Spike LR misil antitanque óptico, karumanta blindadokuna chinkachinanpaq.',
            icon: Crosshair,
          },
          {
            title: 'LANZADOR KORNET-E',
            desc: 'Kornet láserwan pusasqa misil, sinchi blindajekunata tuqyachinanpaq.',
            icon: Target,
          },
          {
            title: 'MISILES SPIKE Y KORNET',
            desc: 'Poder de fuego y capacidad antiblindaje sobre cualquier amenaza.',
            icon: Rocket,
          },
          {
            title: 'LA ESPADA Y EL SOL',
            desc: 'Espadaqa Kamachiyta rikuchin, Intitaq Inka ñawpa kawsayta.',
            icon: Sun,
          },
          {
            title: 'LA FRANJA BICOLOR ROJA Y BLANCA',
            desc: 'Piruw suyupa wiphala unanchan, llapa sunquwan suyunchik hark’ay.',
            icon: Shield,
          },
          {
            title: 'PATRONO TTE WILLIAMS LEYVA',
            desc: 'Héroe Williams Leyva Cárdenaspa yuyaynin wiñaypaq.',
            icon: Award,
          },
        ],
      },
      slide6: {
        badge: 'DOCTRINA Y MÍSTICA MILITAR',
        title: '«HUK MAKILLA, HUK SUNQULLA»',
        subtitle: 'LEMA OFICIAL DE LA COMPAÑÍA DE INSTRUCCIÓN Y APOYO TÉCNICO N° 3',
        pillars: [
          {
            num: '01',
            title: 'HUK MAKILLA',
            subtitle: 'KALLPA CHAYMANTA HUÑUNAKUY',
            desc: 'Cazadorespa kallpan, llapa sasachakuykunata atipanankupaq hukllachasqa.',
            icon: Zap,
          },
          {
            num: '02',
            title: 'HUK SUNQULLA',
            subtitle: 'WAWQIKAY CHAYMANTA LEALTAD',
            desc: 'Llapa soldadokunap sunqun hukllachasqa kasqan, wañuypi kawsaypipas.',
            icon: Flame,
          },
          {
            num: '03',
            title: 'HUK YUYAYLLA',
            subtitle: 'SINCHI SUNQU',
            desc: 'Huk makilla qaqata sayanapaq, huk sunqulla kuska kanapaq Piruw suyunchik rayku.',
            icon: Shield,
          },
        ],
        footerSummary:
          '«Cazadores kanchik, lealtadwan kallpachasqa, huk makilla huk sunqulla suyunchikta sirvinapaq.»',
      },
      slide7: {
        badge: 'CENTRO DOCTRINARIO Y CAPACITACIÓN AVANZADA',
        title: 'MÍSTICA Y DOCTRINA DE INSTRUCCIÓN TÉCNICA',
        subtitle: 'EXCELENCIA EN FORMACIÓN Y SOSTENIMIENTO ANTITANQUE',
        banner: '¡HUK MAKILLA, HUK SUNQULLA • INVENCIBLES EN EL SUR!',
        pillars: [
          {
            title: 'YACHACHIY TÉCNICA',
            desc: 'Misil tiradorkunata allinta yachachiy llapa brigadakunapaq.',
            icon: GraduationCap,
          },
          {
            title: 'SIMULADORES DIGITALES',
            desc: 'Computadora simuladorespi yachay, awqaypi hina tupanankupaq.',
            icon: Cpu,
          },
          {
            title: 'ALLICHAY CHAYMANTA MANTENIMIENTO',
            desc: 'Spike chaymanta Kornet lanzadores allin llamk’ananpaq qhawariy.',
            icon: Target,
          },
        ],
        dialogue: [
          { call: '¿PITAQ KANCHIK?', resp: '¡CAZADORES DE INSTRUCCIÓN!' },
          { call: '¿LEMANCHIK?', resp: '¡HUK MAKILLA, HUK SUNQULLA!' },
          { call: '¿PATRONONCHIK?', resp: '¡TENIENTE WILLIAMS LEYVA CÁRDENAS!' },
          { call: '¿MISIUNCHIK?', resp: '¡LLAPA BLINDAJETA TUQYACHIY!' },
          { call: '¡KALLPAYUQ PIRUW!', resp: '¡KALLPAYUQ!' },
        ],
      },
    },
  };

  const l = content[language] || content.es;
  const officialShieldSrc = unitEscudo || '/assets/divisiones/cia_inst_ap_tec_3/escudo_cia_inst_ap_tec_clean.png';
  const patronoSrc = '/assets/divisiones/cia_inst_ap_tec_3/patrono_tte_williams_leyva.jpg';

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative w-full h-full min-h-[580px] bg-[#020B06] text-slate-100 flex flex-col justify-between overflow-hidden select-none border border-emerald-500/30 rounded-3xl shadow-2xl p-4 md:p-8"
    >
      {/* Botón flotante Cerrar (Top Right) */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-30 w-10 h-10 rounded-full bg-slate-900/80 border border-emerald-500/40 hover:border-emerald-300 hover:bg-emerald-950/80 text-emerald-400 hover:text-white flex items-center justify-center transition-all shadow-lg active:scale-95 touch-active"
          title="Cerrar lámina"
          aria-label="Cerrar lámina"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Indicador de Lámina Activa (Top Left) */}
      <div className="absolute top-4 left-4 z-30 flex items-center gap-2">
        <div className="px-3 py-1 rounded-full bg-slate-950/90 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-black tracking-wider shadow-lg flex items-center gap-1.5">
          <span className="text-white">{currentIndex + 1}</span>
          <span className="text-emerald-500/60">/</span>
          <span className="text-emerald-400/80">{totalSlides}</span>
        </div>
      </div>

      {/* Flechas de Navegación Flotantes (Izquierda / Derecha) */}
      <button
        onClick={goToPrev}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-slate-950/80 border border-emerald-500/40 hover:border-emerald-300 hover:bg-emerald-950/90 text-emerald-400 hover:text-white flex items-center justify-center transition-all shadow-xl hover:scale-110 active:scale-95 touch-active"
        title="Lámina anterior"
        aria-label="Anterior"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <button
        onClick={goToNext}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-slate-950/80 border border-emerald-500/40 hover:border-emerald-300 hover:bg-emerald-950/90 text-emerald-400 hover:text-white flex items-center justify-center transition-all shadow-xl hover:scale-110 active:scale-95 touch-active"
        title="Lámina siguiente"
        aria-label="Siguiente"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* CONTENIDO PRINCIPAL DE LA DIAPOSITIVA */}
      <div className="flex-1 w-full max-w-6xl mx-auto flex items-center justify-center px-6 md:px-12 py-2">
        {/* ========================================================================= */}
        {/* SLIDE 1: RESEÑA HISTÓRICA E INFORMACIÓN INSTITUCIONAL                      */}
        {/* ========================================================================= */}
        {currentIndex === 0 && (
          <div className="w-full flex flex-col lg:flex-row items-center justify-between gap-6 md:gap-10 animate-fade-in">
            {/* Columna Izquierda: Escudo oficial con halo táctico */}
            <div className="w-full lg:w-5/12 flex flex-col items-center justify-center">
              <div className="relative group">
                <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-3xl scale-95 pointer-events-none" />
                <div className="w-48 h-48 md:w-64 md:h-64 rounded-full bg-gradient-to-b from-green-950 via-slate-900 to-green-950 p-2 border-2 border-emerald-400/60 shadow-[0_0_40px_rgba(16,185,129,0.35)] flex items-center justify-center relative z-10 transition-transform duration-500 group-hover:scale-105">
                  <img
                    src={officialShieldSrc}
                    alt={l.unitBadge}
                    className="w-full h-full object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/assets/divisiones/slide_436_img_1.png';
                    }}
                  />
                </div>
              </div>

              {/* Badges de Lema y Sede */}
              <div className="mt-5 text-center space-y-1.5 relative z-10">
                <div className="inline-block px-4 py-1 rounded-full bg-emerald-950/80 border border-emerald-400/50 text-emerald-300 text-[11px] md:text-xs font-black tracking-widest uppercase shadow-md">
                  {l.motto}
                </div>
                <div className="text-[10px] md:text-xs font-bold text-slate-300 tracking-wide uppercase">
                  {l.sedeBadge}
                </div>
                <div className="text-[9px] md:text-[10px] text-emerald-400 font-semibold tracking-wider uppercase opacity-80">
                  {l.groupBadge}
                </div>
              </div>
            </div>

            {/* Columna Derecha: Reseña Histórica Consolidada */}
            <div className="w-full lg:w-7/12 flex flex-col justify-center text-left">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px] md:text-xs font-black tracking-widest uppercase mb-2">
                <FileText className="w-3.5 h-3.5 text-emerald-400" />
                <span>{l.slide1.badge}</span>
              </div>

              <h2 className="text-xl md:text-3xl font-black text-white tracking-wide leading-tight uppercase mb-1">
                {l.slide1.title}
              </h2>

              <p className="text-xs md:text-sm font-black text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <span>{l.unitSub}</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-300 text-xs font-medium">{l.slide1.subtitle}</span>
              </p>

              <div className="space-y-3 max-h-[380px] overflow-y-auto kiosk-scroll pr-3">
                {l.slide1.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-slate-100 text-xs md:text-sm leading-relaxed text-justify font-normal">
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SLIDE 2: RESEÑA BIOGRÁFICA DEL PATRONO (TTE WILLIAMS LEYVA CÁRDENAS)       */}
        {/* ========================================================================= */}
        {currentIndex === 1 && (
          <div className="w-full flex flex-col lg:flex-row items-center justify-between gap-6 md:gap-10 animate-fade-in">
            {/* Columna Izquierda: Retrato oficial del Patrono con marco conmemorativo */}
            <div className="w-full lg:w-5/12 flex flex-col items-center justify-center">
              <div className="relative group">
                <div className="absolute inset-0 bg-amber-500/20 rounded-2xl blur-2xl scale-95 pointer-events-none" />
                <div className="w-48 h-56 md:w-60 md:h-72 rounded-2xl bg-gradient-to-b from-amber-950/80 via-slate-900 to-green-950 p-2.5 border-2 border-amber-400/70 shadow-[0_0_35px_rgba(245,158,11,0.3)] flex items-center justify-center relative z-10 transition-transform duration-500 group-hover:scale-105">
                  <img
                    src={patronoSrc}
                    alt={l.slide2.title}
                    className="w-full h-full object-cover rounded-xl border border-amber-300/40 shadow-inner"
                  />
                </div>
              </div>

              {/* Badges de Homenaje al Patrono */}
              <div className="mt-4 text-center space-y-1 relative z-10">
                <div className="inline-block px-3.5 py-1 rounded-full bg-amber-950/80 border border-amber-400/50 text-amber-300 text-[10.5px] md:text-xs font-black tracking-widest uppercase shadow-md">
                  {l.slide2.badge}
                </div>
                <div className="text-[11px] md:text-xs font-black text-white tracking-wide uppercase">
                  TTE INF WILLIAMS LEYVA CÁRDENAS
                </div>
                <div className="text-[9.5px] md:text-[10px] text-amber-400/90 font-bold tracking-wider uppercase">
                  HÉROE DEL EJÉRCITO DEL PERÚ • 1966 – 1992
                </div>
              </div>
            </div>

            {/* Columna Derecha: Biografía del Patrono */}
            <div className="w-full lg:w-7/12 flex flex-col justify-center text-left">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-300 text-[10px] md:text-xs font-black tracking-widest uppercase mb-2">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>{l.slide2.badge}</span>
              </div>

              <h2 className="text-lg md:text-2xl font-black text-white tracking-wide leading-tight uppercase mb-1">
                {l.slide2.title}
              </h2>

              <p className="text-xs md:text-sm font-black text-amber-400 uppercase tracking-widest mb-4">
                {l.slide2.subtitle}
              </p>

              <div className="space-y-3 max-h-[380px] overflow-y-auto kiosk-scroll pr-3">
                {l.slide2.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-slate-100 text-xs md:text-sm leading-relaxed text-justify font-normal">
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SLIDE 3: GALERÍA DE EX COMANDANTES (2009 – 2015)                          */}
        {/* ========================================================================= */}
        {currentIndex === 2 && (
          <div className="w-full flex flex-col items-center justify-center text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px] md:text-xs font-black tracking-widest uppercase mb-2">
              <Award className="w-3.5 h-3.5 text-emerald-400" />
              <span>{l.slide3.badge}</span>
            </div>

            <h2 className="text-2xl md:text-3xl font-black text-white tracking-wide uppercase mb-1">
              {l.slide3.title}
            </h2>

            <p className="text-[11px] md:text-xs font-black text-emerald-400 uppercase tracking-widest mb-6">
              {l.slide3.subtitle}
            </p>

            {/* Grid de 5 Comandantes */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 w-full max-w-5xl">
              {l.slide3.commanders.map((cmd, idx) => (
                <div
                  key={idx}
                  className="bg-gradient-to-b from-slate-900 via-green-950/40 to-slate-950 p-2 md:p-3 rounded-2xl border border-emerald-500/30 hover:border-emerald-400 shadow-xl flex flex-col items-center transition-all hover:scale-105"
                >
                  <div className="w-24 h-32 md:w-28 md:h-36 rounded-xl overflow-hidden bg-slate-950 border border-emerald-400/40 mb-2 relative shadow-inner">
                    <img
                      src={cmd.img}
                      alt={cmd.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-emerald-900/90 text-[8px] font-black text-emerald-200 border border-emerald-400/50">
                      {cmd.rank}
                    </div>
                  </div>
                  <h4 className="text-[11px] md:text-xs font-black text-white leading-tight uppercase mt-1">
                    {cmd.name}
                  </h4>
                  <span className="text-[9px] md:text-[10px] font-bold text-emerald-300 mt-0.5 tracking-wider">
                    {cmd.period}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SLIDE 4: GALERÍA DE EX COMANDANTES (2016 – 2026)                          */}
        {/* ========================================================================= */}
        {currentIndex === 3 && (
          <div className="w-full flex flex-col items-center justify-center text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px] md:text-xs font-black tracking-widest uppercase mb-2">
              <Award className="w-3.5 h-3.5 text-emerald-400" />
              <span>{l.slide4.badge}</span>
            </div>

            <h2 className="text-2xl md:text-3xl font-black text-white tracking-wide uppercase mb-1">
              {l.slide4.title}
            </h2>

            <p className="text-[11px] md:text-xs font-black text-emerald-400 uppercase tracking-widest mb-6">
              {l.slide4.subtitle}
            </p>

            {/* Grid de 6 Comandantes */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-2.5 md:gap-3 w-full max-w-6xl">
              {l.slide4.commanders.map((cmd, idx) => (
                <div
                  key={idx}
                  className="bg-gradient-to-b from-slate-900 via-green-950/40 to-slate-950 p-2 md:p-2.5 rounded-2xl border border-emerald-500/30 hover:border-emerald-400 shadow-xl flex flex-col items-center transition-all hover:scale-105"
                >
                  <div className="w-22 h-28 md:w-26 md:h-34 rounded-xl overflow-hidden bg-slate-950 border border-emerald-400/40 mb-2 relative shadow-inner">
                    <img
                      src={cmd.img}
                      alt={cmd.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-emerald-900/90 text-[8px] font-black text-emerald-200 border border-emerald-400/50">
                      {cmd.rank}
                    </div>
                  </div>
                  <h4 className="text-[10.5px] md:text-[11.5px] font-black text-white leading-tight uppercase mt-1">
                    {cmd.name}
                  </h4>
                  <span className="text-[8.5px] md:text-[9.5px] font-bold text-emerald-300 mt-0.5 tracking-wider">
                    {cmd.period}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SLIDE 5: HERÁLDICA Y SIMBOLOGÍA DEL ESCUDO                                 */}
        {/* ========================================================================= */}
        {currentIndex === 4 && (
          <div className="w-full flex flex-col lg:flex-row items-center justify-between gap-6 md:gap-10 animate-fade-in">
            {/* Columna Izquierda: Escudo oficial con halo táctico */}
            <div className="w-full lg:w-4/12 flex flex-col items-center justify-center">
              <div className="relative group">
                <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-3xl scale-95 pointer-events-none" />
                <div className="w-48 h-48 md:w-60 md:h-60 rounded-full bg-gradient-to-b from-green-950 via-slate-900 to-green-950 p-2 border-2 border-emerald-400/60 shadow-[0_0_40px_rgba(16,185,129,0.35)] flex items-center justify-center relative z-10 transition-transform duration-500 group-hover:scale-105">
                  <img
                    src={officialShieldSrc}
                    alt={l.slide5.title}
                    className="w-full h-full object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/assets/divisiones/slide_436_img_1.png';
                    }}
                  />
                </div>
              </div>

              <div className="mt-4 text-center">
                <span className="text-xs font-black text-emerald-300 uppercase tracking-widest block">
                  EMBLEMA OFICIAL
                </span>
                <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
                  Doctrina y Capacitación Antitanque
                </span>
              </div>
            </div>

            {/* Columna Derecha: 6 Tarjetas con significado de los elementos */}
            <div className="w-full lg:w-8/12 flex flex-col justify-center text-left">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px] md:text-xs font-black tracking-widest uppercase mb-1">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                <span>{l.slide5.badge}</span>
              </div>

              <h2 className="text-xl md:text-2xl font-black text-white tracking-wide uppercase mb-0.5">
                {l.slide5.title}
              </h2>

              <p className="text-[11px] md:text-xs font-black text-emerald-400 uppercase tracking-widest mb-4">
                {l.slide5.subtitle}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto kiosk-scroll pr-2">
                {l.slide5.items.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      className="bg-slate-900/80 p-3 rounded-xl border border-emerald-500/30 hover:border-emerald-400 transition-all flex items-start gap-3 shadow-md"
                    >
                      <div className="w-8 h-8 rounded-lg bg-emerald-950/80 border border-emerald-400/50 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Icon className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-black text-emerald-300 uppercase leading-snug">
                          {item.title}
                        </h4>
                        <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed font-normal">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SLIDE 6: LEMA OFICIAL «UN SOLO PUÑO, UN SOLO CORAZÓN»                       */}
        {/* ========================================================================= */}
        {currentIndex === 5 && (
          <div className="w-full flex flex-col items-center justify-center text-center animate-fade-in max-w-5xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px] md:text-xs font-black tracking-widest uppercase mb-2">
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>{l.slide6.badge}</span>
            </div>

            <h2 className="text-2xl md:text-4xl font-black text-white tracking-wide uppercase mb-1">
              {l.slide6.title}
            </h2>

            <p className="text-[11px] md:text-xs font-black text-emerald-400 uppercase tracking-widest mb-6">
              {l.slide6.subtitle}
            </p>

            {/* 3 Pilares Doctrinales */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full mb-5">
              {l.slide6.pillars.map((pil, idx) => {
                const Icon = pil.icon;
                return (
                  <div
                    key={idx}
                    className="bg-gradient-to-b from-slate-900/90 to-green-950/60 p-4 rounded-2xl border border-emerald-500/40 shadow-xl flex flex-col items-center text-center relative overflow-hidden"
                  >
                    <div className="w-10 h-10 rounded-full bg-emerald-950 border border-emerald-400/60 flex items-center justify-center mb-3 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                      <Icon className="w-5 h-5 text-emerald-300" />
                    </div>
                    <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-500/30 mb-1.5">
                      PILAR {pil.num}
                    </span>
                    <h3 className="text-base font-black text-white uppercase tracking-wide">
                      {pil.title}
                    </h3>
                    <h5 className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-2">
                      {pil.subtitle}
                    </h5>
                    <p className="text-xs text-slate-200 leading-relaxed font-normal text-justify">
                      {pil.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Contenedor inferior con resumen doctrinario */}
            <div className="w-full bg-emerald-950/50 border border-emerald-500/30 rounded-xl p-3 shadow-lg">
              <p className="text-xs md:text-sm font-semibold text-emerald-200 italic leading-relaxed">
                {l.slide6.footerSummary}
              </p>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SLIDE 7: MÍSTICA Y DOCTRINA DE INSTRUCCIÓN TÉCNICA ANTITANQUE              */}
        {/* ========================================================================= */}
        {currentIndex === 6 && (
          <div className="w-full flex flex-col lg:flex-row items-center justify-between gap-6 md:gap-10 animate-fade-in">
            {/* Columna Izquierda: Escudo oficial con halo táctico */}
            <div className="w-full lg:w-4/12 flex flex-col items-center justify-center">
              <div className="relative group">
                <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-3xl scale-95 pointer-events-none" />
                <div className="w-48 h-48 md:w-56 md:h-56 rounded-full bg-gradient-to-b from-green-950 via-slate-900 to-green-950 p-2 border-2 border-emerald-400/60 shadow-[0_0_40px_rgba(16,185,129,0.35)] flex items-center justify-center relative z-10 transition-transform duration-500 group-hover:scale-105">
                  <img
                    src={officialShieldSrc}
                    alt={l.slide7.title}
                    className="w-full h-full object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/assets/divisiones/slide_436_img_1.png';
                    }}
                  />
                </div>
              </div>

              <div className="mt-4 text-center space-y-1">
                <div className="inline-block px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-400/50 text-emerald-300 text-[10.5px] font-black tracking-widest uppercase shadow-md">
                  {l.motto}
                </div>
                <div className="text-[10px] text-slate-300 font-bold uppercase">
                  {l.sedeBadge}
                </div>
              </div>
            </div>

            {/* Columna Derecha: Mística y Diálogo Ceremonial */}
            <div className="w-full lg:w-8/12 flex flex-col justify-center text-left">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px] md:text-xs font-black tracking-widest uppercase mb-1">
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>{l.slide7.badge}</span>
              </div>

              <h2 className="text-xl md:text-2xl font-black text-white tracking-wide uppercase mb-0.5">
                {l.slide7.title}
              </h2>

              <p className="text-[11px] md:text-xs font-black text-emerald-400 uppercase tracking-widest mb-3">
                {l.slide7.subtitle}
              </p>

              {/* Banner Central */}
              <div className="w-full bg-gradient-to-r from-emerald-950/80 via-green-900/60 to-emerald-950/80 border border-emerald-400/50 rounded-xl p-2.5 mb-3 text-center shadow-lg">
                <span className="text-xs md:text-sm font-black text-emerald-200 tracking-wider uppercase">
                  {l.slide7.banner}
                </span>
              </div>

              {/* Diálogo de Grito de Guerra y Mística de Instrucción */}
              <div className="space-y-1.5 max-h-[300px] overflow-y-auto kiosk-scroll pr-2">
                {l.slide7.dialogue.map((d, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-900/80 border border-emerald-500/25 hover:border-emerald-400 transition-colors"
                  >
                    <span className="text-xs md:text-sm font-bold text-slate-300 tracking-wide uppercase">
                      {d.call}
                    </span>
                    <span className="text-xs md:text-sm font-black text-emerald-300 uppercase tracking-widest bg-emerald-950/80 px-3 py-0.5 rounded border border-emerald-500/40 shadow-inner">
                      {d.resp}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Indicadores de Puntos Inferiores */}
      <div className="flex items-center justify-center gap-2 pt-2 relative z-30">
        {Array.from({ length: totalSlides }).map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`transition-all duration-300 rounded-full ${
              idx === currentIndex
                ? 'w-7 h-2 bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]'
                : 'w-2 h-2 bg-slate-700 hover:bg-emerald-600/70'
            }`}
            title={`Ir a lámina ${idx + 1}`}
            aria-label={`Lámina ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

