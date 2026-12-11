import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Shield,
  FileText,
  Award,
  Sparkles,
  Sun,
  Radio,
  Trees,
  Swords,
  HeartHandshake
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

export const Btn633SlideViewer: React.FC<UnitSlideViewerProps> = ({
  unitEscudo,
  onClose,
}) => {
  const { language } = useI18n();
  const [currentIndex, setCurrentIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const total = 8; // 8 diapositivas oficiales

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

  // Content Data by Language (ES, EN, QU)
  const content = {
    es: {
      slide1: {
        title: "BATALLÓN DE INFANTERÍA DE SELVA DE PROTECCIÓN DE LA AMAZONÍA N° 633",
        subtitle: "RESEÑA HISTÓRICA E INFORMACIÓN INSTITUCIONAL",
        paragraphs: [
          "Mediante la Resolución Ministerial N.° 164-2012/DE/EP del 7 de febrero de 2012, se creó el Batallón de Fuerzas Especiales «CAP Ilich Montesinos Quiroz» N.° 613 en la región Puno, con sede en Santa Rosa, como unidad orgánica de la 6a Brigada de Fuerzas Especiales - III División de Ejército.",
          "Posteriormente, mediante Resolución del Comandante General del Ejército Nº 00538/COTE/V-1.a del 20 de julio de 2015, se dispuso su traslado a las instalaciones del Escuadrón Antitanque «Tte. Rufino Albarracín Berríos» N.° 6, en la provincia de Tarata (Tacna), unidad orgánica de la 3a Brigada de Caballería - Tacna.",
          "En el año 2018, por disposición del Comando de Operaciones Terrestres del Ejército, la unidad fue desplazada a la provincia de Tambopata, región Madre de Dios, acantonándose en el Fuerte Teniente Acevedo.",
          "Finalmente, mediante la Resolución Ministerial N.° 00395-2024-DE del 26 de abril del 2024, se aprobó la creación, desactivación y cambio de denominación de diversas unidades orgánicas de la III DE, como parte de la Fase 1 del Plan de Estructura y Magnitud de la Fuerza al 2034. En virtud de esta norma, la unidad adoptó la denominación actual de Batallón de Infantería de Protección de la Amazonía N.° 633."
        ]
      },
      slide2: {
        title: "CAPITÁN EP ILICH MONTESINOS QUIROZ",
        subtitle: "PATRONO DE LA UNIDAD • HÉROE NACIONAL",
        paragraphs: [
          "Natural de La Merced, provincia de Chanchamayo, el Capitán EP Ilich Montesinos Quiroz destacó por su vocación castrense, liderazgo y el profundo respeto que inspiraba en sus subalternos.",
          "Inició su formación militar a los 13 años al ingresar al Colegio Militar «Elías Aguirre» de Chiclayo. Posteriormente, ingresó a la Escuela Militar de Chorrillos «Coronel Francisco Bolognesi», de donde egresó el 14 de diciembre de 1999 con el grado de Subteniente del Arma de Ingeniería, como integrante de la 105.ª Promoción «Cap. Raúl Jiménez Chávez».",
          "Asimismo, en el año 2003 se graduó como Comando tras culminar satisfactoriamente el XLII Curso Regular de Comandos (Comando N.° 35)."
        ]
      },
      slide3: {
        title: "ACCIÓN DE ARMAS Y HEROICO SACRIFICIO",
        subtitle: "5 DE OCTUBRE DE 2010 • MONOBAMBA - JAUJA",
        badge1: "OFRENDA DE VIDA POR LA PATRIA",
        badge2: "22.ª BRIGADA DE INGENIERÍA • VRAEM",
        paragraphs: [
          "El 5 de octubre de 2010, a los 31 años de edad y prestando servicios en la 22.ª Brigada de Ingeniería, el Capitán EP Montesinos Quiroz participó en operaciones contraterroristas en la zona del Valle de los Ríos Apurímac, Ene y Mantaro (VRAEM).",
          "Durante el desarrollo de las operaciones en el sector de la quebrada Rondayacu, distrito de Monobamba, provincia de Jauja (región Junín), su patrulla entró en contacto y sostuvo un intenso enfrentamiento armado contra una columna de delincuentes narcoterroristas.",
          "A pesar de resultar gravemente herido durante las primeras acciones del combate, el Capitán EP Montesinos Quiroz demostró un elevado valor militar y espíritu de cuerpo, rehusando el repliegue y continuando la dirección del ataque al mando de su patrulla hasta lograr neutralizar la amenaza enemiga y abatir a uno de los cabecillas de la columna. Tras el cumplimiento del objetivo táctico, falleció a consecuencia de las graves heridas recibidas en acción de armas."
        ]
      },
      slide4: {
        badge: "HISTORIAL DE MANDO",
        title: "GALERÍA DE EX COMANDANTES",
        subtitle: "BATALLÓN DE FUERZAS ESPECIALES N° 613 (2015 – 2023)",
        commanders: [
          { grado: "TTE CRL INF", nombre: "E. VALCARCEL V.", periodo: "2015 - 2016", foto: "/assets/divisiones/btn_633_assets/cmdte_valcarcel.jpg" },
          { grado: "TTE CRL INF", nombre: "J. YOPLAC B.", periodo: "2017 - 2018", foto: "/assets/divisiones/btn_633_assets/cmdte_yoplac.jpg" },
          { grado: "TTE CRL INF", nombre: "W. MIRANDA U.", periodo: "2019 – JUL 2020", foto: "/assets/divisiones/btn_633_assets/cmdte_miranda.jpg" },
          { grado: "TTE CRL CAB", nombre: "R. LEVANO B.", periodo: "AGO 2020 – 2021", foto: "/assets/divisiones/btn_633_assets/cmdte_levano.jpg" },
          { grado: "TTE CRL CAB", nombre: "J. BERNUY O.", periodo: "2022 – 2023", foto: "/assets/divisiones/btn_633_assets/cmdte_bernuy.jpg" }
        ]
      },
      slide5: {
        badge: "COMANDANTES DE LA UNIDAD",
        title: "BATALLÓN DE INFANTERÍA PA N° 633",
        subtitle: "2ª BRIGADA DE SELVA DE PROTECCIÓN DE LA AMAZONÍA (2024 – 2026)",
        commanders: [
          { grado: "TTE CRL CAB", nombre: "L. BUSTAMANTE P.", periodo: "2024 – 2025", foto: "/assets/divisiones/btn_633_assets/cmdte_bustamante.jpg" },
          { grado: "TTE CRL INF", nombre: "M. HUACAC T.", periodo: "2026", foto: "" }
        ]
      },
      slide6: {
        title: "HERÁLDICA Y SIMBOLOGÍA",
        subtitle: "SIGNIFICADO DE LOS ELEMENTOS DEL EMBLEMA OFICIAL",
        items: [
          { title: "SOL DE LOS INCAS - INTI", desc: "Símbolo de soberanía milenaria, luz y grandeza histórica del Perú.", icon: <Sun className="w-4 h-4" /> },
          { title: "CAPACIDAD OPERATIVA Y TECNOLOGÍA", desc: "Equipo tecnológico moderno para el control y vigilancia territorial.", icon: <Radio className="w-4 h-4" /> },
          { title: "SOLDADO DE INFANTERÍA DE SELVA", desc: "Centinela vigilante protegiendo la Amazonía de la minería ilegal y amenazas.", icon: <Shield className="w-4 h-4" /> },
          { title: "SELVA PROTEGIDA Y REFORESTADA", desc: "Compromiso ecológico y preservación del patrimonio natural de la nación.", icon: <Trees className="w-4 h-4" /> },
          { title: "ARMAMENTO Y CAPACIDAD BÉLICA", desc: "Poder disuasivo, listeza operacional y defensa de la soberanía.", icon: <Swords className="w-4 h-4" /> },
          { title: "LEMA DE LA UNIDAD", desc: "«Patria, Amazonía y Vida», guía de honor y entrega incondicional.", icon: <HeartHandshake className="w-4 h-4" /> }
        ]
      },
      slide7: {
        badge: "DOCTRINA Y MÍSTICA MILITAR",
        motto: "«PATRIA, AMAZONÍA Y VIDA»",
        pillars: [
          { title: "PATRIA", desc: "Simboliza el hogar común, la tierra que nos vio nacer y por la que luchamos. La patria es el legado de nuestros antepasados y el futuro de nuestras generaciones. Defenderla es un acto de amor y lealtad inquebrantable." },
          { title: "AMAZONÍA", desc: "Representa el corazón verde del Perú, pulmón del mundo y cuna de culturas milenarias. La Amazonía es más que territorio: es un tesoro natural y espiritual que exige respeto, cuidado y protección constante." },
          { title: "VIDA", desc: "Evoca lo más sagrado que existe. La vida humana, animal y vegetal florece en la Amazonía, y protegerla es asegurar la continuidad del país, del planeta y de la humanidad. La vida es el principio que guía toda acción militar." }
        ],
        summaryTitle: "SENTIDO DEL LEMA",
        summaryDesc: "«PATRIA, AMAZONÍA Y VIDA» expresa una convicción profunda: el Ejército está al servicio de la nación, comprometido con la defensa de la selva como fuente de vida, porque proteger la Amazonía es proteger la esencia misma del Perú."
      },
      slide8: {
        gritoTitle: "GRITO DE GUERRA DEL BATALLÓN DE INFANTERÍA PA N° 633",
        line1_label: "BTN INF PA N° 633",
        line1_val: "Amazonía, patria y vida.",
        line2_label: "¿Quiénes somos?",
        line2_val: "Protectores.",
        line3_label: "Por la Amazonía",
        line3_val: "¡Damos la vida!",
        line4_label: "Con coraje y decisión",
        line4_val: "Protegemos nuestra nación.",
        line5_label: "¡Viva el Perú!",
        line5_val: "¡Viva!"
      },
      slide9: {
        badge: "EJÉRCITO DEL PERÚ",
        thanks: "¡GRACIAS!",
        motto: "«PATRIA, AMAZONÍA Y VIDA»",
        description: "Batallón de Infantería de Selva de Protección de la Amazonía N° 633 • Unidos y firmes en la salvaguarda de nuestra soberanía nacional."
      }
    },
    en: {
      slide1: {
        title: "AMAZON PROTECTION INFANTRY BATTALION No. 633",
        subtitle: "HISTORICAL OVERVIEW & INSTITUTIONAL INFORMATION",
        paragraphs: [
          "Through Ministerial Resolution No. 164-2012/DE/EP of February 7, 2012, the Special Forces Battalion «CAP Ilich Montesinos Quiroz» No. 613 was created in the Puno region, headquartered in Santa Rosa, as an organic unit of the 6th Special Forces Brigade - III Army Division.",
          "Subsequently, through Resolution of the General Commander of the Army No. 00538/COTE/V-1.a of July 20, 2015, its transfer to the facilities of the Antitank Squadron «Tte. Rufino Albarracín Berríos» No. 6 in the province of Tarata (Tacna), organic unit of the 3rd Cavalry Brigade - Tacna, was ordered.",
          "In 2018, by order of the Army Land Operations Command, the unit was redeployed to the province of Tambopata, Madre de Dios region, garrisoning at Fuerte Teniente Acevedo.",
          "Finally, through Ministerial Resolution No. 00395-2024-DE of April 26, 2024, the creation, deactivation, and renaming of various organic units of the III Army Division was approved under Phase 1 of the Force Structure and Magnitude Plan to 2034. By virtue of this regulation, the unit adopted its current designation: Amazon Protection Infantry Battalion No. 633."
        ]
      },
      slide2: {
        title: "CAPTAIN EP ILICH MONTESINOS QUIROZ",
        subtitle: "UNIT PATRON • NATIONAL HERO",
        paragraphs: [
          "Born in La Merced, province of Chanchamayo, Captain EP Ilich Montesinos Quiroz distinguished himself by his military devotion, exemplary leadership, and the profound respect he inspired in his subordinates.",
          "He began his military training at the age of 13 by entering the «Elías Aguirre» Military School in Chiclayo. Subsequently, he entered the Escuela Militar de Chorrillos «Coronel Francisco Bolognesi», graduating on December 14, 1999, as Second Lieutenant of the Engineer Branch, member of the 105th Class «Cap. Raúl Jiménez Chávez».",
          "In 2003, he graduated as a Commando after successfully completing the XLII Regular Commando Course (Commando No. 35)."
        ]
      },
      slide3: {
        title: "ACTION IN ARMS AND HEROIC SACRIFICE",
        subtitle: "OCTOBER 5, 2010 • MONOBAMBA - JAUJA",
        badge1: "LIFE SACRIFICE FOR THE HOMELAND",
        badge2: "22ND ENGINEER BRIGADE • VRAEM",
        paragraphs: [
          "On October 5, 2010, at 31 years of age and serving in the 22nd Engineer Brigade, Captain EP Montesinos Quiroz participated in counter-terrorist operations in the Valley of the Apurímac, Ene, and Mantaro Rivers (VRAEM).",
          "During operations in the Quebrada Rondayacu sector, Monobamba district, Jauja province (Junín region), his patrol made contact and engaged in intense armed combat against a column of narcoterrorist criminals.",
          "Despite being severely wounded during the initial actions of combat, Captain EP Montesinos Quiroz displayed extraordinary military courage and esprit de corps, refusing to withdraw and continuing to direct the attack at the command of his patrol until neutralizing the enemy threat and eliminating one of the column ringleaders. Having achieved the tactical objective, he perished as a consequence of the severe wounds received in action."
        ]
      },
      slide4: {
        badge: "COMMAND HISTORY",
        title: "FORMER COMMANDERS GALLERY",
        subtitle: "SPECIAL FORCES BATTALION No. 613 (2015 – 2023)",
        commanders: [
          { grado: "LTC INF", nombre: "E. VALCARCEL V.", periodo: "2015 - 2016", foto: "/assets/divisiones/btn_633_assets/cmdte_valcarcel.jpg" },
          { grado: "LTC INF", nombre: "J. YOPLAC B.", periodo: "2017 - 2018", foto: "/assets/divisiones/btn_633_assets/cmdte_yoplac.jpg" },
          { grado: "LTC INF", nombre: "W. MIRANDA U.", periodo: "2019 – JUL 2020", foto: "/assets/divisiones/btn_633_assets/cmdte_miranda.jpg" },
          { grado: "LTC CAV", nombre: "R. LEVANO B.", periodo: "AUG 2020 – 2021", foto: "/assets/divisiones/btn_633_assets/cmdte_levano.jpg" },
          { grado: "LTC CAV", nombre: "J. BERNUY O.", periodo: "2022 – 2023", foto: "/assets/divisiones/btn_633_assets/cmdte_bernuy.jpg" }
        ]
      },
      slide5: {
        badge: "UNIT COMMANDERS",
        title: "AMAZON PROTECTION INFANTRY BATTALION No. 633",
        subtitle: "2ND AMAZON PROTECTION JUNGLE BRIGADE (2024 – 2026)",
        commanders: [
          { grado: "LTC CAV", nombre: "L. BUSTAMANTE P.", periodo: "2024 – 2025", foto: "/assets/divisiones/btn_633_assets/cmdte_bustamante.jpg" },
          { grado: "LTC INF", nombre: "M. HUACAC T.", periodo: "2026", foto: "" }
        ]
      },
      slide6: {
        title: "HERALDRY AND SYMBOLISM",
        subtitle: "MEANING OF THE OFFICIAL EMBLEM ELEMENTS",
        items: [
          { title: "SUN OF THE INCAS - INTI", desc: "Symbol of millenary sovereignty, light, and the historical greatness of Peru.", icon: <Sun className="w-4 h-4" /> },
          { title: "OPERATIONAL CAPABILITY & TECHNOLOGY", desc: "Modern equipment for border surveillance and territorial sovereignty.", icon: <Radio className="w-4 h-4" /> },
          { title: "JUNGLE INFANTRY SOLDIER", desc: "Vigilant sentinel safeguarding the Amazon against environmental crimes.", icon: <Shield className="w-4 h-4" /> },
          { title: "PROTECTED & REFORESTED JUNGLE", desc: "Ecological commitment to preserving the natural heritage of the nation.", icon: <Trees className="w-4 h-4" /> },
          { title: "WEAPONRY & COMBAT READINESS", desc: "Deterrence power, operational readiness, and defense of the realm.", icon: <Swords className="w-4 h-4" /> },
          { title: "UNIT MOTTO", desc: "«Patria, Amazonía y Vida», guiding compass of honor and service.", icon: <HeartHandshake className="w-4 h-4" /> }
        ]
      },
      slide7: {
        badge: "MILITARY DOCTRINE & SPIRIT",
        motto: "«PATRIA, AMAZONÍA Y VIDA»",
        pillars: [
          { title: "PATRIA (HOMELAND)", desc: "Symbolizes our common home, the land that saw us born and for which we fight. The homeland is the legacy of our ancestors and the future of our generations. Defending it is an act of steadfast loyalty." },
          { title: "AMAZONÍA (AMAZON)", desc: "Represents the green heart of Peru, lung of the world, and cradle of ancient cultures. The Amazon is more than territory: it is a natural and spiritual treasure demanding constant care and defense." },
          { title: "VIDA (LIFE)", desc: "Evokes the most sacred existence. Human, animal, and plant life flourishes in the Amazon, and protecting it ensures the continuity of our country, the planet, and humanity." }
        ],
        summaryTitle: "ESSENCE OF THE MOTTO",
        summaryDesc: "«PATRIA, AMAZONÍA Y VIDA» expresses a profound conviction: the Army is at the service of the nation, committed to defending the jungle as the fountain of life, because protecting the Amazon is safeguarding the very essence of Peru."
      },
      slide8: {
        gritoTitle: "WAR CRY OF THE INFANTRY BATTALION PA No. 633",
        line1_label: "BTN INF PA No. 633",
        line1_val: "Amazon, homeland and life.",
        line2_label: "Who are we?",
        line2_val: "Protectors.",
        line3_label: "For the Amazon",
        line3_val: "We give our lives!",
        line4_label: "With courage and decision",
        line4_val: "We protect our nation.",
        line5_label: "Long live Peru!",
        line5_val: "Viva!"
      },
      slide9: {
        badge: "ARMY OF PERU",
        thanks: "THANK YOU!",
        motto: "«PATRIA, AMAZONÍA Y VIDA»",
        description: "Amazon Protection Infantry Battalion No. 633 • United and resolute in safeguarding our national sovereignty."
      }
    },
    qu: {
      slide1: {
        title: "BATALLÓN DE INFANTERÍA DE SELVA DE PROTECCIÓN DE LA AMAZONÍA N° 633",
        subtitle: "WIÑAY KAWSAY CHAYMANTA INSTITUCIONAL WILLAYKUNA",
        paragraphs: [
          "Resolución Ministerial N.° 164-2012/DE/EP nisqawan, 7 p'unchay febrero killapi 2012 watapi, Batallón de Fuerzas Especiales «CAP Ilich Montesinos Quiroz» N.° 613 kamasqa karqan Puno suyupi, Santa Rosa llaqtapi tiyaspa, 6a Brigada de Fuerzas Especiales - III División de Ejército nisqapa ukunpi.",
          "Chaymanta, Resolución del Comandante General del Ejército Nº 00538/COTE/V-1.a nisqawan, 20 p'unchay julio killapi 2015 watapi, Escuadrón Antitanque «Tte. Rufino Albarracín Berríos» N.° 6 wasiman astasqa karqan, Tarata (Tacna) provinciapi, 3a Brigada de Caballería - Tacna nisqapa ukunpi.",
          "2018 watapi, Comando de Operaciones Terrestres kamachisqanwan, kay huñu Tambopata provinciaman, Madre de Dios suyuman astasqa karqan, Fuerte Teniente Acevedo nisqapi tiyaykuspa.",
          "Tukuypi, Resolución Ministerial N.° 00395-2024-DE nisqawan, 26 p'unchay abril killapi 2024 watapi, III División de Ejército huñukuna wakmanta allichasqa karqan, Plan de Estructura y Magnitud de la Fuerza al 2034 nisqapa ñawpaq t'aqanpi. Kay kamachiyninwan, kunan sutinta chaskirqan: Batallón de Infantería de Protección de la Amazonía N.° 633."
        ]
      },
      slide2: {
        title: "CAPITÁN EP ILICH MONTESINOS QUIROZ",
        subtitle: "HUÑUPA PATRONON • MAMALLAQTA HÉROE",
        paragraphs: [
          "La Merced llaqtapi paqarisqa, Chanchamayo provinciapi, Capitán EP Ilich Montesinos Quiroz ancha riqsisqa karqan awqapuri sonqonwan, pusaq kayninwan chaymanta awqakunapa jatun yupaychayninta chaskisqanwan.",
          "13 watayuq kaspa awqa puriy yachayninta qallarirqan Colegio Militar «Elías Aguirre» Chiclayo llaqtapi yaykuspa. Chaymanta, Escuela Militar de Chorrillos «Coronel Francisco Bolognesi» nisqaman yaykurqan, chaymanta lluqsirqan 14 p'unchay diciembre killapi 1999 watapi Subteniente de Ingeniería kaspas, 105.ª Promoción «Cap. Raúl Jiménez Chávez» nisqapa ukunpi.",
          "Hinallataq, 2003 watapi Comando tukuspa llikllachakurqan XLII Curso Regular de Comandos (Comando N.° 35) allin tukusqanrayku."
        ]
      },
      slide3: {
        title: "AWQA MAQANAKUY CHAYMANTA HATUN KAWSAY QUY",
        subtitle: "5 P'UNCHAY OCTUBRE KILLAPI 2010 WATAPI • MONOBAMBA - JAUJA",
        badge1: "KAWSAYNINTA MAMALLAQTAPAQ QURQAN",
        badge2: "22.ª BRIGADA DE INGENIERÍA • VRAEM",
        paragraphs: [
          "5 p'unchay octubre killapi 2010 watapi, 31 watayuq kaspa, 22.ª Brigada de Ingeniería nisqapi llamk'aspa, Capitán EP Montesinos Quiroz contraterrorista llamk'aykunapi llamk'arqan Apurímac, Ene y Mantaro (VRAEM) mayukunapi.",
          "Rondayacu wayq'opi, Monobamba distritopi, Jauja provinciapi (Junín suyu), patrullanqa narcoterrorista suwakunawan tupanarquspas sinchita maqanakurqanku.",
          "Maqanakuy qallariyllanpi ancha k'irisqa kaspapas, Capitán EP Montesinos Quiroz hatun awqa sonqota rikuchirqan, mana qhipaman kutispa patrullanta pusallarqan awqakunata chinkachinankama, umalliqnintapas wañuchispa. Tactical nisqa munayta hunt'aruspa, k'irisqankunarayku kawsayninta qurqan awqa llamk'aypi."
        ]
      },
      slide4: {
        badge: "KAMACHIY WIÑAY KAWSAY",
        title: "ÑAWPAQ UMALLIQKUNA",
        subtitle: "BATALLÓN DE FUERZAS ESPECIALES N° 613 (2015 – 2023)",
        commanders: [
          { grado: "TTE CRL INF", nombre: "E. VALCARCEL V.", periodo: "2015 - 2016", foto: "/assets/divisiones/btn_633_assets/cmdte_valcarcel.jpg" },
          { grado: "TTE CRL INF", nombre: "J. YOPLAC B.", periodo: "2017 - 2018", foto: "/assets/divisiones/btn_633_assets/cmdte_yoplac.jpg" },
          { grado: "TTE CRL INF", nombre: "W. MIRANDA U.", periodo: "2019 – JUL 2020", foto: "/assets/divisiones/btn_633_assets/cmdte_miranda.jpg" },
          { grado: "TTE CRL CAB", nombre: "R. LEVANO B.", periodo: "AGO 2020 – 2021", foto: "/assets/divisiones/btn_633_assets/cmdte_levano.jpg" },
          { grado: "TTE CRL CAB", nombre: "J. BERNUY O.", periodo: "2022 – 2023", foto: "/assets/divisiones/btn_633_assets/cmdte_bernuy.jpg" }
        ]
      },
      slide5: {
        badge: "HUÑUPA UMALLIQNIN",
        title: "BATALLÓN DE INFANTERÍA PA N° 633",
        subtitle: "2ª BRIGADA DE SELVA DE PROTECCIÓN DE LA AMAZONÍA (2024 – 2026)",
        commanders: [
          { grado: "TTE CRL CAB", nombre: "L. BUSTAMANTE P.", periodo: "2024 – 2025", foto: "/assets/divisiones/btn_633_assets/cmdte_bustamante.jpg" },
          { grado: "TTE CRL INF", nombre: "M. HUACAC T.", periodo: "2026", foto: "" }
        ]
      },
      slide6: {
        title: "HUÑUPA SANANPA CHAYMANTA UNANCHAN",
        subtitle: "KAMACHISQA UNANCHAKUNAPA SUT'INCHAYNIN",
        items: [
          { title: "INTIKUNA INTI - TAYTA INTI", desc: "Piruwpa wiñay kawsayninpa, k'anchayninpa chaymanta hatun kayninpa unanchan.", icon: <Sun className="w-4 h-4" /> },
          { title: "KUNAN PACHA YACHAY LLAQTAQ ATIKUY", desc: "Kunan pacha aparatokuna allpa qhawanapaq chaymanta amachanapaq.", icon: <Radio className="w-4 h-4" /> },
          { title: "SACHA SUYUPI INFANTERÍA AWQA", desc: "Qhawaq awqaq, mineríamanta hinaspa mana allin runakunamanta amachaspa.", icon: <Shield className="w-4 h-4" /> },
          { title: "AMACHASQA MALLKI-SACHA SUYU", desc: "Pachamamata waqaychay, mallkikunata kawsarichiy.", icon: <Trees className="w-4 h-4" /> },
          { title: "AWQA ARMAKUNA CHAYMANTA CALLPA", desc: "Mamallaqta defiendey atiy, allin wakichisqa kay.", icon: <Swords className="w-4 h-4" /> },
          { title: "HUÑUPA KAMAY LEWAN", desc: "«Patria, Amazonía y Vida», yupaychaypa k'anchariynin.", icon: <HeartHandshake className="w-4 h-4" /> }
        ]
      },
      slide7: {
        badge: "AWQA YACHAY CHAYMANTA SONQO",
        motto: "«PATRIA, AMAZONÍA Y VIDA»",
        pillars: [
          { title: "PATRIA (MAMALLAQTA)", desc: "Llapa runapa wasintam rikuchin, maypichus paqarirqanchik chay allpatam amachanchik. Ñawpa taytanchikkunapa qillqasqanmi, hamuq runakunapa paqariyninmi. Amachayqa munakuywan hunt'asqa sunqunchikpa rurayninmi." },
          { title: "AMAZONÍA (SACHA SUYU)", desc: "Piruwpa q'omer sonqonmi, teqsi muyupa wayran, ñawpa kawsaykunapa paqariynin. Amazoníaqa manam allpallachu: allin kawsaypa qhapaq kayninmi, yupaychana, amachana sut'imanta." },
          { title: "VIDA (KAWSAY)", desc: "Llapa kawsaymanta aswan santum. Runa, uywa, yura kawsaymi Amazoníapi wiñan, chayta amachayqa suyunchikpa, allpantinpa wiñay kawsaynintam takyachin. Kawsaymi llapa awqa ruwayta pusan." }
        ],
        summaryTitle: "LEMAPA SUNQUN",
        summaryDesc: "«PATRIA, AMAZONÍA Y VIDA» hatun iñiytam rikuchin: Awqaqkunam llaqtanchikpaq llamk'an, sacha suyuta kawsay pukyu hina amachaspa, Amazoníata amachayqa Piruwpa sonqontam amachay."
      },
      slide8: {
        gritoTitle: "BATALLÓN DE INFANTERÍA PA N° 633 AWQA QAPARIYNIN",
        line1_label: "BTN INF PA N° 633",
        line1_val: "Amazonía, mamallaqta chaymanta kawsay.",
        line2_label: "¿Pikunataq kanchik?",
        line2_val: "Amachaqkuna.",
        line3_label: "Amazonía suyupaq",
        line3_val: "¡Kawsayninchikta qunchik!",
        line4_label: "Qullana sonqowan",
        line4_val: "Mamallaqtanchikta amachanchik.",
        line5_label: "¡Kausachun Piruw!",
        line5_val: "¡Kausachun!"
      },
      slide9: {
        badge: "PERÚ MAMALLAQTA AWQAQKUNA",
        thanks: "¡SULLPAYKI!",
        motto: "«PATRIA, AMAZONÍA Y VIDA»",
        description: "Batallón de Infantería de Selva de Protección de la Amazonía N° 633 • Huñusqa chaymanta takyasqa mamallaqtanchik amachaypi."
      }
    }
  };

  const activeContent = content[language] || content.es;

  // Localized Labels
  const labels = {
    closeTitle:
      language === 'en' ? 'Close slides' : language === 'qu' ? "Wichq'ay" : 'Cerrar diapositivas',
    prevTitle:
      language === 'en' ? 'Previous slide' : language === 'qu' ? 'Ñawpaq rapra' : 'Diapositiva anterior',
    nextTitle:
      language === 'en' ? 'Next slide' : language === 'qu' ? 'Qhipaq rapra' : 'Diapositiva siguiente',
  };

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
        {/* Glow de ambientación táctica */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-950/30 via-transparent to-black" />

        {/* Contador flotante discreto */}
        <div className="absolute top-4 left-4 z-30 bg-[#03140A]/85 border border-emerald-500/40 px-3.5 py-1.5 rounded-full text-xs font-black text-emerald-300 tracking-wide flex items-center gap-1.5 backdrop-blur-md shadow-lg pointer-events-none">
          <span className="text-white">{currentIndex + 1}</span>
          <span className="text-emerald-500/60">/</span>
          <span>{total}</span>
        </div>

        {/* Botón flotante de cerrar */}
        {onClose && (
          <button
            onClick={onClose}
            title={labels.closeTitle}
            className="absolute top-4 right-4 z-30 p-2.5 rounded-full bg-[#03140A]/85 hover:bg-red-950/90 border border-emerald-500/40 hover:border-red-500/60 text-slate-300 hover:text-white transition-all shadow-lg touch-active"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* ===== CONTENIDO DINÁMICO SEGÚN LA DIAPOSITIVA ACTIVA ===== */}
        <div className="flex-1 min-h-0 relative z-10 flex flex-col overflow-hidden animate-fade-in key={currentIndex}">
          {/* SLIDE 1 (PDF SLIDE 2): FORMATO EXACTO ESCUDO Y RESEÑA (COMO EL CARD DE DETALLE INSTITUCIONAL) */}
          {currentIndex === 0 && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto kiosk-scroll">
              {/* Columna Izquierda: Escudo Grande Centrado con Glow Radial Táctico */}
              <div className="w-full lg:w-5/12 p-6 lg:p-8 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#062315_0%,_#020b06_75%)] border-b lg:border-b-0 lg:border-r border-emerald-500/30 relative overflow-hidden flex-shrink-0">
                <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center">
                  <img
                    src={unitEscudo || '/assets/divisiones/btn_633_assets/escudo_633.jpg'}
                    alt="Escudo Oficial"
                    className="max-w-full max-h-full object-contain drop-shadow-[0_0_35px_rgba(16,185,129,0.5)] animate-fade-in"
                  />
                </div>
              </div>

              {/* Columna Derecha: Título en Blanco Puro, Subtítulo Verde Esmeralda y Párrafos en Texto Blanco de Alto Contraste */}
              <div className="w-full lg:w-7/12 p-6 lg:p-8 flex flex-col justify-center overflow-y-auto kiosk-scroll bg-[#020B06]">
                <div>
                  <h2 className="text-2xl md:text-3xl lg:text-[28px] font-black text-white mb-3 leading-tight tracking-tight uppercase">
                    {activeContent.slide1.title}
                  </h2>
                  <div className="text-xs md:text-sm font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                    <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>{activeContent.slide1.subtitle}</span>
                  </div>
                  <div className="space-y-4">
                    {activeContent.slide1.paragraphs.map((p, idx) => (
                      <p key={idx} className="text-slate-100 text-sm md:text-[15px] leading-relaxed font-normal text-justify">
                        {p}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 2 (PDF SLIDE 3): PATRONO CAP EP ILICH MONTESINOS QUIROZ */}
          {currentIndex === 1 && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto kiosk-scroll">
              <div className="w-full lg:w-5/12 p-6 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#062315_0%,_#020b06_75%)] border-b lg:border-b-0 lg:border-r border-emerald-500/30 relative flex-shrink-0">
                <div className="relative w-48 h-64 md:w-56 md:h-72 rounded-2xl overflow-hidden border-2 border-emerald-400/60 shadow-[0_0_35px_rgba(16,185,129,0.35)]">
                  <img
                    src="/assets/divisiones/btn_633_assets/patrono_ilich_montesinos.jpg"
                    alt="Capitán EP Ilich Montesinos Quiroz"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#020B06] via-[#020B06]/90 to-transparent p-2 text-center">
                    <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">
                      COMANDO N.° 35 • PROMOCIÓN 1999
                    </span>
                  </div>
                </div>
              </div>

              <div className="w-full lg:w-7/12 p-6 lg:p-8 flex flex-col justify-center overflow-y-auto kiosk-scroll bg-[#020B06]">
                <h2 className="text-2xl md:text-3xl lg:text-[28px] font-black text-white mb-2 leading-tight uppercase tracking-tight">
                  {activeContent.slide2.title}
                </h2>
                <div className="text-xs md:text-sm font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                  <Award className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>{activeContent.slide2.subtitle}</span>
                </div>
                <div className="space-y-4">
                  {activeContent.slide2.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-slate-100 text-sm md:text-[15px] leading-relaxed font-normal text-justify">
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 3 (PDF SLIDE 4): ACCIÓN HEROICA EN EL VRAEM */}
          {currentIndex === 2 && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto kiosk-scroll">
              <div className="w-full lg:w-5/12 p-6 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#062315_0%,_#020b06_75%)] border-b lg:border-b-0 lg:border-r border-emerald-500/30 relative flex-shrink-0">
                <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center">
                  <img
                    src={unitEscudo || '/assets/divisiones/btn_633_assets/escudo_633.jpg'}
                    alt="Escudo de la Unidad"
                    className="max-w-full max-h-full object-contain drop-shadow-[0_0_35px_rgba(16,185,129,0.5)] animate-fade-in"
                  />
                </div>
              </div>

              <div className="w-full lg:w-7/12 p-6 lg:p-8 flex flex-col justify-center overflow-y-auto kiosk-scroll bg-[#020B06]">
                <h2 className="text-2xl md:text-3xl lg:text-[28px] font-black text-white mb-2 leading-tight uppercase tracking-tight">
                  {activeContent.slide3.title}
                </h2>
                <div className="text-xs md:text-sm font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                  <Shield className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>{activeContent.slide3.subtitle}</span>
                </div>
                <div className="space-y-4">
                  {activeContent.slide3.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-slate-100 text-sm md:text-[15px] leading-relaxed font-normal text-justify">
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 4 (PDF SLIDE 5): GALERÍA EX COMANDANTES BTN FFEE N° 613 */}
          {currentIndex === 3 && (
            <div className="flex-1 p-6 md:p-8 bg-[#020B06] overflow-y-auto kiosk-scroll flex flex-col justify-center">
              <div className="text-center mb-6">
                <span className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block mb-1.5">
                  {activeContent.slide4.badge}
                </span>
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-white uppercase tracking-tight">
                  {activeContent.slide4.title}
                </h2>
                <p className="text-xs md:text-sm text-emerald-400 font-extrabold mt-1 uppercase tracking-wider">
                  {activeContent.slide4.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4 max-w-5xl mx-auto w-full">
                {activeContent.slide4.commanders.map((cmdte, idx) => (
                  <div
                    key={idx}
                    className="bg-[#04140B]/90 border border-emerald-500/30 hover:border-emerald-400 rounded-2xl p-2.5 flex flex-col items-center text-center shadow-xl group hover:scale-105 transition-all"
                  >
                    <div className="w-24 h-32 md:w-28 md:h-36 rounded-xl overflow-hidden border border-emerald-400/50 mb-2 shadow-inner bg-[#020B06] flex-shrink-0">
                      <img src={cmdte.foto} alt={cmdte.nombre} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    </div>
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider mb-0.5">
                      {cmdte.grado}
                    </span>
                    <h4 className="text-[11px] md:text-xs font-black text-white leading-tight mb-1">
                      {cmdte.nombre}
                    </h4>
                    <span className="bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[9px] font-extrabold px-2 py-0.5 rounded-full mt-auto">
                      {cmdte.periodo}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SLIDE 5 (PDF SLIDE 6): GALERÍA DE COMANDANTES BTN INF PA N° 633 */}
          {currentIndex === 4 && (
            <div className="flex-1 p-6 md:p-8 bg-[#020B06] overflow-y-auto kiosk-scroll flex flex-col justify-center">
              <div className="text-center mb-8">
                <span className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block mb-1.5">
                  {activeContent.slide5.badge}
                </span>
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-white uppercase tracking-tight">
                  {activeContent.slide5.title}
                </h2>
                <p className="text-xs md:text-sm text-emerald-400 font-extrabold mt-1 uppercase tracking-wider">
                  {activeContent.slide5.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto w-full">
                {activeContent.slide5.commanders.map((cmdte, idx) => (
                  <div
                    key={idx}
                    className="bg-[#04140B]/90 border-2 border-emerald-500/40 hover:border-emerald-300 rounded-3xl p-5 flex flex-col items-center text-center shadow-2xl group hover:scale-105 transition-all"
                  >
                    <div className="w-32 h-44 rounded-2xl overflow-hidden border-2 border-emerald-400/50 mb-3 shadow-inner bg-[#020B06] flex-shrink-0">
                      {cmdte.foto ? (
                        <img src={cmdte.foto} alt={cmdte.nombre} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#020B06] p-2">
                          <Shield className="w-12 h-12 text-emerald-400/60 mb-1" />
                          <span className="text-[9px] text-slate-300 uppercase font-bold">Comando</span>
                        </div>
                      )}
                    </div>
                    <span className="text-xs font-black text-emerald-400 uppercase tracking-wider mb-0.5">
                      {cmdte.grado}
                    </span>
                    <h4 className="text-sm md:text-base font-black text-white leading-tight mb-2">
                      {cmdte.nombre}
                    </h4>
                    <span className="bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 text-[10px] md:text-xs font-black px-3 py-1 rounded-full shadow-inner">
                      {cmdte.periodo}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SLIDE 6 (PDF SLIDE 7): HERÁLDICA Y SIMBOLOGÍA DEL BATALLÓN */}
          {currentIndex === 5 && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto kiosk-scroll">
              <div className="w-full lg:w-5/12 p-6 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#062315_0%,_#020b06_75%)] border-b lg:border-b-0 lg:border-r border-emerald-500/30 relative flex-shrink-0">
                <div className="relative w-56 h-56 md:w-68 md:h-68 flex items-center justify-center">
                  <img
                    src="/assets/divisiones/btn_633_assets/escudo_heraldica.jpg"
                    alt="Heráldica BIS PA N° 633"
                    className="max-w-full max-h-full object-contain drop-shadow-[0_0_35px_rgba(16,185,129,0.4)]"
                  />
                </div>
                <span className="mt-3 bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
                  EMBLEMA OFICIAL DE LA UNIDAD
                </span>
              </div>

              <div className="w-full lg:w-7/12 p-6 lg:p-8 flex flex-col justify-center overflow-y-auto kiosk-scroll bg-[#020B06]">
                <h2 className="text-2xl md:text-3xl lg:text-[28px] font-black text-white mb-2 leading-tight uppercase tracking-tight">
                  {activeContent.slide6.title}
                </h2>
                <div className="text-xs md:text-sm font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                  <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>{activeContent.slide6.subtitle}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {activeContent.slide6.items.map((item, idx) => (
                    <div key={idx} className="bg-[#04140B]/90 border border-emerald-500/30 p-2.5 rounded-xl flex items-start gap-2.5 shadow-md">
                      <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-400/50 flex items-center justify-center text-emerald-400 flex-shrink-0 mt-0.5">
                        {item.icon}
                      </div>
                      <div>
                        <h5 className="text-[11px] font-black text-white leading-tight uppercase">
                          {item.title}
                        </h5>
                        <p className="text-[10px] text-slate-100 mt-0.5 leading-snug">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 7 (PDF SLIDE 8): LEMA INSTITUCIONAL «PATRIA, AMAZONÍA Y VIDA» */}
          {currentIndex === 6 && (
            <div className="flex-1 p-6 md:p-8 bg-[#020B06] overflow-y-auto kiosk-scroll flex flex-col justify-center">
              <div className="max-w-5xl mx-auto w-full">
                <div className="text-center mb-6">
                  <span className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block mb-1.5">
                    {activeContent.slide7.badge}
                  </span>
                  <h2 className="text-2xl md:text-4xl font-black text-white uppercase tracking-wide">
                    {activeContent.slide7.motto}
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 mb-3">
                  {activeContent.slide7.pillars.map((pillar, idx) => (
                    <div key={idx} className="bg-[#04140B]/90 border border-emerald-500/30 rounded-2xl p-4 shadow-xl flex flex-col">
                      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-emerald-500/20">
                        <span className="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-xs font-black text-emerald-300">
                          {idx + 1}
                        </span>
                        <h4 className="text-sm font-black text-emerald-300 uppercase tracking-wider">
                          {pillar.title}
                        </h4>
                      </div>
                      <p className="text-slate-100 text-xs md:text-sm leading-relaxed text-justify">
                        {pillar.desc}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Conclusión del Lema */}
                <div className="bg-[#03170D] border-2 border-emerald-400/50 rounded-2xl p-4 text-center shadow-2xl">
                  <p className="text-slate-100 text-xs md:text-[13px] leading-relaxed max-w-4xl mx-auto">
                    {activeContent.slide7.summaryDesc}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 8 (PDF SLIDE 9): GRITO DE GUERRA DEL BATALLÓN */}
          {currentIndex === 7 && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto kiosk-scroll bg-[#020B06]">
              {/* Columna Izquierda: Escudo de la Unidad */}
              <div className="w-full lg:w-5/12 p-6 lg:p-8 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#062315_0%,_#020b06_75%)] border-b lg:border-b-0 lg:border-r border-emerald-500/30 relative overflow-hidden flex-shrink-0">
                <div className="relative w-52 h-52 md:w-72 md:h-72 flex items-center justify-center">
                  <img
                    src={unitEscudo || '/assets/divisiones/btn_633_assets/escudo_633.jpg'}
                    alt="Escudo de la Unidad"
                    className="max-w-full max-h-full object-contain drop-shadow-[0_0_35px_rgba(16,185,129,0.5)] animate-fade-in"
                  />
                </div>
              </div>

              {/* Columna Derecha: Contenido exacto de la imagen en texto blanco sobre fondo negro */}
              <div className="w-full lg:w-7/12 p-6 lg:p-12 flex flex-col justify-center overflow-y-auto kiosk-scroll bg-[#020B06]">
                <div className="max-w-2xl mx-auto w-full">
                  {/* Título de la imagen subrayado */}
                  <h2 className="text-lg md:text-2xl font-black text-white uppercase tracking-wide border-b-2 border-white pb-3 mb-8 text-center lg:text-left">
                    {activeContent.slide8.gritoTitle}
                  </h2>

                  {/* Versos del Grito de Guerra */}
                  <div className="space-y-6 text-white">
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4 text-base md:text-xl">
                      <span className="font-extrabold tracking-wide text-white whitespace-nowrap min-w-[210px]">
                        {activeContent.slide8.line1_label} :
                      </span>
                      <span className="font-bold text-slate-100">
                        {activeContent.slide8.line1_val}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4 text-base md:text-xl">
                      <span className="font-extrabold tracking-wide text-white whitespace-nowrap min-w-[210px]">
                        {activeContent.slide8.line2_label} :
                      </span>
                      <span className="font-bold text-slate-100">
                        {activeContent.slide8.line2_val}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4 text-base md:text-xl">
                      <span className="font-extrabold tracking-wide text-white whitespace-nowrap min-w-[210px]">
                        {activeContent.slide8.line3_label} :
                      </span>
                      <span className="font-bold text-slate-100">
                        {activeContent.slide8.line3_val}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4 text-base md:text-xl">
                      <span className="font-extrabold tracking-wide text-white whitespace-nowrap min-w-[210px]">
                        {activeContent.slide8.line4_label} :
                      </span>
                      <span className="font-bold text-slate-100">
                        {activeContent.slide8.line4_val}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4 text-base md:text-xl">
                      <span className="font-extrabold tracking-wide text-white whitespace-nowrap min-w-[210px]">
                        {activeContent.slide8.line5_label} :
                      </span>
                      <span className="font-bold text-slate-100">
                        {activeContent.slide8.line5_val}
                      </span>
                    </div>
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
          className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 w-11 h-11 md:w-14 md:h-14 rounded-full bg-[#03140A]/90 hover:bg-emerald-600 border-2 border-emerald-400/60 hover:border-emerald-300 text-emerald-300 hover:text-slate-950 backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.8)] flex items-center justify-center transition-all hover:scale-110 active:scale-95 touch-active z-30 group"
        >
          <ChevronLeft className="w-6 h-6 md:w-8 md:h-8 group-hover:-translate-x-0.5 transition-transform" />
        </button>

        {/* Botón Flecha Derecha (Siguiente) */}
        <button
          onClick={goToNext}
          title={labels.nextTitle}
          className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 w-11 h-11 md:w-14 md:h-14 rounded-full bg-[#03140A]/90 hover:bg-emerald-600 border-2 border-emerald-400/60 hover:border-emerald-300 text-emerald-300 hover:text-slate-950 backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.8)] flex items-center justify-center transition-all hover:scale-110 active:scale-95 touch-active z-30 group"
        >
          <ChevronRight className="w-6 h-6 md:w-8 md:h-8 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
};
