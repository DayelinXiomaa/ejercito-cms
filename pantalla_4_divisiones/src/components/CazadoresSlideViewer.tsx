import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Shield,
  FileText,
  Award,
  Crosshair,
  Target,
  Flame,
  Zap,
  Rocket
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

export const CazadoresSlideViewer: React.FC<UnitSlideViewerProps> = ({
  unitEscudo,
  onClose,
}) => {
  const { language } = useI18n();
  const [currentIndex, setCurrentIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // 6 diapositivas:
  // Slide 1: Reseña consolidada (escudo izquierda + reseña simple) [PDF 1, 2 y 3]
  // Slide 2: Ex Comandantes 2009 – 2017 [PDF 4]
  // Slide 3: Ex Comandantes 2018 – 2027 [PDF 5]
  // Slide 4: Heráldica y Simbología del Escudo [PDF 6]
  // Slide 5: Lema «Honor, Sacrificio y Audacia» (UX Profesional) [PDF 7]
  // Slide 6: Grito de Guerra «¡Destrucción o Muerte!» (UX Profesional) [PDF 8]
  const total = 6;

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
      } else if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToNext, goToPrev, total, onClose]);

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

  // Contenido localizado para Agrupamiento Antitanque «Cazadores» N° 3
  const cazadoresContent = {
    es: {
      slide1: {
        title: "AGRUPAMIENTO ANTITANQUE «CAZADORES» N° 3",
        subtitle: "RESEÑA HISTÓRICA E INFORMACIÓN INSTITUCIONAL",
        paragraphs: [
          "El Agrupamiento Antitanque «Cazadores» N° 3 fue creado mediante la Resolución Ministerial N.º 779-2009/DE/EP, del 14 de agosto de 2009, con la finalidad de fortalecer y centralizar la capacidad antitanque del Ejército del Perú. Su organización inicial estuvo conformada por una Compañía de Comando y Servicios, seis compañías antitanque y una Compañía de Instrucción y Apoyo Técnico.",
          "Desde sus primeros años, la unidad impulsó la capacitación y especialización de oficiales, técnicos y suboficiales, incluyendo instrucción en el extranjero y la posterior formación de operadores en el Perú. Tras ocupar instalaciones en Lima, el 26 de diciembre de 2011 se trasladó al Fuerte Arica, en Locumba, donde continuó consolidando su organización y preparación.",
          "Posteriormente, mediante la Resolución Ministerial N.º 1060-2015-DE/EP, del 12 de noviembre de 2015, se dispuso la creación orgánica de cuatro compañías adicionales, ampliando la estructura de la Gran Unidad. En los años siguientes continuó su proceso de modernización, integración tecnológica y formación especializada.",
          "Asimismo, el Agrupamiento ha participado en acciones de apoyo a la población y al Estado, destacando su intervención durante la emergencia sanitaria de 2020 y en misiones de apoyo al orden interno entre 2022 y 2023. A lo largo de su historia ha consolidado una identidad basada en la disciplina, especialización, preparación y vocación de servicio a la Nación."
        ]
      },
      slide2: {
        badge: "HISTORIAL DE COMANDO • 2009 A 2017",
        title: "GALERÍA DE EX COMANDANTES GENERALES",
        subtitle: "AGRUPAMIENTO ANTITANQUE «CAZADORES» N° 3",
        commanders: [
          { grado: "CRL CAB", nombre: "G. ORTIZ H.", periodo: "AGO 2009 – DIC 2010", foto: "/assets/divisiones/cazadores_assets/cmdte_ortiz.jpeg" },
          { grado: "CRL CAB", nombre: "A. TORRICO L.", periodo: "ENE 2011 – JUN 2012", foto: "/assets/divisiones/cazadores_assets/cmdte_torrico.jpeg" },
          { grado: "CRL CAB", nombre: "J. LEON R.", periodo: "JUL 2012 – DIC 2013", foto: "/assets/divisiones/cazadores_assets/cmdte_leon.jpeg" },
          { grado: "CRL CAB", nombre: "C. RABANAL C.", periodo: "ENE 2014 – DIC 2015", foto: "/assets/divisiones/cazadores_assets/cmdte_rabanal.jpeg" },
          { grado: "CRL INF", nombre: "J. WHITTEMBURY I.", periodo: "ENE 2016 – DIC 2017", foto: "/assets/divisiones/cazadores_assets/cmdte_whittembury.jpeg" }
        ]
      },
      slide3: {
        badge: "HISTORIAL DE COMANDO • 2018 A 2027",
        title: "GALERÍA DE EX COMANDANTES GENERALES",
        subtitle: "AGRUPAMIENTO ANTITANQUE «CAZADORES» N° 3",
        commanders: [
          { grado: "CRL INF", nombre: "J. CACHO R.", periodo: "ENE 2018 – NOV 2019", foto: "/assets/divisiones/cazadores_assets/cmdte_cacho.jpeg" },
          { grado: "CRL CAB", nombre: "P. CROSE P.", periodo: "DIC 2019 – DIC 2021", foto: "/assets/divisiones/cazadores_assets/cmdte_crose.jpeg" },
          { grado: "CRL INF", nombre: "J. FLORES G.", periodo: "ENE 2022 – DIC 2023", foto: "/assets/divisiones/cazadores_assets/cmdte_flores.jpeg" },
          { grado: "CRL CAB", nombre: "V. RAMIREZ C.", periodo: "ENE 2024 – DIC 2025", foto: "/assets/divisiones/cazadores_assets/cmdte_ramirez.jpeg" },
          { grado: "CRL INF", nombre: "H. SANTA CRUZ M.", periodo: "ENE 2026 – DIC 2027", foto: "/assets/divisiones/cazadores_assets/cmdte_santacruz.jpeg" }
        ]
      },
      slide4: {
        badge: "HERÁLDICA Y SIMBOLOGÍA INSTITUCIONAL",
        title: "ESCUDO AGRUPAMIENTO ANTITANQUE «CAZADORES» N° 3",
        subtitle: "SIGNIFICADO DE LOS ELEMENTOS EMBLEMÁTICOS DEL EMBLEMA OFICIAL",
        items: [
          {
            title: "LEMA DEL AGRUPAMIENTO ANTITANQUE",
            tag: "«HONOR, SACRIFICIO Y AUDACIA»",
            desc: "Tríada de virtudes supremas que guían la conducta, disciplina y entrega incondicional del combatiente antitanque a la Patria.",
            icon: <Award className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "MISIL ANTITANQUE",
            tag: "PODER DISUASIVO Y DESTRUCCIÓN",
            desc: "Fuerza destructora, rápida, precisa y altamente eficaz de los sistemas de armas antitanques para neutralizar blancos blindados.",
            icon: <Rocket className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "EL TANQUE",
            tag: "OBJETIVO TÁCTICO PRINCIPAL",
            desc: "Objetivo principal de combate de las compañías antitanques para frenar y neutralizar el poder blindado adversario.",
            icon: <Target className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "MIRA DEL TIRADOR",
            tag: "PRECISIÓN Y DESTREZA TÉCNICA",
            desc: "Eficacia del apuntador, dominio táctico, temple y la destreza profesional del operador para abatir el blanco al primer impacto.",
            icon: <Crosshair className="w-5 h-5 text-emerald-400" />
          }
        ]
      },
      slide5: {
        badge: "DOCTRINA Y MÍSTICA MILITAR",
        title: "«HONOR, SACRIFICIO Y AUDACIA»",
        subtitle: "LEMA OFICIAL DEL AGRUPAMIENTO ANTITANQUE «CAZADORES» N° 3",
        pillars: [
          {
            num: "01",
            title: "HONOR",
            tag: "RECTITUD Y LEALTAD",
            desc: "Representa la rectitud, lealtad y conducta ejemplar del Cazador. Es cumplir el deber con integridad, respetando los valores militares y manteniendo siempre en alto el prestigio de la Institución y de la Patria.",
            icon: <Shield className="w-5 h-5 text-emerald-300" />
          },
          {
            num: "02",
            title: "SACRIFICIO",
            tag: "ENTREGA Y VOLUNTAD",
            desc: "Expresa la entrega, esfuerzo y voluntad de anteponer el cumplimiento de la misión a las dificultades personales. Es perseverar ante la exigencia, el cansancio y la adversidad, con espíritu de servicio y compromiso permanente.",
            icon: <Flame className="w-5 h-5 text-emerald-300" />
          },
          {
            num: "03",
            title: "AUDACIA",
            tag: "VALOR Y PRECISIÓN",
            desc: "Simboliza el valor, la iniciativa y la decisión para actuar con firmeza frente a situaciones complejas. Es pensar y actuar con oportunidad, determinación y precisión, características esenciales del combatiente antitanque.",
            icon: <Zap className="w-5 h-5 text-emerald-300" />
          }
        ],
        summaryTitle: "SENTIDO Y ESPÍRITU DOCTRINARIO",
        summaryDesc: "«HONOR, SACRIFICIO Y AUDACIA» representa el espíritu del Agrupamiento Antitanque «Cazadores» N.° 3: firmeza para defender la Patria, entrega para cumplir la misión y valor para vencer cualquier desafío."
      },
      slide6: {
        badge: "TRADICIÓN Y MÍSTICA DE COMBATE",
        title: "GRITO DE GUERRA",
        subtitle: "AGRUPAMIENTO ANTITANQUE «CAZADORES» N° 3",
        clamorBadge: "¡DESTRUCCIÓN O MUERTE!",
        lines: [
          { q: "¿QUIÉNES SOMOS?", a: "¡CAZADORES!" },
          { q: "¿DE DÓNDE VENIMOS?", a: "¡DEL INFIERNO!" },
          { q: "¿QUÉ QUEREMOS?", a: "¡LA VICTORIA!" },
          { q: "¡VIVA EL PERÚ!", a: "¡VIVA!" }
        ]
      }
    },
    en: {
      slide1: {
        title: "ANTITANK GROUP «CAZADORES» No. 3",
        subtitle: "HISTORICAL OVERVIEW & INSTITUTIONAL INFORMATION",
        paragraphs: [
          "The Antitank Group «Cazadores» No. 3 was created through Ministerial Resolution No. 779-2009/DE/EP on August 14, 2009, with the aim of strengthening and centralizing the antitank capability of the Army of Peru. Its initial organization comprised a Headquarters and Services Company, six antitank companies, and an Instruction and Technical Support Company.",
          "From its earliest years, the unit fostered the training and specialization of its personnel both domestically and abroad. After garrisoning in Lima, on December 26, 2011, it relocated to Fuerte Arica in Locumba (Tacna), consolidating its operational readiness.",
          "Subsequently, through Ministerial Resolution No. 1060-2015-DE/EP of November 12, 2015, four additional companies were created, expanding its structure as part of its ongoing modernization and technological integration.",
          "Furthermore, the unit has actively supported the population during the 2020 sanitary emergency and fulfilled internal order missions between 2022 and 2023, forging an identity based on discipline, specialization, readiness, and steadfast devotion to the Nation."
        ]
      },
      slide2: {
        badge: "COMMAND HISTORY • 2009 TO 2017",
        title: "GALLERY OF FORMER COMMANDING GENERALS",
        subtitle: "ANTITANK GROUP «CAZADORES» No. 3",
        commanders: [
          { grado: "COL CAV", nombre: "G. ORTIZ H.", periodo: "AUG 2009 – DEC 2010", foto: "/assets/divisiones/cazadores_assets/cmdte_ortiz.jpeg" },
          { grado: "COL CAV", nombre: "A. TORRICO L.", periodo: "JAN 2011 – JUN 2012", foto: "/assets/divisiones/cazadores_assets/cmdte_torrico.jpeg" },
          { grado: "COL CAV", nombre: "J. LEON R.", periodo: "JUL 2012 – DEC 2013", foto: "/assets/divisiones/cazadores_assets/cmdte_leon.jpeg" },
          { grado: "COL CAV", nombre: "C. RABANAL C.", periodo: "JAN 2014 – DEC 2015", foto: "/assets/divisiones/cazadores_assets/cmdte_rabanal.jpeg" },
          { grado: "COL INF", nombre: "J. WHITTEMBURY I.", periodo: "JAN 2016 – DEC 2017", foto: "/assets/divisiones/cazadores_assets/cmdte_whittembury.jpeg" }
        ]
      },
      slide3: {
        badge: "COMMAND HISTORY • 2018 TO 2027",
        title: "GALLERY OF FORMER COMMANDING GENERALS",
        subtitle: "ANTITANK GROUP «CAZADORES» No. 3",
        commanders: [
          { grado: "COL INF", nombre: "J. CACHO R.", periodo: "JAN 2018 – NOV 2019", foto: "/assets/divisiones/cazadores_assets/cmdte_cacho.jpeg" },
          { grado: "COL CAV", nombre: "P. CROSE P.", periodo: "DEC 2019 – DEC 2021", foto: "/assets/divisiones/cazadores_assets/cmdte_crose.jpeg" },
          { grado: "COL INF", nombre: "J. FLORES G.", periodo: "JAN 2022 – DEC 2023", foto: "/assets/divisiones/cazadores_assets/cmdte_flores.jpeg" },
          { grado: "COL CAV", nombre: "V. RAMIREZ C.", periodo: "JAN 2024 – DEC 2025", foto: "/assets/divisiones/cazadores_assets/cmdte_ramirez.jpeg" },
          { grado: "COL INF", nombre: "H. SANTA CRUZ M.", periodo: "JAN 2026 – DEC 2027", foto: "/assets/divisiones/cazadores_assets/cmdte_santacruz.jpeg" }
        ]
      },
      slide4: {
        badge: "INSTITUTIONAL HERALDRY & SYMBOLISM",
        title: "EMBLEM OF ANTITANK GROUP «CAZADORES» No. 3",
        subtitle: "MEANING OF THE OFFICIAL EMBLEM ELEMENTS",
        items: [
          {
            title: "UNIT MOTTO",
            tag: "«HONOR, SACRIFICE AND AUDACITY»",
            desc: "The triad of warrior virtues guiding the ethical integrity and devotion of every antitank soldier.",
            icon: <Award className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "ANTITANK MISSILE",
            tag: "DESTRUCTIVE POWER & SPEED",
            desc: "Represents the lethal, swift, and highly precise destructive force capable of eliminating armored threats at long range.",
            icon: <Rocket className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "THE BATTLE TANK",
            tag: "PRIMARY COMBAT TARGET",
            desc: "Symbolizes the core adversary target that antitank companies are prepared to neutralize in defense of sovereignty.",
            icon: <Target className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "GUNNER'S SIGHT",
            tag: "PRECISION & MASTERY",
            desc: "Denotes technical mastery, composure under fire, and surgical marksmanship to eliminate hostile targets on the first shot.",
            icon: <Crosshair className="w-5 h-5 text-emerald-400" />
          }
        ]
      },
      slide5: {
        badge: "MILITARY DOCTRINE & SPIRIT",
        title: "«HONOR, SACRIFICE AND AUDACITY»",
        subtitle: "OFFICIAL MOTTO OF ANTITANK GROUP «CAZADORES» No. 3",
        pillars: [
          {
            num: "01",
            title: "HONOR",
            tag: "RECTITUDE & LOYALTY",
            desc: "Represents moral rectitude, steadfast loyalty, and exemplary conduct. Fulfilling one's duty with integrity and holding high the prestige of the Army and Fatherland.",
            icon: <Shield className="w-5 h-5 text-emerald-300" />
          },
          {
            num: "02",
            title: "SACRIFICE",
            tag: "DEVOTION & ENDURANCE",
            desc: "Expresses unconditional dedication and willingness to place the mission above personal hardships, persevering through adversity with service spirit.",
            icon: <Flame className="w-5 h-5 text-emerald-300" />
          },
          {
            num: "03",
            title: "AUDACITY",
            tag: "COURAGE & RESOLVE",
            desc: "Symbolizes boldness, initiative, and firm decision in complex battlefield scenarios. Decisive thinking and execution essential to antitank combat.",
            icon: <Zap className="w-5 h-5 text-emerald-300" />
          }
        ],
        summaryTitle: "ESSENCE OF THE MOTTO",
        summaryDesc: "«HONOR, SACRIFICE AND AUDACITY» embodies the resolute spirit of Antitank Group «Cazadores» No. 3: firmness in defending the Fatherland, devotion to the mission, and courage to vanquish any adversary."
      },
      slide6: {
        badge: "COMBAT TRADITION & SPIRIT",
        title: "WAR CRY",
        subtitle: "ANTITANK GROUP «CAZADORES» No. 3",
        clamorBadge: "DESTRUCTION OR DEATH!",
        lines: [
          { q: "WHO ARE WE?", a: "CAZADORES!" },
          { q: "WHERE DO WE COME FROM?", a: "FROM HELL!" },
          { q: "WHAT DO WE WANT?", a: "VICTORY!" },
          { q: "LONG LIVE PERU!", a: "VIVA!" }
        ]
      }
    },
    qu: {
      slide1: {
        title: "AGRUPAMIENTO ANTITANQUE «CAZADORES» N° 3",
        subtitle: "WIÑAY KAWSAY CHAYMANTA INSTITUCIONAL WILLAYKUNA",
        paragraphs: [
          "Agrupamiento Antitanque «Cazadores» N° 3qa 14 agosto 2009 p'unchawmi kamasqa karqan Resolución Ministerial N.º 779-2009/DE/EP nisqawan, Ejércitopa antitanque kallpanta hukllachanapaq. Qallariypiqa Compañía de Comando y Servicios, suqta compañías antitanque hinallataq Compañía de Instrucción y Apoyo Técnico nisqawanmi qallarirqan.",
          "Qallariyninmantapacha oficiales, técnicos chaymanta suboficiales nisqakunata yachachirqanku hawa suyukunapipas. Lima llaqtamanta, 26 diciembre 2011 p'unchawpi Fuerte Arica (Locumba, Tacna) wasiman astasqa karqan, chaypim aswan allinta takyachikurqan.",
          "Chaymanta, 12 noviembre 2015 p'unchawpi Resolución Ministerial N.º 1060-2015-DE/EP nisqawan, tawa compañías antitanque yapasqa karqan, tecnología nisqawanpas allichakuspa.",
          "Hinallataq, 2020 watapi emergencia sanitaria pachapi chaymanta 2022-2023 watakunapi orden interno nisqapi runakunata yanaparqan, disciplina, especialización chaymanta Mamallaqtapaq qullana sonqowan llamk'aspa."
        ]
      },
      slide2: {
        badge: "KAMACHIY WIÑAY KAWSAY • 2009 - 2017",
        title: "GALERÍA DE EX COMANDANTES GENERALES",
        subtitle: "AGRUPAMIENTO ANTITANQUE «CAZADORES» N° 3",
        commanders: [
          { grado: "CRL CAB", nombre: "G. ORTIZ H.", periodo: "AGO 2009 – DIC 2010", foto: "/assets/divisiones/cazadores_assets/cmdte_ortiz.jpeg" },
          { grado: "CRL CAB", nombre: "A. TORRICO L.", periodo: "ENE 2011 – JUN 2012", foto: "/assets/divisiones/cazadores_assets/cmdte_torrico.jpeg" },
          { grado: "CRL CAB", nombre: "J. LEON R.", periodo: "JUL 2012 – DIC 2013", foto: "/assets/divisiones/cazadores_assets/cmdte_leon.jpeg" },
          { grado: "CRL CAB", nombre: "C. RABANAL C.", periodo: "ENE 2014 – DIC 2015", foto: "/assets/divisiones/cazadores_assets/cmdte_rabanal.jpeg" },
          { grado: "CRL INF", nombre: "J. WHITTEMBURY I.", periodo: "ENE 2016 – DIC 2017", foto: "/assets/divisiones/cazadores_assets/cmdte_whittembury.jpeg" }
        ]
      },
      slide3: {
        badge: "KAMACHIY WIÑAY KAWSAY • 2018 - 2027",
        title: "GALERÍA DE EX COMANDANTES GENERALES",
        subtitle: "AGRUPAMIENTO ANTITANQUE «CAZADORES» N° 3",
        commanders: [
          { grado: "CRL INF", nombre: "J. CACHO R.", periodo: "ENE 2018 – NOV 2019", foto: "/assets/divisiones/cazadores_assets/cmdte_cacho.jpeg" },
          { grado: "CRL CAB", nombre: "P. CROSE P.", periodo: "DIC 2019 – DIC 2021", foto: "/assets/divisiones/cazadores_assets/cmdte_crose.jpeg" },
          { grado: "CRL INF", nombre: "J. FLORES G.", periodo: "ENE 2022 – DIC 2023", foto: "/assets/divisiones/cazadores_assets/cmdte_flores.jpeg" },
          { grado: "CRL CAB", nombre: "V. RAMIREZ C.", periodo: "ENE 2024 – DIC 2025", foto: "/assets/divisiones/cazadores_assets/cmdte_ramirez.jpeg" },
          { grado: "CRL INF", nombre: "H. SANTA CRUZ M.", periodo: "ENE 2026 – DIC 2027", foto: "/assets/divisiones/cazadores_assets/cmdte_santacruz.jpeg" }
        ]
      },
      slide4: {
        badge: "HUÑUPA SANANPAN CHAYMANTA UNANCHANKUNA",
        title: "ESCUDO AGRUPAMIENTO ANTITANQUE «CAZADORES» N° 3",
        subtitle: "SANANPAKUNAPA SUT'INCHAYNIN",
        items: [
          {
            title: "HUÑUPA LEMAN",
            tag: "«HONOR, SACRIFICIO Y AUDACIA»",
            desc: "Kinsa hatun yupaychaykuna, awqaqkunaq sunqunta Mamallaqtapaq k'ancharichiq.",
            icon: <Award className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "MISIL ANTITANQUE",
            tag: "HATUN CHINKACHIY KALLPA",
            desc: "Usqhaylla, chawpi chinkachiq kallpa awqa vehículos blindados nisqakunata t'uqyachinapaq.",
            icon: <Rocket className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "EL TANQUE",
            tag: "AWQAQ BLINDAJE",
            desc: "Antitanque huñupa ñawpaq maqanakuy objetivon, mamallaqta amachanapaq.",
            icon: <Target className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "MIRA DEL TIRADOR",
            tag: "ALLIN QHAWAY CHAYMANTA ATIPAY",
            desc: "Tiradorpa yachaynin, sunqu takyasqa kaynin chaymanta misil k'umpiy atiy.",
            icon: <Crosshair className="w-5 h-5 text-emerald-400" />
          }
        ]
      },
      slide5: {
        badge: "AWQA YACHAY CHAYMANTA SONQO",
        title: "«HONOR, SACRIFICIO Y AUDACIA»",
        subtitle: "AGRUPAMIENTO ANTITANQUE «CAZADORES» N° 3 LEMAN",
        pillars: [
          {
            num: "01",
            title: "HONOR",
            tag: "YUPAYCHAY CHAYMANTA LEALTAD",
            desc: "Cazadorpa allin kawsaynin, chaninchasqa puriy. Deber hunt'ay, awqa kamachiykuna yupaychay chaymanta Mamallaqtapa sutinta ch'uya waqaychay.",
            icon: <Shield className="w-5 h-5 text-emerald-300" />
          },
          {
            num: "02",
            title: "SACRIFICIO",
            tag: "KAWSAY QUY",
            desc: "Misión hunt'aypaq kawsayta quy, sasa pachakunatapas llalliq sunquwan atipay, mana shayk'uspa llamk'ay.",
            icon: <Flame className="w-5 h-5 text-emerald-300" />
          },
          {
            num: "03",
            title: "AUDACIA",
            tag: "QULLANA SONQO",
            desc: "Sinchikuy, ñawpaqman puriy sasa pachakunapi. Allin yuyaywan, usqhaylla chaymanta cheqaqta ruray.",
            icon: <Zap className="w-5 h-5 text-emerald-300" />
          }
        ],
        summaryTitle: "LEMAPA SUNQUN",
        summaryDesc: "«HONOR, SACRIFICIO Y AUDACIA» Agrupamiento Antitanque «Cazadores» N.° 3pa sunquntam rikuchin: Mamallaqta defiendey, misión hunt'ay chaymanta llapa sasachakuy atipay."
      },
      slide6: {
        badge: "AWQA QAPARIY",
        title: "GRITO DE GUERRA",
        subtitle: "AGRUPAMIENTO ANTITANQUE «CAZADORES» N° 3",
        clamorBadge: "¡CHINKACHIY UTAQ WAÑUY!",
        lines: [
          { q: "¿PIKUNATAQ KANCHIK?", a: "¡CAZADORES!" },
          { q: "¿MAYMANTATAQ HAMUNCHIK?", a: "¡UKHUMANTA!" },
          { q: "¿IMATATAQ MUNANCHIK?", a: "¡ATIPAYTA!" },
          { q: "¡KAUSACHUN PIRUW!", a: "¡KAUSACHUN!" }
        ]
      }
    }
  };

  const activeCazadores = cazadoresContent[language] || cazadoresContent.es;

  // Localized Labels
  const labels = {
    closeTitle:
      language === 'en' ? 'Close slides' : language === 'qu' ? "Wichq'ay" : 'Cerrar diapositivas',
    prevTitle:
      language === 'en' ? 'Previous slide' : language === 'qu' ? 'Ñawpaq rapra' : 'Diapositiva anterior',
    nextTitle:
      language === 'en' ? 'Next slide' : language === 'qu' ? 'Qhipaq rapra' : 'Diapositiva siguiente',
  };

  const currentShield = unitEscudo || '/assets/divisiones/cazadores_assets/escudo_cazadores.jpeg';

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex flex-col bg-[#020B06] text-white select-none overflow-hidden"
    >
      {/* ===== ÁREA PRINCIPAL: SLIDE PROYECCIÓN CON TEMA OSCURO INSTITUCIONAL ===== */}
      <div
        className="relative flex-1 min-h-0 w-full flex flex-col bg-[#020B06] overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Glow sutil táctico */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-950/25 via-transparent to-black" />

        {/* Contador flotante minimalista discreto: 1 / 6 */}
        <div className="absolute top-3.5 left-4 z-30 bg-[#03140A]/90 border border-emerald-500/40 px-3.5 py-1 rounded-full text-xs font-black text-emerald-300 tracking-wider flex items-center gap-1.5 backdrop-blur-md shadow-lg pointer-events-none">
          <span className="text-white">{currentIndex + 1}</span>
          <span className="text-emerald-500/60">/</span>
          <span>{total}</span>
        </div>

        {/* Botón flotante minimalista de cerrar */}
        {onClose && (
          <button
            onClick={onClose}
            title={labels.closeTitle}
            className="absolute top-3.5 right-4 z-30 p-2 rounded-full bg-[#03140A]/90 hover:bg-red-950/90 border border-emerald-500/40 hover:border-red-500/60 text-slate-300 hover:text-white transition-all shadow-lg touch-active"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* ===== CONTENIDO DE LAS DIAPOSITIVAS ===== */}
        <div className="flex-1 min-h-0 relative z-10 flex flex-col overflow-hidden animate-fade-in key={currentIndex}">

          {/* SLIDE 1: RESEÑA CONSOLIDADA SIMPLE Y MINIMALISTA (PDF SLIDES 1, 2 Y 3) */}
          {/* ESCUDO A LA IZQUIERDA Y RESEÑA SIMPLE A LA DERECHA */}
          {currentIndex === 0 && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto kiosk-scroll">
              {/* Columna Izquierda: Escudo oficial con resplandor */}
              <div className="w-full lg:w-5/12 p-6 lg:p-8 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#062315_0%,_#020b06_75%)] border-b lg:border-b-0 lg:border-r border-emerald-500/30 relative overflow-hidden flex-shrink-0">
                <div className="absolute inset-0 bg-emerald-500/10 blur-3xl rounded-full pointer-events-none" />
                <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center mb-4">
                  <img
                    src={currentShield}
                    alt="Escudo Agrupamiento Antitanque Cazadores N° 3"
                    className="max-w-full max-h-full object-contain drop-shadow-[0_0_35px_rgba(16,185,129,0.5)] animate-fade-in"
                  />
                </div>
                <div className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 px-3.5 py-1 rounded-full text-[11px] font-black tracking-widest uppercase shadow-md">
                  «HONOR • SACRIFICIO • AUDACIA»
                </div>
              </div>

              {/* Columna Derecha: Título y Reseña Minimalista */}
              <div className="w-full lg:w-7/12 p-6 lg:p-10 flex flex-col justify-center overflow-y-auto kiosk-scroll bg-[#020B06]">
                <div className="max-w-2xl">
                  <h2 className="text-2xl md:text-3xl font-black text-white mb-2 leading-tight uppercase tracking-tight">
                    {activeCazadores.slide1.title}
                  </h2>

                  <div className="text-xs md:text-sm font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2 mb-5">
                    <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>{activeCazadores.slide1.subtitle}</span>
                  </div>

                  <div className="space-y-3.5">
                    {activeCazadores.slide1.paragraphs.map((p, idx) => (
                      <p key={idx} className="text-slate-100 text-sm md:text-[15px] leading-relaxed font-normal text-justify">
                        {p}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 2: EX COMANDANTES DE UNIDAD (2009 - 2017) [PDF SLIDE 4] */}
          {currentIndex === 1 && (
            <div className="flex-1 p-5 md:p-8 bg-[#020B06] overflow-y-auto kiosk-scroll flex flex-col justify-center">
              <div className="max-w-6xl mx-auto w-full">
                <div className="text-center mb-6">
                  <span className="bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block mb-1.5">
                    {activeCazadores.slide2.badge}
                  </span>
                  <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wide">
                    {activeCazadores.slide2.title}
                  </h2>
                  <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest mt-0.5">
                    {activeCazadores.slide2.subtitle}
                  </p>
                </div>

                {/* Grid horizontal de 5 comandantes */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
                  {activeCazadores.slide2.commanders.map((cmd, idx) => (
                    <div
                      key={idx}
                      className="bg-[#04140B] border border-emerald-500/40 rounded-2xl p-2.5 flex flex-col items-center shadow-xl hover:border-emerald-300 hover:scale-[1.02] transition-all group"
                    >
                      <div className="w-full aspect-[4/5] rounded-xl overflow-hidden bg-slate-950 border border-emerald-500/30 mb-2.5 relative shadow-inner">
                        <img
                          src={cmd.foto}
                          alt={cmd.nombre}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-1.5 right-1.5 bg-emerald-950/90 border border-emerald-400/60 px-1.5 py-0.5 rounded text-[9px] font-black text-emerald-300 tracking-wider">
                          {cmd.grado}
                        </div>
                      </div>

                      <h4 className="text-xs md:text-[13px] font-black text-white text-center leading-tight">
                        {cmd.nombre}
                      </h4>

                      <div className="mt-1.5 bg-[#020B06] border border-emerald-500/30 px-2 py-0.5 rounded text-[10px] font-extrabold text-emerald-400 text-center tracking-wide">
                        {cmd.periodo}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 3: EX COMANDANTES DE UNIDAD (2018 - 2027) [PDF SLIDE 5] */}
          {currentIndex === 2 && (
            <div className="flex-1 p-5 md:p-8 bg-[#020B06] overflow-y-auto kiosk-scroll flex flex-col justify-center">
              <div className="max-w-6xl mx-auto w-full">
                <div className="text-center mb-6">
                  <span className="bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block mb-1.5">
                    {activeCazadores.slide3.badge}
                  </span>
                  <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wide">
                    {activeCazadores.slide3.title}
                  </h2>
                  <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest mt-0.5">
                    {activeCazadores.slide3.subtitle}
                  </p>
                </div>

                {/* Grid horizontal de 5 comandantes */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
                  {activeCazadores.slide3.commanders.map((cmd, idx) => (
                    <div
                      key={idx}
                      className="bg-[#04140B] border border-emerald-500/40 rounded-2xl p-2.5 flex flex-col items-center shadow-xl hover:border-emerald-300 hover:scale-[1.02] transition-all group"
                    >
                      <div className="w-full aspect-[4/5] rounded-xl overflow-hidden bg-slate-950 border border-emerald-500/30 mb-2.5 relative shadow-inner">
                        <img
                          src={cmd.foto}
                          alt={cmd.nombre}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-1.5 right-1.5 bg-emerald-950/90 border border-emerald-400/60 px-1.5 py-0.5 rounded text-[9px] font-black text-emerald-300 tracking-wider">
                          {cmd.grado}
                        </div>
                      </div>

                      <h4 className="text-xs md:text-[13px] font-black text-white text-center leading-tight">
                        {cmd.nombre}
                      </h4>

                      <div className="mt-1.5 bg-[#020B06] border border-emerald-500/30 px-2 py-0.5 rounded text-[10px] font-extrabold text-emerald-400 text-center tracking-wide">
                        {cmd.periodo}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 4: ESCUDO Y SIMBOLOGÍA HERÁLDICA [PDF SLIDE 6] */}
          {currentIndex === 3 && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto kiosk-scroll">
              {/* Columna Izquierda: Escudo con glow */}
              <div className="w-full lg:w-5/12 p-6 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#062315_0%,_#020b06_75%)] border-b lg:border-b-0 lg:border-r border-emerald-500/30 relative flex-shrink-0">
                <div className="relative w-44 h-44 md:w-56 md:h-56 flex items-center justify-center mb-3">
                  <img
                    src={currentShield}
                    alt="Escudo Oficial"
                    className="max-w-full max-h-full object-contain drop-shadow-[0_0_35px_rgba(16,185,129,0.5)] animate-fade-in"
                  />
                </div>
                <div className="text-center">
                  <span className="text-[11px] font-black text-emerald-300 uppercase tracking-widest block">
                    EMBLEMA OFICIAL
                  </span>
                  <span className="text-[10px] font-bold text-slate-300">
                    Simbología del Poder Antitanque
                  </span>
                </div>
              </div>

              {/* Columna Derecha: 4 Elementos Heráldicos */}
              <div className="w-full lg:w-7/12 p-6 lg:p-8 flex flex-col justify-center overflow-y-auto kiosk-scroll bg-[#020B06]">
                <div className="mb-4">
                  <span className="bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded inline-block mb-1.5">
                    {activeCazadores.slide4.badge}
                  </span>
                  <h2 className="text-xl md:text-2xl font-black text-white uppercase leading-tight">
                    {activeCazadores.slide4.title}
                  </h2>
                  <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider mt-0.5">
                    {activeCazadores.slide4.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeCazadores.slide4.items.map((it, idx) => (
                    <div key={idx} className="bg-[#04140B] border border-emerald-500/30 rounded-xl p-3 shadow-md flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-500/50 flex items-center justify-center flex-shrink-0">
                            {it.icon}
                          </div>
                          <div>
                            <h5 className="text-xs font-black text-white leading-tight uppercase">
                              {it.title}
                            </h5>
                            <span className="text-[9.5px] font-extrabold text-emerald-400 tracking-wider">
                              {it.tag}
                            </span>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-200 leading-snug">
                          {it.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 5: LEMA OFICIAL «HONOR, SACRIFICIO Y AUDACIA» (UX PROFESIONAL) [PDF SLIDE 7] */}
          {currentIndex === 4 && (
            <div className="flex-1 p-6 md:p-8 bg-[#020B06] overflow-y-auto kiosk-scroll flex flex-col justify-center">
              <div className="max-w-5xl mx-auto w-full">
                {/* Cabecera del Lema */}
                <div className="text-center mb-6">
                  <span className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block mb-2">
                    {activeCazadores.slide5.badge}
                  </span>
                  <h2 className="text-2xl md:text-4xl font-black text-white uppercase tracking-wide drop-shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                    {activeCazadores.slide5.title}
                  </h2>
                  <p className="text-xs md:text-sm font-bold text-emerald-400 uppercase tracking-widest mt-1">
                    {activeCazadores.slide5.subtitle}
                  </p>
                </div>

                {/* 3 Columnas de Pilares Doctrinales con UX Profesional */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  {activeCazadores.slide5.pillars.map((pil, idx) => (
                    <div
                      key={idx}
                      className="bg-gradient-to-b from-[#051A0E] to-[#020D07] border-2 border-emerald-500/40 hover:border-emerald-400 rounded-2xl p-5 shadow-2xl flex flex-col justify-between transition-all group"
                    >
                      <div>
                        {/* Cabecera del Pilar */}
                        <div className="flex items-center justify-between pb-3 mb-3 border-b border-emerald-500/30">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/60 flex items-center justify-center text-emerald-300">
                              {pil.icon}
                            </div>
                            <h4 className="text-base font-black text-white uppercase tracking-wider">
                              {pil.title}
                            </h4>
                          </div>
                          <span className="text-xs font-black text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-500/30">
                            {pil.num}
                          </span>
                        </div>

                        <div className="text-[10px] font-black text-emerald-300 uppercase tracking-widest mb-2">
                          {pil.tag}
                        </div>

                        {/* Texto Completo */}
                        <p className="text-slate-100 text-xs md:text-[13px] leading-relaxed text-justify font-normal">
                          {pil.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Conclusión Doctrinaria Oficial */}
                <div className="bg-[#03170D] border-2 border-emerald-400/60 rounded-2xl p-4 text-center shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                  <div className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">
                    {activeCazadores.slide5.summaryTitle}
                  </div>
                  <p className="text-white text-xs md:text-sm font-semibold leading-relaxed max-w-4xl mx-auto">
                    {activeCazadores.slide5.summaryDesc}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 6: GRITO DE GUERRA (UX PROFESIONAL) [PDF SLIDE 8] */}
          {currentIndex === 5 && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto kiosk-scroll bg-[#020B06]">
              {/* Columna Izquierda: Escudo de la Unidad */}
              <div className="w-full lg:w-5/12 p-6 lg:p-8 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#062315_0%,_#020b06_75%)] border-b lg:border-b-0 lg:border-r border-emerald-500/30 relative overflow-hidden flex-shrink-0">
                <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center mb-4">
                  <img
                    src={currentShield}
                    alt="Escudo Agrupamiento Antitanque Cazadores N° 3"
                    className="max-w-full max-h-full object-contain drop-shadow-[0_0_35px_rgba(16,185,129,0.5)] animate-fade-in"
                  />
                </div>
                <div className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase text-center shadow-lg">
                  «HONOR • SACRIFICIO • AUDACIA»
                </div>
              </div>

              {/* Columna Derecha: Clamor y Diálogo del Grito de Guerra */}
              <div className="w-full lg:w-7/12 p-6 lg:p-10 flex flex-col justify-center overflow-y-auto kiosk-scroll bg-[#020B06]">
                <div className="max-w-xl mx-auto w-full">
                  <div className="text-center lg:text-left mb-5">
                    <span className="bg-green-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-md inline-block mb-1.5">
                      {activeCazadores.slide6.badge}
                    </span>
                    <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                      {activeCazadores.slide6.title}
                    </h2>
                    <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
                      {activeCazadores.slide6.subtitle}
                    </p>
                  </div>

                  {/* Banner Central: ¡DESTRUCCIÓN O MUERTE! */}
                  <div className="bg-gradient-to-r from-red-950/80 via-emerald-950 to-red-950/80 border-2 border-emerald-400/80 rounded-2xl p-3.5 mb-6 text-center shadow-[0_0_30px_rgba(16,185,129,0.25)]">
                    <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest block mb-0.5">
                      CLAMOR COMBATIVO
                    </span>
                    <h3 className="text-xl md:text-2xl lg:text-3xl font-black text-white tracking-widest">
                      {activeCazadores.slide6.clamorBadge}
                    </h3>
                  </div>

                  {/* Bloque de Diálogo Call & Response en Tarjetas Tácticas */}
                  <div className="space-y-3">
                    {activeCazadores.slide6.lines.map((row, idx) => (
                      <div
                        key={idx}
                        className="bg-[#04140B] border border-emerald-500/35 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-md hover:border-emerald-400/60 transition-all"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-[10px] font-black text-emerald-400 flex-shrink-0">
                            {idx + 1}
                          </span>
                          <span className="text-xs md:text-sm font-extrabold text-slate-300 uppercase tracking-wider">
                            {row.q}
                          </span>
                        </div>

                        <div className="bg-emerald-500/15 border border-emerald-400/50 px-3.5 py-1 rounded-lg text-sm md:text-base font-black text-white tracking-wider text-right shadow-inner">
                          {row.a}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Botón Flecha Izquierda (Anterior) */}
        <button
          onClick={goToPrev}
          title={labels.prevTitle}
          className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-13 md:h-13 rounded-full bg-[#03140A]/90 hover:bg-emerald-600 border-2 border-emerald-400/60 hover:border-emerald-300 text-emerald-300 hover:text-slate-950 backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.8)] flex items-center justify-center transition-all hover:scale-110 active:scale-95 touch-active z-30 group"
        >
          <ChevronLeft className="w-6 h-6 group-hover:-translate-x-0.5 transition-transform" />
        </button>

        {/* Botón Flecha Derecha (Siguiente) */}
        <button
          onClick={goToNext}
          title={labels.nextTitle}
          className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-13 md:h-13 rounded-full bg-[#03140A]/90 hover:bg-emerald-600 border-2 border-emerald-400/60 hover:border-emerald-300 text-emerald-300 hover:text-slate-950 backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.8)] flex items-center justify-center transition-all hover:scale-110 active:scale-95 touch-active z-30 group"
        >
          <ChevronRight className="w-6 h-6 group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* Indicadores minimalistas de barra inferior */}
        <div className="absolute bottom-2 inset-x-0 flex items-center justify-center gap-1.5 pointer-events-none z-20">
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all duration-300 ${
                i === currentIndex
                  ? 'w-6 bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                  : 'w-1.5 bg-emerald-950 border border-emerald-700/50'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
