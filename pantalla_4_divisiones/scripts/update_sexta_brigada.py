import json

# Script to update SextaBrigadaSlideViewer.tsx, divisiones.json, and unit_database.json

tsx_path = r'c:\Proyectos\Interactivo\mvp_ejercito\pantalla_4_divisiones\src\components\SextaBrigadaSlideViewer.tsx'

tsx_content = """import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Shield,
  FileText,
  Award,
  Flame,
  Zap,
  Sun,
  Mountain,
  Compass,
  Volume2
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

export const SextaBrigadaSlideViewer: React.FC<UnitSlideViewerProps> = ({
  unitEscudo,
  onClose,
}) => {
  const { language } = useI18n();
  const [currentIndex, setCurrentIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // 11 diapositivas completas con 100% texto literal de los slides oficiales:
  // Slide 1: Reseña Histórica Parte I (1974 - 2010 • Puntos A, B, C, D, E 1-5) [PDF 2]
  // Slide 2: Reseña Histórica Parte II (2010 - 2018 • Puntos E 6-14, F, G 1-6) [PDF 3]
  // Slide 3: Reseña Histórica Parte III (2018 - 2024 • Puntos G 7-14, H) [PDF 4]
  // Slide 4: Ex Comandantes 1976 – 1983 [PDF 5]
  // Slide 5: Ex Comandantes 1985 – 1990 [PDF 6]
  // Slide 6: Ex Comandantes 1991 – 1999 [PDF 7]
  // Slide 7: Ex Comandantes 2010 – 2016 [PDF 8]
  // Slide 8: Ex Comandantes 2017 – 2026 [PDF 9 y 10]
  // Slide 9: Heráldica y Simbología del Escudo [PDF 11]
  // Slide 10: Lema Oficial y Doctrina «Siempre Listos, Venceremos» [PDF 11 y 12]
  // Slide 11: Grito de Guerra «Orugas al Sur, Invencibles» [PDF 12]
  const total = 11;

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

  // Contenido localizado para la 6ª Brigada Blindada
  const content = {
    es: {
      slide1: {
        badge: "RESEÑA HISTÓRICA OFICIAL • PARTE I (1974 – 2010)",
        title: "SEXTA BRIGADA BLINDADA «LOS BLINDADOS DEL SUR»",
        subtitle: "CREACIÓN, ACTIVACIÓN Y REACTIVACIÓN INSTITUCIONAL",
        items: [
          {
            letter: "A",
            text: "La Sexta Brigada Blindada, se crea con la denominación de Sexta División Blindada, iniciando su organización en agosto de 1974 hasta Diciembre de 1975 en base a las Unidades procedentes de las ciudades de Lima, Ilo y Tacna."
          },
          {
            letter: "B",
            text: "El 1º de enero de 1976 se activó la 6a División Blindada, creándose el Cuartel General con la llegada de sus elementos correspondientes."
          },
          {
            letter: "C",
            text: "El 31 de diciembre del 2002, con Decreto Supremo N° 027 DE/EP del 18 de diciembre del 2002, Artículo 4º, se desactiva la Sexta División Blindada."
          },
          {
            letter: "D",
            text: "El 1º de Enero del 2003, el BTq N° 213 y GAAAé N° 501 de la Sexta División Blindada, se constituyen a la 3a Brigada Blindada – Moquegua, y el BTQ N° 212 y BIB N° 45 a la 18a Brigada Blindada – Lima; de acuerdo al Decreto Supremo N° 027 DE/EP del 18 Diciembre del 2002, Artículo 5°; quedando desactivados el EMB, BING C/B N° 6, BS N° 6, Cía AT, Cía Com N° 6, Cía Cmdo N° 6 y la Cía PM N° 6."
          },
          {
            letter: "E",
            text: "El 1º Enero del 2010, el Señor Rafael REY REY, siendo Ministro de Defensa y Señor General de Ejército Otto Napoleón GUIBOVICH ARTEAGA, como Comandante General del Ejército; con Resolución Ministerial Nº 1270–2009/DE/EP del 23 de noviembre del 2009, se reactiva la Sexta Brigada Blindada en la RMS, Conformada por las Unidades y Dependencias siguientes:"
          }
        ],
        unitsTitle: "Unidades y Dependencias de la Reactivación (1 a 5):",
        units: [
          "1. Cuartel General de la 6a Brigada Blindada.",
          "2. Batallón de Infantería Blindada Nº 45.",
          "3. Batallón de Tanques Nº 212.",
          "4. Batallón de Tanques Nº 213.",
          "5. Grupo Artillería Antiaérea Nº 501."
        ]
      },
      slide2: {
        badge: "RESEÑA HISTÓRICA OFICIAL • PARTE II (2010 – 2018)",
        title: "SEXTA BRIGADA BLINDADA «LOS BLINDADOS DEL SUR»",
        subtitle: "ESTRUCTURA DE REACTIVACIÓN Y REORGANIZACIÓN TÁCTICA",
        unitsTitle: "Continuación Punto E — Unidades y Dependencias (6 a 14):",
        units: [
          "6. Batallón de Ingeniería de Combate Blindado Nº 6.",
          "7. Batallón de Servicios Nº 6.",
          "8. Compañía Comando Nº 6.",
          "9. Compañía Policía Militar Nº 6.",
          "10. Compañía Especial de Comandos Nº 6.",
          "11. Compañía Comunicaciones Nº 6.",
          "12. Banda de Músicos Nº 62.",
          "13. CETPRO 6a Brigada Blindada.",
          "14. Batallón de Infantería Mecanizado N° 13."
        ],
        items: [
          {
            letter: "F",
            text: "El 21 de febrero del 2012 el Batallón de Tanques N° 212 y Batallón de Infantería Blindada “Concepción” N° 45, retornaron a las Sexta Brigada Blindada después de un largo periodo en la 18a Brigada Blindada – RIMAC-LIMA."
          },
          {
            letter: "G",
            text: "El 01 de agosto del 2018 se da cumplimiento a la Resolución N° 743 CGE/DIPLANE del 28 de diciembre del 2016, se constituyen las siguientes Unidades a la 6a Brigada Blindada acantonada en el Fuerte Arica; Grupo de Artillería de Campaña “MARISCAL ELOY G. URETA” N° 113 y el Regimiento de Caballería Blindado “CRL VASQUEZ SILVA ESNAIDER” N° 17, actualmente se cuenta con la organización de las Unidades y dependencias siguientes:"
          }
        ],
        unitsGTitle: "Organización de Unidades y Dependencias (1 a 6):",
        unitsG: [
          "1. Cuartel General de la 6a Brigada Blindada.",
          "2. Regimiento de Caballería Blindado N° 17.",
          "3. Batallón de Infantería Blindada Nº 45.",
          "4. Batallón de Tanques Nº 212.",
          "5. Batallón de Tanques Nº 213.",
          "6. Grupo Artillería Antiaérea Nº 501."
        ]
      },
      slide3: {
        badge: "RESEÑA HISTÓRICA OFICIAL • PARTE III (2018 – 2024)",
        title: "SEXTA BRIGADA BLINDADA «LOS BLINDADOS DEL SUR»",
        subtitle: "ORGANIZACIÓN OPERATIVA Y REASIGNACIÓN DE ARTILLERÍA",
        unitsTitle: "Continuación Punto G — Organización de Unidades y Dependencias (7 a 14):",
        units: [
          "7. Batallón de Ingeniería de Combate Blindado Nº 6.",
          "8. Batallón de Servicios Nº 6.",
          "9. Compañía Comando Nº 6.",
          "10. Compañía Comunicaciones Nº 6.",
          "11. Compañía Policía Militar Nº 6.",
          "12. Banda de Músicos Nº 62.",
          "13. CETPRO 6a Brigada Blindada.",
          "14. Batallón de Infantería Mecanizado N° 13."
        ],
        items: [
          {
            letter: "H",
            text: "El 15 de febrero del 2024, bajo resolución Ministerial, el Grupo de Artillería de Campaña “Mariscal Eloy G. Ureta” N° 113, es asignado a la Tercera Brigada de Caballería – que se encuentra ubicada en la Ciudad de Tacna."
          }
        ],
        conclusionBadge: "DOCTRINA Y TRADICIÓN DE COMBATE",
        conclusionText: "La Sexta Brigada Blindada se erige como el escudo de acero de la frontera sur, manteniendo su poder de combate, listeza y disciplina acorazada bajo el lema sagrado «Siempre Listos, Venceremos»."
      },
      slide4: {
        badge: "HISTORIAL DE COMANDO • 1976 A 1983",
        title: "GALERÍA DE EX COMANDANTES GENERALES",
        subtitle: "6ª BRIGADA BLINDADA • LOS BLINDADOS DEL SUR",
        commanders: [
          { grado: "GRAL BRIG", nombre: "C. DE VINATEA A.", periodo: "1976", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_1_c_de_vinatea_a.jpg" },
          { grado: "GRAL BRIG", nombre: "R. ORJEDA C.", periodo: "1978", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_2_r_orjeda_c.jpg" },
          { grado: "GRAL BRIG", nombre: "M. JIMENEZ R.", periodo: "1980", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_3_m_jimenez_r.jpg" },
          { grado: "GRAL BRIG", nombre: "R. BRICEÑO Z.", periodo: "1982", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_4_r_briceno_z.jpg" },
          { grado: "GRAL BRIG", nombre: "J. ZEGARRA D.", periodo: "1983", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_5_j_zegarra_d.jpg" }
        ]
      },
      slide5: {
        badge: "HISTORIAL DE COMANDO • 1985 A 1990",
        title: "GALERÍA DE EX COMANDANTES GENERALES",
        subtitle: "6ª BRIGADA BLINDADA • LOS BLINDADOS DEL SUR",
        commanders: [
          { grado: "GRAL BRIG", nombre: "P. VILLANUEVA V.", periodo: "1985", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_1_p_villanueva_v.jpg" },
          { grado: "GRAL BRIG", nombre: "R. BENAVIDES U.", periodo: "1986", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_2_r_benavides_u.jpg" },
          { grado: "GRAL BRIG", nombre: "F. SANCHEZ A.", periodo: "1987", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_3_f_sanchez_a.jpg" },
          { grado: "GRAL BRIG", nombre: "R. ROBLES E.", periodo: "1989", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_4_r_robles_e.jpg" },
          { grado: "GRAL BRIG", nombre: "J. PICON A.", periodo: "1990", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_5_j_picon_a.jpg" }
        ]
      },
      slide6: {
        badge: "HISTORIAL DE COMANDO • 1991 A 1999",
        title: "GALERÍA DE EX COMANDANTES GENERALES",
        subtitle: "6ª BRIGADA BLINDADA • LOS BLINDADOS DEL SUR",
        commanders: [
          { grado: "GRAL BRIG", nombre: "F. NEYRA G.", periodo: "1991", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_1_f_neyra_g.jpg" },
          { grado: "GRAL BRIG", nombre: "P. CORREA F.", periodo: "1994", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_2_p_correa_f.jpg" },
          { grado: "GRAL BRIG", nombre: "W. CALLE G.", periodo: "1996", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_3_w_calle_g.jpg" },
          { grado: "GRAL BRIG", nombre: "V. OLIVARI A.", periodo: "1998", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_4_v_olivari_a.jpg" },
          { grado: "GRAL BRIG", nombre: "V. PALACIOS L.", periodo: "1999", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_5_v_palacios_l.jpg" }
        ]
      },
      slide7: {
        badge: "HISTORIAL DE COMANDO • 2010 A 2016",
        title: "GALERÍA DE EX COMANDANTES GENERALES",
        subtitle: "6ª BRIGADA BLINDADA • LOS BLINDADOS DEL SUR",
        commanders: [
          { grado: "CRL EP", nombre: "L. AGUILAR A.", periodo: "2010", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_1_l_aguilar_a.jpg" },
          { grado: "CRL EP", nombre: "M. VALVERDE N.", periodo: "2011", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_2_m_valverde_n.jpg" },
          { grado: "GRAL BRIG", nombre: "O. RETO O.", periodo: "2012", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_3_o_reto_o.jpg" },
          { grado: "GRAL BRIG", nombre: "A. TORRICO L.", periodo: "2014", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_4_a_torrico_l.jpg" },
          { grado: "GRAL BRIG", nombre: "O. VARGAS O.", periodo: "2016", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_5_o_vargas_o.jpg" }
        ]
      },
      slide8: {
        badge: "HISTORIAL DE COMANDO • 2017 A 2026",
        title: "GALERÍA DE EX COMANDANTES GENERALES",
        subtitle: "6ª BRIGADA BLINDADA • LOS BLINDADOS DEL SUR",
        commanders: [
          { grado: "GRAL BRIG", nombre: "M. DE LA VEGA P.", periodo: "2017", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_1_m_de_la_vega_p.jpg" },
          { grado: "GRAL BRIG", nombre: "J. LEÓN R.", periodo: "2018", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_2_j_leon_r.jpg" },
          { grado: "GRAL BRIG", nombre: "L. RIVERA P.", periodo: "2020", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_3_l_rivera_p.jpg" },
          { grado: "GRAL BRIG", nombre: "C. ORREGO A.", periodo: "2022", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_4_c_orrego_a.jpg" },
          { grado: "GRAL BRIG", nombre: "E. ALCALDE M.", periodo: "2024", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_5_e_alcalde_m.jpg" },
          { grado: "GRAL BRIG", nombre: "N. BALLESTEROS R.", periodo: "2026", foto: "/assets/divisiones/6a_brig_blin/cmdte_p10_1_n_ballesteros_r.jpg" }
        ]
      },
      slide9: {
        badge: "HERÁLDICA Y SIMBOLOGÍA INSTITUCIONAL",
        title: "ESCUDO DE LA SEXTA BRIGADA BLINDADA",
        subtitle: "SIGNIFICADO DE LOS ELEMENTOS EMBLEMÁTICOS DEL EMBLEMA ACORAZADO",
        items: [
          {
            title: "SOL RADIANTE",
            tag: "EL SOL DEL PERÚ Y SOBERANÍA",
            desc: "Simboliza el sol de nuestro Perú y sus rayos resplandecientes sobre el suelo patrio, iluminando los cerros que caracterizan el teatro de operaciones del sur.",
            icon: <Sun className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "LÍNEAS DE CERROS",
            tag: "GEOGRAFÍA Y AGRESTIDAD DESÉRTICA",
            desc: "Simboliza la zona árida, desértica y quebrada en la cual se despliega y opera la Gran Unidad en el departamento de Tacna.",
            icon: <Mountain className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "EL TANQUE T-55",
            tag: "PODER DE FUEGO Y CHOQUE ACORAZADO",
            desc: "Representa el vehículo de combate blindado principal dotado de gran potencia destructiva, coraza y maniobra táctica arrolladora.",
            icon: <Shield className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "SEXTA BRIGADA",
            tag: "IDENTIDAD Y NÚMERO ORGÁNICO",
            desc: "Representa el número y denominación histórica de la Gran Unidad de combate como baluarte acorazado de la Patria.",
            icon: <Award className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "SIEMPRE LISTOS, VENCEREMOS",
            tag: "LEMA OFICIAL Y LISTEZA COMBATIVA",
            desc: "Proclama que la 6ª Brigada Blindada se encuentra en permanente condición de actuar con rapidez, contundencia y espíritu de victoria.",
            icon: <Zap className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "LÍNEA DE FRONTERA CON CHILE",
            tag: "RESPONSABILIDAD Y DEFENSA NACIONAL",
            desc: "Abarca desde las cumbres andinas hasta el litoral marítimo, simbolizando la franja territorial custodiada con celo y honor.",
            icon: <Compass className="w-5 h-5 text-emerald-400" />
          }
        ]
      },
      slide10: {
        badge: "DOCTRINA Y MÍSTICA MILITAR",
        title: "«SIEMPRE LISTOS, VENCEREMOS»",
        subtitle: "LEMA OFICIAL DE LA SEXTA BRIGADA BLINDADA",
        pillars: [
          {
            num: "01",
            title: "LISTEZA",
            tag: "ALERTA PERMANENTE Y RAPIDEZ",
            desc: "Representa la capacidad operativa de reaccionar de forma inmediata y contundente ante cualquier contingencia, garantizando la inviolabilidad del territorio patrio en todo momento.",
            icon: <Zap className="w-5 h-5 text-emerald-300" />
          },
          {
            num: "02",
            title: "POTENCIA",
            tag: "FUERZA BLINDADA Y CHOQUE",
            desc: "Sintetiza la combinación indomable de blindaje, movilidad todoterreno y potencia de fuego de los carros de combate y vehículos de infantería mecanizada que arrollan en el combate.",
            icon: <Flame className="w-5 h-5 text-emerald-300" />
          },
          {
            num: "03",
            title: "VICTORIA",
            tag: "DETERMINACIÓN Y PATRIOTISMO",
            desc: "Encarna la vocación irrenunciable de vencer en el cumplimiento de la misión encomendada por la Nación, manteniendo siempre en alto el honor de las armas del Ejército del Perú.",
            icon: <Shield className="w-5 h-5 text-emerald-300" />
          }
        ],
        summaryTitle: "SENTIDO Y ESPÍRITU DOCTRINARIO",
        summaryDesc: "«SIEMPRE LISTOS, VENCEREMOS» sintetiza el temple inquebrantable de los tanquistas y combatientes de la 6ª Brigada Blindada: disciplina férrea, espíritu de cuerpo acorazado y entrega absoluta a la soberanía del Perú."
      },
      slide11: {
        badge: "TRADICIÓN Y MÍSTICA DE COMBATE",
        title: "GRITO DE GUERRA",
        subtitle: "SEXTA BRIGADA BLINDADA • LOS BLINDADOS DEL SUR",
        clamorBadge: "¡ORUGAS AL SUR, INVENCIBLES!",
        lines: [
          { q: "¿SEXTA?", a: "¡BRIGADA!" },
          { q: "¿BRIGADA?", a: "¡BLINDADA!" },
          { q: "¿NUESTRO LEMA?", a: "¡VENCEREMOS!" },
          { q: "¿CÓMO ESTAMOS?", a: "¡SIEMPRE LISTOS!" },
          { q: "¿ORUGAS?", a: "¡AL SUR!" },
          { q: "¿EN EL SUR?", a: "¡INVENCIBLES!" },
          { q: "¡VIVA EL PERÚ!", a: "¡VIVA!" }
        ]
      }
    },
    en: {
      slide1: {
        badge: "OFFICIAL HISTORICAL SUMMARY • PART I (1974 – 2010)",
        title: "SIXTH ARMORED BRIGADE «LOS BLINDADOS DEL SUR»",
        subtitle: "CREATION, ACTIVATION AND INSTITUTIONAL REACTIVATION",
        items: [
          {
            letter: "A",
            text: "The Sixth Armored Brigade was created under the name of Sixth Armored Division, beginning its organization in August 1974 until December 1975 based on units originating from Lima, Ilo, and Tacna."
          },
          {
            letter: "B",
            text: "On January 1, 1976, the 6th Armored Division was activated, establishing the General Headquarters with the arrival of its corresponding elements."
          },
          {
            letter: "C",
            text: "On December 31, 2002, by Supreme Decree No. 027 DE/EP dated December 18, 2002, Article 4, the Sixth Armored Division was deactivated."
          },
          {
            letter: "D",
            text: "On January 1, 2003, Tank Battalion No. 213 and Anti-Aircraft Artillery Group No. 501 were assigned to the 3rd Armored Brigade – Moquegua, and Tank Battalion No. 212 and Armored Infantry Battalion No. 45 to the 18th Armored Brigade – Lima, pursuant to Supreme Decree No. 027 DE/EP dated December 18, 2002, Article 5; deactivating EMB, Combat Engineer Battalion No. 6, Service Battalion No. 6, Anti-Tank Company, Signal Company No. 6, Headquarters Company No. 6, and Military Police Company No. 6."
          },
          {
            letter: "E",
            text: "On January 1, 2010, under Defense Minister Rafael REY REY and Commanding General of the Army General Otto Napoleón GUIBOVICH ARTEAGA; through Ministerial Resolution No. 1270–2009/DE/EP dated November 23, 2009, the Sixth Armored Brigade was reactivated in the Southern Military Region, composed of the following units and dependencies:"
          }
        ],
        unitsTitle: "Units and Dependencies of the Reactivation (1 to 5):",
        units: [
          "1. General Headquarters of the 6th Armored Brigade.",
          "2. Armored Infantry Battalion No. 45.",
          "3. Tank Battalion No. 212.",
          "4. Tank Battalion No. 213.",
          "5. Anti-Aircraft Artillery Group No. 501."
        ]
      },
      slide2: {
        badge: "OFFICIAL HISTORICAL SUMMARY • PART II (2010 – 2018)",
        title: "SIXTH ARMORED BRIGADE «LOS BLINDADOS DEL SUR»",
        subtitle: "REACTIVATION STRUCTURE AND TACTICAL REORGANIZATION",
        unitsTitle: "Continuation of Item E — Units and Dependencies (6 to 14):",
        units: [
          "6. Armored Combat Engineer Battalion No. 6.",
          "7. Service Battalion No. 6.",
          "8. Headquarters Company No. 6.",
          "9. Military Police Company No. 6.",
          "10. Special Commando Company No. 6.",
          "11. Signal Company No. 6.",
          "12. Military Band No. 62.",
          "13. CETPRO 6th Armored Brigade.",
          "14. Mechanized Infantry Battalion No. 13."
        ],
        items: [
          {
            letter: "F",
            text: "On February 21, 2012, Tank Battalion No. 212 and Armored Infantry Battalion “Concepción” No. 45 returned to the Sixth Armored Brigade after an extensive deployment in the 18th Armored Brigade – RIMAC-LIMA."
          },
          {
            letter: "G",
            text: "On August 1, 2018, in compliance with Resolution No. 743 CGE/DIPLANE dated December 28, 2016, Field Artillery Group “MARISCAL ELOY G. URETA” No. 113 and Armored Cavalry Regiment “CRL VASQUEZ SILVA ESNAIDER” No. 17 were incorporated into the 6th Armored Brigade garrisoned at Fuerte Arica; currently maintaining the following organizational structure:"
          }
        ],
        unitsGTitle: "Current Units and Dependencies (1 to 6):",
        unitsG: [
          "1. General Headquarters of the 6th Armored Brigade.",
          "2. Armored Cavalry Regiment No. 17.",
          "3. Armored Infantry Battalion No. 45.",
          "4. Tank Battalion No. 212.",
          "5. Tank Battalion No. 213.",
          "6. Anti-Aircraft Artillery Group No. 501."
        ]
      },
      slide3: {
        badge: "OFFICIAL HISTORICAL SUMMARY • PART III (2018 – 2024)",
        title: "SIXTH ARMORED BRIGADE «LOS BLINDADOS DEL SUR»",
        subtitle: "OPERATIONAL ORGANIZATION AND ARTILLERY REASSIGNMENT",
        unitsTitle: "Continuation of Item G — Units and Dependencies (7 to 14):",
        units: [
          "7. Armored Combat Engineer Battalion No. 6.",
          "8. Service Battalion No. 6.",
          "9. Headquarters Company No. 6.",
          "10. Signal Company No. 6.",
          "11. Military Police Company No. 6.",
          "12. Military Band No. 62.",
          "13. CETPRO 6th Armored Brigade.",
          "14. Mechanized Infantry Battalion No. 13."
        ],
        items: [
          {
            letter: "H",
            text: "On February 15, 2024, under Ministerial Resolution, Field Artillery Group “Mariscal Eloy G. Ureta” No. 113 was reassigned to the Third Cavalry Brigade located in the City of Tacna."
          }
        ],
        conclusionBadge: "DOCTRINE AND BATTLE TRADITION",
        conclusionText: "The Sixth Armored Brigade stands as the steel shield of Peru's southern border, maintaining its combat readiness, discipline, and firepower under the sacred motto «Siempre Listos, Venceremos»."
      },
      slide4: {
        badge: "COMMAND HISTORY • 1976 TO 1983",
        title: "GALLERY OF FORMER COMMANDING GENERALS",
        subtitle: "6th ARMORED BRIGADE • SOUTHERN ARMORED FORCE",
        commanders: [
          { grado: "BRIG GEN", nombre: "C. DE VINATEA A.", periodo: "1976", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_1_c_de_vinatea_a.jpg" },
          { grado: "BRIG GEN", nombre: "R. ORJEDA C.", periodo: "1978", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_2_r_orjeda_c.jpg" },
          { grado: "BRIG GEN", nombre: "M. JIMENEZ R.", periodo: "1980", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_3_m_jimenez_r.jpg" },
          { grado: "BRIG GEN", nombre: "R. BRICEÑO Z.", periodo: "1982", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_4_r_briceno_z.jpg" },
          { grado: "BRIG GEN", nombre: "J. ZEGARRA D.", periodo: "1983", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_5_j_zegarra_d.jpg" }
        ]
      },
      slide5: {
        badge: "COMMAND HISTORY • 1985 TO 1990",
        title: "GALLERY OF FORMER COMMANDING GENERALS",
        subtitle: "6th ARMORED BRIGADE • SOUTHERN ARMORED FORCE",
        commanders: [
          { grado: "BRIG GEN", nombre: "P. VILLANUEVA V.", periodo: "1985", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_1_p_villanueva_v.jpg" },
          { grado: "BRIG GEN", nombre: "R. BENAVIDES U.", periodo: "1986", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_2_r_benavides_u.jpg" },
          { grado: "BRIG GEN", nombre: "F. SANCHEZ A.", periodo: "1987", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_3_f_sanchez_a.jpg" },
          { grado: "BRIG GEN", nombre: "R. ROBLES E.", periodo: "1989", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_4_r_robles_e.jpg" },
          { grado: "BRIG GEN", nombre: "J. PICON A.", periodo: "1990", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_5_j_picon_a.jpg" }
        ]
      },
      slide6: {
        badge: "COMMAND HISTORY • 1991 TO 1999",
        title: "GALLERY OF FORMER COMMANDING GENERALS",
        subtitle: "6th ARMORED BRIGADE • SOUTHERN ARMORED FORCE",
        commanders: [
          { grado: "BRIG GEN", nombre: "F. NEYRA G.", periodo: "1991", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_1_f_neyra_g.jpg" },
          { grado: "BRIG GEN", nombre: "P. CORREA F.", periodo: "1994", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_2_p_correa_f.jpg" },
          { grado: "BRIG GEN", nombre: "W. CALLE G.", periodo: "1996", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_3_w_calle_g.jpg" },
          { grado: "BRIG GEN", nombre: "V. OLIVARI A.", periodo: "1998", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_4_v_olivari_a.jpg" },
          { grado: "BRIG GEN", nombre: "V. PALACIOS L.", periodo: "1999", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_5_v_palacios_l.jpg" }
        ]
      },
      slide7: {
        badge: "COMMAND HISTORY • 2010 TO 2016",
        title: "GALLERY OF FORMER COMMANDING GENERALS",
        subtitle: "6th ARMORED BRIGADE • SOUTHERN ARMORED FORCE",
        commanders: [
          { grado: "COL", nombre: "L. AGUILAR A.", periodo: "2010", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_1_l_aguilar_a.jpg" },
          { grado: "COL", nombre: "M. VALVERDE N.", periodo: "2011", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_2_m_valverde_n.jpg" },
          { grado: "BRIG GEN", nombre: "O. RETO O.", periodo: "2012", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_3_o_reto_o.jpg" },
          { grado: "BRIG GEN", nombre: "A. TORRICO L.", periodo: "2014", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_4_a_torrico_l.jpg" },
          { grado: "BRIG GEN", nombre: "O. VARGAS O.", periodo: "2016", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_5_o_vargas_o.jpg" }
        ]
      },
      slide8: {
        badge: "COMMAND HISTORY • 2017 TO 2026",
        title: "GALLERY OF FORMER COMMANDING GENERALS",
        subtitle: "6th ARMORED BRIGADE • SOUTHERN ARMORED FORCE",
        commanders: [
          { grado: "BRIG GEN", nombre: "M. DE LA VEGA P.", periodo: "2017", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_1_m_de_la_vega_p.jpg" },
          { grado: "BRIG GEN", nombre: "J. LEÓN R.", periodo: "2018", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_2_j_leon_r.jpg" },
          { grado: "BRIG GEN", nombre: "L. RIVERA P.", periodo: "2020", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_3_l_rivera_p.jpg" },
          { grado: "BRIG GEN", nombre: "C. ORREGO A.", periodo: "2022", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_4_c_orrego_a.jpg" },
          { grado: "BRIG GEN", nombre: "E. ALCALDE M.", periodo: "2024", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_5_e_alcalde_m.jpg" },
          { grado: "BRIG GEN", nombre: "N. BALLESTEROS R.", periodo: "2026", foto: "/assets/divisiones/6a_brig_blin/cmdte_p10_1_n_ballesteros_r.jpg" }
        ]
      },
      slide9: {
        badge: "INSTITUTIONAL HERALDRY & SYMBOLISM",
        title: "SHIELD OF THE SIXTH ARMORED BRIGADE",
        subtitle: "MEANING OF THE EMBLEMATIC ELEMENTS OF THE ARMORED INSIGNIA",
        items: [
          {
            title: "RADIANT SUN",
            tag: "SUN OF PERU AND SOVEREIGNTY",
            desc: "Symbolizes the radiant sun of Peru shining over the homeland and lighting the arid hills characteristic of the southern theater of operations.",
            icon: <Sun className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "DESERT HILLS",
            tag: "ARID SOUTHERN TOPOGRAPHY",
            desc: "Represents the rugged desert landscape where the Grand Unit operates and exercises vigilance in the Tacna department.",
            icon: <Mountain className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "T-55 MAIN BATTLE TANK",
            tag: "COMBAT POWER AND ARMORED SHOCK",
            desc: "Represents the primary tracked combat vehicle equipped with high armor protection, rapid tactical mobility, and overwhelming firepower.",
            icon: <Shield className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "SIXTH BRIGADE",
            tag: "ORGANIC NUMBER AND IDENTITY",
            desc: "Designates the official unit number and legendary identity of this frontline fighting formation.",
            icon: <Award className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "SIEMPRE LISTOS, VENCEREMOS",
            tag: "OFFICIAL MOTTO AND READINESS",
            desc: "Proclaims that the 6th Armored Brigade is permanently prepared to act with swiftness, decisiveness, and victory.",
            icon: <Zap className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "BORDER LINE WITH CHILE",
            tag: "SOVEREIGNTY & BORDER DEFENSE",
            desc: "Extending from the Andes to the Pacific coast, it denotes the vital defense sector entrusted to the brigade.",
            icon: <Compass className="w-5 h-5 text-emerald-400" />
          }
        ]
      },
      slide10: {
        badge: "DOCTRINE AND MILITARY TRADITION",
        title: "«SIEMPRE LISTOS, VENCEREMOS»",
        subtitle: "OFFICIAL MOTTO OF THE SIXTH ARMORED BRIGADE",
        pillars: [
          {
            num: "01",
            title: "READINESS",
            tag: "PERMANENT ALERT & SWIFT ACTION",
            desc: "Immediate capacity to deploy with crushing force, defending national integrity across the southern front at all times.",
            icon: <Zap className="w-5 h-5 text-emerald-300" />
          },
          {
            num: "02",
            title: "FIREPOWER",
            tag: "ARMORED MIGHT & MANEUVER",
            desc: "The synergy of armor, cross-country mobility, and high firepower to achieve tactical breakthroughs and overwhelm opponents.",
            icon: <Flame className="w-5 h-5 text-emerald-300" />
          },
          {
            num: "03",
            title: "VICTORY",
            tag: "DUTY AND PATRIOTIC RESOLVE",
            desc: "An uncompromising commitment to mission accomplishment, honoring the glorious military history of Peru.",
            icon: <Shield className="w-5 h-5 text-emerald-300" />
          }
        ],
        summaryTitle: "DOCTRINAL ESSENCE",
        summaryDesc: "«SIEMPRE LISTOS, VENCEREMOS» encapsulates the fighting spirit of the armored crews of southern Peru: discipline, brotherhood, and unwavering devotion to the Nation."
      },
      slide11: {
        badge: "COMBAT TRADITION & ESPRIT DE CORPS",
        title: "WAR CRY",
        subtitle: "6th ARMORED BRIGADE • SOUTHERN ARMORED FORCE",
        clamorBadge: "TRACKS TO THE SOUTH, INVINCIBLE!",
        lines: [
          { q: "SIXTH?", a: "BRIGADE!" },
          { q: "BRIGADE?", a: "ARMORED!" },
          { q: "OUR MOTTO?", a: "WE SHALL PREVAIL!" },
          { q: "OUR STATUS?", a: "ALWAYS READY!" },
          { q: "TRACKS?", a: "TO THE SOUTH!" },
          { q: "IN THE SOUTH?", a: "INVINCIBLE!" },
          { q: "LONG LIVE PERU!", a: "LONG LIVE!" }
        ]
      }
    },
    qu: {
      slide1: {
        badge: "TUKUY WIÑAY KAWSAY • PARTE I (1974 – 2010)",
        title: "SUQTA BRIGADA BLINDADA «QULLA SUYUPA BLINDADONKUNA»",
        subtitle: "KAMARIY, KAWSARIY CHAYMANTA YAPAMANTA WAKICHIY",
        items: [
          {
            letter: "A",
            text: "Suqta Brigada Blindadaqa agosto 1974 killamanta diciembre 1975 watakama kamarisqa karqan Suqta División Blindada sutiwan, Lima, Ilo hinallataq Tacna llaqtakunamanta awqaqkuna huñusqa kaptin."
          },
          {
            letter: "B",
            text: "1º de enero 1976 watapi Suqta División Blindada llamk'ayta qallarirqan, Cuartel General kamarisqa karqan."
          },
          {
            letter: "C",
            text: "31 de diciembre 2002 watapi Decreto Supremo N° 027 DE/EP Artículo 4º nisqawan Suqta División Blindadata sayachirqanku."
          },
          {
            letter: "D",
            text: "1º de enero 2003 watapi BTq N° 213 hinallataq GAAAé N° 501 3a Brigada Blindadaman rirqanku; BTQ N° 212 hinallataq BIB N° 45 18a Brigada Blindadaman rirqanku Decreto Supremo N° 027 DE/EP Artículo 5° nisqawan; hinaspa wak kaqkuna sayachisqa karqanku."
          },
          {
            letter: "E",
            text: "1º de enero 2010 watapi Rafael REY REY Defensa Ministro hinallataq Otto Napoleón GUIBOVICH ARTEAGA Comandante General kachkaptinku, Resolución Ministerial Nº 1270–2009/DE/EP nisqawan yapamanta Suqta Brigada Blindada kawsarirqan Región Militar del Surpi kay unonkunawan:"
          }
        ],
        unitsTitle: "Reactivación Unidades nisqakuna (1 - 5):",
        units: [
          "1. Cuartel General de la 6a Brigada Blindada.",
          "2. Batallón de Infantería Blindada Nº 45.",
          "3. Batallón de Tanques Nº 212.",
          "4. Batallón de Tanques Nº 213.",
          "5. Grupo Artillería Antiaérea Nº 501."
        ]
      },
      slide2: {
        badge: "TUKUY WIÑAY KAWSAY • PARTE II (2010 – 2018)",
        title: "SUQTA BRIGADA BLINDADA «QULLA SUYUPA BLINDADONKUNA»",
        subtitle: "WAKICHIYPA WIÑAYNIN CHAYMANTA BRIGADA KAYNIN",
        unitsTitle: "E Puntu Qatiynin — Unidades nisqakuna (6 - 14):",
        units: [
          "6. Batallón de Ingeniería de Combate Blindado Nº 6.",
          "7. Batallón de Servicios Nº 6.",
          "8. Compañía Comando Nº 6.",
          "9. Compañía Policía Militar Nº 6.",
          "10. Compañía Especial de Comandos Nº 6.",
          "11. Compañía Comunicaciones Nº 6.",
          "12. Banda de Músicos Nº 62.",
          "13. CETPRO 6a Brigada Blindada.",
          "14. Batallón de Infantería Mecanizado N° 13."
        ],
        items: [
          {
            letter: "F",
            text: "21 de febrero 2012 watapi Batallón de Tanques N° 212 hinallataq Batallón de Infantería Blindada “Concepción” N° 45 Suqta Brigada Blindadaman kutimurqanku 18a Brigada Blindadamanta."
          },
          {
            letter: "G",
            text: "01 de agosto 2018 watapi Resolución N° 743 CGE/DIPLANE nisqata hunt'aspa GAC “MARISCAL ELOY G. URETA” N° 113 hinallataq RCB “CRL VASQUEZ SILVA ESNAIDER” N° 17 Fuerte Aricapi Suqta Brigadaman chimparqanku kay unonkunawan:"
          }
        ],
        unitsGTitle: "Kunan pacha Unidades nisqakuna (1 - 6):",
        unitsG: [
          "1. Cuartel General de la 6a Brigada Blindada.",
          "2. Regimiento de Caballería Blindado N° 17.",
          "3. Batallón de Infantería Blindada Nº 45.",
          "4. Batallón de Tanques Nº 212.",
          "5. Batallón de Tanques Nº 213.",
          "6. Grupo Artillería Antiaérea Nº 501."
        ]
      },
      slide3: {
        badge: "TUKUY WIÑAY KAWSAY • PARTE III (2018 – 2024)",
        title: "SUQTA BRIGADA BLINDADA «QULLA SUYUPA BLINDADONKUNA»",
        subtitle: "KUNAN PACHA ORGANIZACIÓN CHAYMANTA ARTILLERÍA REASIGNACIÓN",
        unitsTitle: "G Puntu Qatiynin — Unidades nisqakuna (7 - 14):",
        units: [
          "7. Batallón de Ingeniería de Combate Blindado Nº 6.",
          "8. Batallón de Servicios Nº 6.",
          "9. Compañía Comando Nº 6.",
          "10. Compañía Comunicaciones Nº 6.",
          "11. Compañía Policía Militar Nº 6.",
          "12. Banda de Músicos Nº 62.",
          "13. CETPRO 6a Brigada Blindada.",
          "14. Batallón de Infantería Mecanizado N° 13."
        ],
        items: [
          {
            letter: "H",
            text: "15 de febrero 2024 watapi Resolución Ministerial nisqawan Grupo de Artillería de Campaña “Mariscal Eloy G. Ureta” N° 113 nisqa Tercera Brigada de Caballeríaman (Tacna llaqtapi) kutichisqa karqan."
          }
        ],
        conclusionBadge: "MISTICA CHAYMANTA DOCTRINA",
        conclusionText: "Suqta Brigada Blindada Perú suyupa qulla lindirunta amachan fierro carronkunawan «Siempre Listos, Venceremos» lemawan."
      },
      slide4: {
        badge: "KAMACHIY WIÑAY KAWSAY • 1976 - 1983",
        title: "GALERÍA DE EX COMANDANTES GENERALES",
        subtitle: "SUQTA BRIGADA BLINDADA",
        commanders: [
          { grado: "GRAL BRIG", nombre: "C. DE VINATEA A.", periodo: "1976", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_1_c_de_vinatea_a.jpg" },
          { grado: "GRAL BRIG", nombre: "R. ORJEDA C.", periodo: "1978", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_2_r_orjeda_c.jpg" },
          { grado: "GRAL BRIG", nombre: "M. JIMENEZ R.", periodo: "1980", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_3_m_jimenez_r.jpg" },
          { grado: "GRAL BRIG", nombre: "R. BRICEÑO Z.", periodo: "1982", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_4_r_briceno_z.jpg" },
          { grado: "GRAL BRIG", nombre: "J. ZEGARRA D.", periodo: "1983", foto: "/assets/divisiones/6a_brig_blin/cmdte_p5_5_j_zegarra_d.jpg" }
        ]
      },
      slide5: {
        badge: "KAMACHIY WIÑAY KAWSAY • 1985 - 1990",
        title: "GALERÍA DE EX COMANDANTES GENERALES",
        subtitle: "SUQTA BRIGADA BLINDADA",
        commanders: [
          { grado: "GRAL BRIG", nombre: "P. VILLANUEVA V.", periodo: "1985", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_1_p_villanueva_v.jpg" },
          { grado: "GRAL BRIG", nombre: "R. BENAVIDES U.", periodo: "1986", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_2_r_benavides_u.jpg" },
          { grado: "GRAL BRIG", nombre: "F. SANCHEZ A.", periodo: "1987", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_3_f_sanchez_a.jpg" },
          { grado: "GRAL BRIG", nombre: "R. ROBLES E.", periodo: "1989", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_4_r_robles_e.jpg" },
          { grado: "GRAL BRIG", nombre: "J. PICON A.", periodo: "1990", foto: "/assets/divisiones/6a_brig_blin/cmdte_p6_5_j_picon_a.jpg" }
        ]
      },
      slide6: {
        badge: "KAMACHIY WIÑAY KAWSAY • 1991 - 1999",
        title: "GALERÍA DE EX COMANDANTES GENERALES",
        subtitle: "SUQTA BRIGADA BLINDADA",
        commanders: [
          { grado: "GRAL BRIG", nombre: "F. NEYRA G.", periodo: "1991", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_1_f_neyra_g.jpg" },
          { grado: "GRAL BRIG", nombre: "P. CORREA F.", periodo: "1994", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_2_p_correa_f.jpg" },
          { grado: "GRAL BRIG", nombre: "W. CALLE G.", periodo: "1996", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_3_w_calle_g.jpg" },
          { grado: "GRAL BRIG", nombre: "V. OLIVARI A.", periodo: "1998", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_4_v_olivari_a.jpg" },
          { grado: "GRAL BRIG", nombre: "V. PALACIOS L.", periodo: "1999", foto: "/assets/divisiones/6a_brig_blin/cmdte_p7_5_v_palacios_l.jpg" }
        ]
      },
      slide7: {
        badge: "KAMACHIY WIÑAY KAWSAY • 2010 - 2016",
        title: "GALERÍA DE EX COMANDANTES GENERALES",
        subtitle: "SUQTA BRIGADA BLINDADA",
        commanders: [
          { grado: "CRL EP", nombre: "L. AGUILAR A.", periodo: "2010", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_1_l_aguilar_a.jpg" },
          { grado: "CRL EP", nombre: "M. VALVERDE N.", periodo: "2011", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_2_m_valverde_n.jpg" },
          { grado: "GRAL BRIG", nombre: "O. RETO O.", periodo: "2012", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_3_o_reto_o.jpg" },
          { grado: "GRAL BRIG", nombre: "A. TORRICO L.", periodo: "2014", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_4_a_torrico_l.jpg" },
          { grado: "GRAL BRIG", nombre: "O. VARGAS O.", periodo: "2016", foto: "/assets/divisiones/6a_brig_blin/cmdte_p8_5_o_vargas_o.jpg" }
        ]
      },
      slide8: {
        badge: "KAMACHIY WIÑAY KAWSAY • 2017 - 2026",
        title: "GALERÍA DE EX COMANDANTES GENERALES",
        subtitle: "SUQTA BRIGADA BLINDADA",
        commanders: [
          { grado: "GRAL BRIG", nombre: "M. DE LA VEGA P.", periodo: "2017", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_1_m_de_la_vega_p.jpg" },
          { grado: "GRAL BRIG", nombre: "J. LEÓN R.", periodo: "2018", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_2_j_leon_r.jpg" },
          { grado: "GRAL BRIG", nombre: "L. RIVERA P.", periodo: "2020", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_3_l_rivera_p.jpg" },
          { grado: "GRAL BRIG", nombre: "C. ORREGO A.", periodo: "2022", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_4_c_orrego_a.jpg" },
          { grado: "GRAL BRIG", nombre: "E. ALCALDE M.", periodo: "2024", foto: "/assets/divisiones/6a_brig_blin/cmdte_p9_5_e_alcalde_m.jpg" },
          { grado: "GRAL BRIG", nombre: "N. BALLESTEROS R.", periodo: "2026", foto: "/assets/divisiones/6a_brig_blin/cmdte_p10_1_n_ballesteros_r.jpg" }
        ]
      },
      slide9: {
        badge: "SANANPAKUNAPA WIÑAY KAWSAYNIN",
        title: "SUQTA BRIGADA BLINDADAPA ESCUDON",
        subtitle: "SANANPAKUNAPA SUT'INCHAYNIN",
        items: [
          {
            title: "INTI K'ANCHAY",
            tag: "PERÚPA INTIN",
            desc: "Perúpa intinmi k'anchamun orqokunaman, qulla allpata amachanapaq.",
            icon: <Sun className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "CH'IN PACHA ORQOKUNA",
            tag: "TACNAPA ALLPAN",
            desc: "Ch'in allpata rikuchin, maypichus blindadokuna maqanakuyta yachanku.",
            icon: <Mountain className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "TANQUE T-55",
            tag: "BLINDADO KALLPA",
            desc: "Hatun maqanakuq fierro carrom, kallpawan llallinapaq.",
            icon: <Shield className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "SUQTA BRIGADA",
            tag: "BRIGADAPA YUPAYNIN",
            desc: "Gran Unidadpa yupaynintam chaskirqan wiñaypaq.",
            icon: <Award className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "SIEMPRE LISTOS, VENCEREMOS",
            tag: "LEMA CHAYMANTA SUNQU",
            desc: "Usqhaylla llamk'anapaq, allin wakichisqa Mamallaqtata defiendinapaq.",
            icon: <Zap className="w-5 h-5 text-emerald-400" />
          },
          {
            title: "CHILEWAN LINDIRU",
            tag: "MAMALLAQTA LINDERO",
            desc: "Mama quchamanta orqokunakama Perúpa lindirunta amachanku.",
            icon: <Compass className="w-5 h-5 text-emerald-400" />
          }
        ]
      },
      slide10: {
        badge: "AWQA YACHAY CHAYMANTA SUNQU",
        title: "«SIEMPRE LISTOS, VENCEREMOS»",
        subtitle: "SUQTA BRIGADA BLINDADAPA HATUN LEMAN",
        pillars: [
          {
            num: "01",
            title: "WAKICHISQA",
            tag: "TUKUY PACHA LISTO",
            desc: "Tukuy momento listo kanku awqakunata llallinapaq chaymanta Perúpa allpanta defiendinapaq.",
            icon: <Zap className="w-5 h-5 text-emerald-300" />
          },
          {
            num: "02",
            title: "KALLPA",
            tag: "BLINDADO MANIOBRA",
            desc: "Tanques nisqakunapa kallpan, puriy atiynin chaymanta balazo kallpan.",
            icon: <Flame className="w-5 h-5 text-emerald-300" />
          },
          {
            num: "03",
            title: "ATIPAY",
            tag: "VICTORIA SUNQU",
            desc: "Mana manchakuspa atipaypaq puriy, Mamallaqtata waqaychaspa.",
            icon: <Shield className="w-5 h-5 text-emerald-300" />
          }
        ],
        summaryTitle: "LEMAPA SUNQUN",
        summaryDesc: "«SIEMPRE LISTOS, VENCEREMOS» Suqta Brigada Blindadapa sunquntam rikuchin: disciplina, tanquistaspa kawsaynin chaymanta Mamallaqta defiendey."
      },
      slide11: {
        badge: "AWQA QAPARIY",
        title: "GRITO DE GUERRA",
        subtitle: "SUQTA BRIGADA BLINDADA",
        clamorBadge: "¡ORUGAS AL SUR, INVENCIBLES!",
        lines: [
          { q: "¿SEXTA?", a: "¡BRIGADA!" },
          { q: "¿BRIGADA?", a: "¡BLINDADA!" },
          { q: "¿NUESTRO LEMA?", a: "¡VENCEREMOS!" },
          { q: "¿CÓMO ESTAMOS?", a: "¡SIEMPRE LISTOS!" },
          { q: "¿ORUGAS?", a: "¡AL SUR!" },
          { q: "¿EN EL SUR?", a: "¡INVENCIBLES!" },
          { q: "¡VIVA EL PERÚ!", a: "¡VIVA!" }
        ]
      }
    }
  };

  const activeContent = content[language] || content.es;

  const labels = {
    closeTitle:
      language === 'en' ? 'Close slides' : language === 'qu' ? "Wichq'ay" : 'Cerrar diapositivas',
    prevTitle:
      language === 'en' ? 'Previous slide' : language === 'qu' ? 'Ñawpaq rapra' : 'Diapositiva anterior',
    nextTitle:
      language === 'en' ? 'Next slide' : language === 'qu' ? 'Qhipaq rapra' : 'Diapositiva siguiente',
  };

  const currentShield = unitEscudo || '/assets/divisiones/6a_brig_blin/escudo_6a_brig_blin.png';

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

        {/* Contador flotante minimalista discreto: 1 / 11 */}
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

          {/* SLIDE 1: RESEÑA HISTÓRICA PARTE I (1974 - 2010 • PUNTOS A, B, C, D, E 1-5) */}
          {currentIndex === 0 && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto kiosk-scroll">
              {/* Columna Izquierda: Escudo oficial con resplandor */}
              <div className="w-full lg:w-4/12 p-6 lg:p-8 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#062315_0%,_#020b06_75%)] border-b lg:border-b-0 lg:border-r border-emerald-500/30 relative overflow-hidden flex-shrink-0">
                <div className="absolute inset-0 bg-emerald-500/10 blur-3xl rounded-full pointer-events-none" />
                <div className="relative w-44 h-44 md:w-56 md:h-56 flex items-center justify-center mb-4">
                  <img
                    src={currentShield}
                    alt="Escudo 6ª Brigada Blindada"
                    className="max-w-full max-h-full object-contain drop-shadow-[0_0_35px_rgba(16,185,129,0.5)] animate-fade-in"
                  />
                </div>
                <div className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 px-3.5 py-1 rounded-full text-[11px] font-black tracking-widest uppercase shadow-md text-center">
                  «SIEMPRE LISTOS • VENCEREMOS»
                </div>
                <p className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest mt-2">
                  Fuerte Arica • Locumba, Tacna
                </p>
                <div className="mt-4 bg-[#03170D] border border-emerald-500/30 rounded-xl px-3 py-1.5 text-center">
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider block">
                    TEXTO OFICIAL INTEGRAL
                  </span>
                  <span className="text-[9px] font-bold text-emerald-400">
                    Página 2 del Historial de la Unidad
                  </span>
                </div>
              </div>

              {/* Columna Derecha: Texto Literal Completo Puntos A, B, C, D, E (1-5) */}
              <div className="w-full lg:w-8/12 p-5 lg:p-8 flex flex-col justify-start overflow-y-auto kiosk-scroll bg-[#020B06]">
                <div className="max-w-3xl">
                  <div className="mb-3">
                    <span className="bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block mb-1.5">
                      {activeContent.slide1.badge}
                    </span>
                    <h2 className="text-xl md:text-2xl font-black text-white leading-tight uppercase tracking-tight">
                      {activeContent.slide1.title}
                    </h2>
                    <div className="text-xs md:text-sm font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2 mt-1">
                      <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <span>{activeContent.slide1.subtitle}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-slate-100 text-xs md:text-sm leading-relaxed font-normal">
                    {activeContent.slide1.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-[#04140B] border border-emerald-500/30 rounded-xl p-3 shadow-md flex items-start gap-3 hover:border-emerald-400/60 transition-colors"
                      >
                        <span className="bg-emerald-950 text-emerald-300 border border-emerald-400/60 text-xs font-black w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 shadow">
                          {item.letter}
                        </span>
                        <p className="text-slate-100 text-xs md:text-[13px] leading-relaxed text-justify flex-1">
                          {item.text}
                        </p>
                      </div>
                    ))}

                    {/* Unidades del Punto E (1 a 5) */}
                    <div className="bg-gradient-to-br from-[#051A0E] to-[#020D07] border border-emerald-500/40 rounded-xl p-3 shadow-md mt-2">
                      <div className="text-[11px] font-black text-emerald-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{activeContent.slide1.unitsTitle}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {activeContent.slide1.units.map((u, uIdx) => (
                          <div
                            key={uIdx}
                            className="bg-[#020B06]/80 border border-emerald-500/25 rounded-lg px-2.5 py-1 text-[11px] md:text-xs text-slate-200 font-medium flex items-center gap-2"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                            <span>{u}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 2: RESEÑA HISTÓRICA PARTE II (2010 - 2018 • PUNTOS E 6-14, F, G 1-6) */}
          {currentIndex === 1 && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto kiosk-scroll">
              {/* Columna Izquierda: Escudo oficial */}
              <div className="w-full lg:w-4/12 p-6 lg:p-8 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#062315_0%,_#020b06_75%)] border-b lg:border-b-0 lg:border-r border-emerald-500/30 relative overflow-hidden flex-shrink-0">
                <div className="relative w-44 h-44 md:w-56 md:h-56 flex items-center justify-center mb-4">
                  <img
                    src={currentShield}
                    alt="Escudo 6ª Brigada Blindada"
                    className="max-w-full max-h-full object-contain drop-shadow-[0_0_35px_rgba(16,185,129,0.5)] animate-fade-in"
                  />
                </div>
                <div className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 px-3.5 py-1 rounded-full text-[11px] font-black tracking-widest uppercase shadow-md text-center">
                  «SIEMPRE LISTOS • VENCEREMOS»
                </div>
                <p className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest mt-2">
                  Fuerte Arica • Locumba, Tacna
                </p>
                <div className="mt-4 bg-[#03170D] border border-emerald-500/30 rounded-xl px-3 py-1.5 text-center">
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider block">
                    TEXTO OFICIAL INTEGRAL
                  </span>
                  <span className="text-[9px] font-bold text-emerald-400">
                    Página 3 del Historial de la Unidad
                  </span>
                </div>
              </div>

              {/* Columna Derecha: Unidades 6-14 de E, Item F, Item G y Unidades 1-6 */}
              <div className="w-full lg:w-8/12 p-5 lg:p-8 flex flex-col justify-start overflow-y-auto kiosk-scroll bg-[#020B06]">
                <div className="max-w-3xl">
                  <div className="mb-3">
                    <span className="bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block mb-1.5">
                      {activeContent.slide2.badge}
                    </span>
                    <h2 className="text-xl md:text-2xl font-black text-white leading-tight uppercase tracking-tight">
                      {activeContent.slide2.title}
                    </h2>
                    <div className="text-xs md:text-sm font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2 mt-1">
                      <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <span>{activeContent.slide2.subtitle}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-slate-100 text-xs md:text-sm leading-relaxed font-normal">
                    {/* Unidades 6 a 14 de E */}
                    <div className="bg-gradient-to-br from-[#051A0E] to-[#020D07] border border-emerald-500/40 rounded-xl p-3 shadow-md">
                      <div className="text-[11px] font-black text-emerald-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{activeContent.slide2.unitsTitle}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5">
                        {activeContent.slide2.units.map((u, uIdx) => (
                          <div
                            key={uIdx}
                            className="bg-[#020B06]/80 border border-emerald-500/25 rounded-lg px-2 py-1 text-[10.5px] md:text-xs text-slate-200 font-medium flex items-center gap-1.5"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                            <span className="truncate">{u}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Items F y G */}
                    {activeContent.slide2.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-[#04140B] border border-emerald-500/30 rounded-xl p-3 shadow-md flex items-start gap-3 hover:border-emerald-400/60 transition-colors"
                      >
                        <span className="bg-emerald-950 text-emerald-300 border border-emerald-400/60 text-xs font-black w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 shadow">
                          {item.letter}
                        </span>
                        <p className="text-slate-100 text-xs md:text-[13px] leading-relaxed text-justify flex-1">
                          {item.text}
                        </p>
                      </div>
                    ))}

                    {/* Unidades de G (1 a 6) */}
                    <div className="bg-gradient-to-br from-[#051A0E] to-[#020D07] border border-emerald-500/40 rounded-xl p-3 shadow-md">
                      <div className="text-[11px] font-black text-emerald-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{activeContent.slide2.unitsGTitle}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5">
                        {activeContent.slide2.unitsG.map((u, uIdx) => (
                          <div
                            key={uIdx}
                            className="bg-[#020B06]/80 border border-emerald-500/25 rounded-lg px-2.5 py-1 text-[11px] md:text-xs text-slate-200 font-medium flex items-center gap-2"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                            <span>{u}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 3: RESEÑA HISTÓRICA PARTE III (2018 - 2024 • PUNTOS G 7-14, H) */}
          {currentIndex === 2 && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto kiosk-scroll">
              {/* Columna Izquierda: Escudo oficial */}
              <div className="w-full lg:w-4/12 p-6 lg:p-8 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#062315_0%,_#020b06_75%)] border-b lg:border-b-0 lg:border-r border-emerald-500/30 relative overflow-hidden flex-shrink-0">
                <div className="relative w-44 h-44 md:w-56 md:h-56 flex items-center justify-center mb-4">
                  <img
                    src={currentShield}
                    alt="Escudo 6ª Brigada Blindada"
                    className="max-w-full max-h-full object-contain drop-shadow-[0_0_35px_rgba(16,185,129,0.5)] animate-fade-in"
                  />
                </div>
                <div className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 px-3.5 py-1 rounded-full text-[11px] font-black tracking-widest uppercase shadow-md text-center">
                  «SIEMPRE LISTOS • VENCEREMOS»
                </div>
                <p className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest mt-2">
                  Fuerte Arica • Locumba, Tacna
                </p>
                <div className="mt-4 bg-[#03170D] border border-emerald-500/30 rounded-xl px-3 py-1.5 text-center">
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider block">
                    TEXTO OFICIAL INTEGRAL
                  </span>
                  <span className="text-[9px] font-bold text-emerald-400">
                    Página 4 del Historial de la Unidad
                  </span>
                </div>
              </div>

              {/* Columna Derecha: Unidades 7-14 de G, Item H y Conclusión */}
              <div className="w-full lg:w-8/12 p-5 lg:p-8 flex flex-col justify-start overflow-y-auto kiosk-scroll bg-[#020B06]">
                <div className="max-w-3xl">
                  <div className="mb-3">
                    <span className="bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block mb-1.5">
                      {activeContent.slide3.badge}
                    </span>
                    <h2 className="text-xl md:text-2xl font-black text-white leading-tight uppercase tracking-tight">
                      {activeContent.slide3.title}
                    </h2>
                    <div className="text-xs md:text-sm font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2 mt-1">
                      <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <span>{activeContent.slide3.subtitle}</span>
                    </div>
                  </div>

                  <div className="space-y-3 text-slate-100 text-xs md:text-sm leading-relaxed font-normal">
                    {/* Unidades 7 a 14 de G */}
                    <div className="bg-gradient-to-br from-[#051A0E] to-[#020D07] border border-emerald-500/40 rounded-xl p-3.5 shadow-md">
                      <div className="text-[11px] font-black text-emerald-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{activeContent.slide3.unitsTitle}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {activeContent.slide3.units.map((u, uIdx) => (
                          <div
                            key={uIdx}
                            className="bg-[#020B06]/80 border border-emerald-500/25 rounded-lg px-2.5 py-1 text-[11px] md:text-xs text-slate-200 font-medium flex items-center gap-2"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                            <span>{u}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Item H */}
                    {activeContent.slide3.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-[#04140B] border border-emerald-500/40 rounded-xl p-3.5 shadow-md flex items-start gap-3 hover:border-emerald-400/70 transition-colors"
                      >
                        <span className="bg-emerald-950 text-emerald-300 border border-emerald-400/60 text-xs font-black w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 shadow">
                          {item.letter}
                        </span>
                        <p className="text-slate-100 text-xs md:text-[13px] leading-relaxed text-justify flex-1">
                          {item.text}
                        </p>
                      </div>
                    ))}

                    {/* Conclusión doctrinaria de cierre histórico */}
                    <div className="bg-gradient-to-r from-emerald-950/80 via-[#062414] to-emerald-950/80 border-2 border-emerald-400/70 rounded-xl p-3.5 text-center shadow-lg mt-2">
                      <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest block mb-1">
                        {activeContent.slide3.conclusionBadge}
                      </span>
                      <p className="text-white text-xs md:text-[13px] font-semibold leading-relaxed max-w-2xl mx-auto">
                        {activeContent.slide3.conclusionText}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SLIDES 4 A 8: GALERÍAS DE EX COMANDANTES GENERALES */}
          {currentIndex >= 3 && currentIndex <= 7 && (() => {
            const slideKey = `slide${currentIndex + 1}` as 'slide4' | 'slide5' | 'slide6' | 'slide7' | 'slide8';
            const sData = activeContent[slideKey];
            const isSlide8 = currentIndex === 7; // 6 commanders
            return (
              <div className="flex-1 p-4 md:p-8 bg-[#020B06] overflow-y-auto kiosk-scroll flex flex-col justify-center">
                <div className="max-w-6xl mx-auto w-full my-auto">
                  <div className="text-center mb-5">
                    <span className="bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block mb-1.5">
                      {sData.badge}
                    </span>
                    <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wide">
                      {sData.title}
                    </h2>
                    <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest mt-0.5">
                      {sData.subtitle}
                    </p>
                  </div>

                  {/* Grid horizontal de comandantes */}
                  <div
                    className={`grid gap-3 md:gap-4 justify-center items-stretch ${
                      isSlide8
                        ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-6 max-w-6xl mx-auto'
                        : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5 max-w-5xl mx-auto'
                    }`}
                  >
                    {sData.commanders.map((cmd, idx) => (
                      <div
                        key={idx}
                        className="bg-[#04140B] border border-emerald-500/40 rounded-2xl p-2.5 flex flex-col items-center shadow-xl hover:border-emerald-300 hover:scale-[1.02] transition-all group"
                      >
                        <div className="w-full aspect-[4/5] rounded-xl overflow-hidden bg-slate-950 border border-emerald-500/30 mb-2 relative shadow-inner">
                          <img
                            src={cmd.foto}
                            alt={cmd.nombre}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-1.5 right-1.5 bg-emerald-950/90 border border-emerald-400/60 px-1.5 py-0.5 rounded text-[9px] font-black text-emerald-300 tracking-wider shadow">
                            {cmd.grado}
                          </div>
                        </div>

                        <h4 className="text-xs md:text-[12.5px] font-black text-white text-center leading-tight">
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
            );
          })()}

          {/* SLIDE 9: ESCUDO Y SIMBOLOGÍA HERÁLDICA [PDF SLIDE 11] */}
          {currentIndex === 8 && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto kiosk-scroll">
              {/* Columna Izquierda: Escudo con glow */}
              <div className="w-full lg:w-5/12 p-6 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#062315_0%,_#020b06_75%)] border-b lg:border-b-0 lg:border-r border-emerald-500/30 relative flex-shrink-0">
                <div className="relative w-44 h-44 md:w-56 md:h-56 flex items-center justify-center mb-3">
                  <img
                    src={currentShield}
                    alt="Escudo Oficial 6ª Brigada Blindada"
                    className="max-w-full max-h-full object-contain drop-shadow-[0_0_35px_rgba(16,185,129,0.5)] animate-fade-in"
                  />
                </div>
                <div className="text-center">
                  <span className="text-[11px] font-black text-emerald-300 uppercase tracking-widest block">
                    EMBLEMA OFICIAL
                  </span>
                  <span className="text-[10px] font-bold text-slate-300">
                    Simbología del Poder Blindado del Sur
                  </span>
                </div>
              </div>

              {/* Columna Derecha: 6 Elementos Heráldicos */}
              <div className="w-full lg:w-7/12 p-5 lg:p-7 flex flex-col justify-center overflow-y-auto kiosk-scroll bg-[#020B06]">
                <div className="mb-3">
                  <span className="bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded inline-block mb-1">
                    {activeContent.slide9.badge}
                  </span>
                  <h2 className="text-xl md:text-2xl font-black text-white uppercase leading-tight">
                    {activeContent.slide9.title}
                  </h2>
                  <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider mt-0.5">
                    {activeContent.slide9.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeContent.slide9.items.map((it, idx) => (
                    <div key={idx} className="bg-[#04140B] border border-emerald-500/30 rounded-xl p-2.5 shadow-md flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-500/50 flex items-center justify-center flex-shrink-0">
                            {it.icon}
                          </div>
                          <div>
                            <h5 className="text-[11.5px] font-black text-white leading-tight uppercase">
                              {it.title}
                            </h5>
                            <span className="text-[9px] font-extrabold text-emerald-400 tracking-wider">
                              {it.tag}
                            </span>
                          </div>
                        </div>
                        <p className="text-[10.5px] text-slate-200 leading-snug">
                          {it.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 10: LEMA OFICIAL «SIEMPRE LISTOS, VENCEREMOS» [PDF SLIDES 11 Y 12] */}
          {currentIndex === 9 && (
            <div className="flex-1 p-5 md:p-8 bg-[#020B06] overflow-y-auto kiosk-scroll flex flex-col justify-center">
              <div className="max-w-5xl mx-auto w-full my-auto">
                {/* Cabecera del Lema */}
                <div className="text-center mb-5">
                  <span className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block mb-1.5">
                    {activeContent.slide10.badge}
                  </span>
                  <h2 className="text-2xl md:text-4xl font-black text-white uppercase tracking-wide drop-shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                    {activeContent.slide10.title}
                  </h2>
                  <p className="text-xs md:text-sm font-bold text-emerald-400 uppercase tracking-widest mt-0.5">
                    {activeContent.slide10.subtitle}
                  </p>
                </div>

                {/* 3 Columnas de Pilares Doctrinales */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-3.5">
                  {activeContent.slide10.pillars.map((pil, idx) => (
                    <div
                      key={idx}
                      className="bg-gradient-to-b from-[#051A0E] to-[#020D07] border-2 border-emerald-500/40 hover:border-emerald-400 rounded-2xl p-4 shadow-2xl flex flex-col justify-between transition-all group"
                    >
                      <div>
                        {/* Cabecera del Pilar */}
                        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-emerald-500/30">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/60 flex items-center justify-center text-emerald-300">
                              {pil.icon}
                            </div>
                            <h4 className="text-sm md:text-base font-black text-white uppercase tracking-wider">
                              {pil.title}
                            </h4>
                          </div>
                          <span className="text-xs font-black text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-500/30">
                            {pil.num}
                          </span>
                        </div>

                        <div className="text-[10px] font-black text-emerald-300 uppercase tracking-widest mb-1.5">
                          {pil.tag}
                        </div>

                        {/* Texto */}
                        <p className="text-slate-100 text-xs leading-relaxed text-justify font-normal">
                          {pil.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Conclusión Doctrinaria Oficial */}
                <div className="bg-[#03170D] border-2 border-emerald-400/60 rounded-2xl p-3.5 text-center shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                  <div className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-0.5">
                    {activeContent.slide10.summaryTitle}
                  </div>
                  <p className="text-white text-xs md:text-sm font-semibold leading-relaxed max-w-4xl mx-auto">
                    {activeContent.slide10.summaryDesc}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 11: GRITO DE GUERRA Y MÍSTICA BLINDADA [PDF SLIDE 12] */}
          {currentIndex === 10 && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto kiosk-scroll bg-[#020B06]">
              {/* Columna Izquierda: Escudo de la Unidad */}
              <div className="w-full lg:w-5/12 p-6 lg:p-8 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#062315_0%,_#020b06_75%)] border-b lg:border-b-0 lg:border-r border-emerald-500/30 relative overflow-hidden flex-shrink-0">
                <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center mb-4">
                  <img
                    src={currentShield}
                    alt="Escudo 6ª Brigada Blindada"
                    className="max-w-full max-h-full object-contain drop-shadow-[0_0_35px_rgba(16,185,129,0.5)] animate-fade-in"
                  />
                </div>
                <div className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase text-center shadow-lg">
                  «SIEMPRE LISTOS • VENCEREMOS»
                </div>
              </div>

              {/* Columna Derecha: Diálogo del Grito de Guerra */}
              <div className="w-full lg:w-7/12 p-6 lg:p-10 flex flex-col justify-center overflow-y-auto kiosk-scroll bg-[#020B06]">
                <div className="max-w-xl mx-auto w-full">
                  <div className="text-center lg:text-left mb-4">
                    <span className="bg-green-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-md inline-block mb-1.5">
                      {activeContent.slide11.badge}
                    </span>
                    <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                      {activeContent.slide11.title}
                    </h2>
                    <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
                      {activeContent.slide11.subtitle}
                    </p>
                  </div>

                  {/* Banner de clamor principal */}
                  <div className="bg-gradient-to-r from-emerald-950 via-[#072B16] to-emerald-950 border-2 border-emerald-400/80 rounded-2xl p-3 text-center mb-4 shadow-[0_0_25px_rgba(16,185,129,0.3)]">
                    <span className="text-xs md:text-sm font-black text-emerald-300 uppercase tracking-[0.2em] flex items-center justify-center gap-2">
                      <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
                      {activeContent.slide11.clamorBadge}
                    </span>
                  </div>

                  {/* Secuencia del grito en filas alternas */}
                  <div className="space-y-1.5">
                    {activeContent.slide11.lines.map((ln, idx) => (
                      <div
                        key={idx}
                        className="bg-[#04140B] border border-emerald-500/30 rounded-xl px-4 py-2 flex items-center justify-between shadow-sm hover:border-emerald-400/60 transition-colors"
                      >
                        <span className="text-xs md:text-sm font-extrabold text-slate-300 uppercase tracking-wider">
                          {ln.q}
                        </span>
                        <span className="text-sm md:text-base font-black text-emerald-300 uppercase tracking-widest bg-emerald-950/80 px-3 py-0.5 rounded-lg border border-emerald-500/40">
                          {ln.a}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* ===== CONTROLES DE NAVEGACIÓN FLOTANTES ===== */}
        {/* Flecha Izquierda */}
        <button
          onClick={goToPrev}
          title={labels.prevTitle}
          className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#03140A]/90 hover:bg-emerald-600 border-2 border-emerald-400/60 hover:border-emerald-300 text-emerald-300 hover:text-slate-950 backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.8)] flex items-center justify-center transition-all hover:scale-110 active:scale-95 touch-active z-30 group"
        >
          <ChevronLeft className="w-6 h-6 group-hover:-translate-x-0.5 transition-transform" />
        </button>

        {/* Flecha Derecha */}
        <button
          onClick={goToNext}
          title={labels.nextTitle}
          className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#03140A]/90 hover:bg-emerald-600 border-2 border-emerald-400/60 hover:border-emerald-300 text-emerald-300 hover:text-slate-950 backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.8)] flex items-center justify-center transition-all hover:scale-110 active:scale-95 touch-active z-30 group"
        >
          <ChevronRight className="w-6 h-6 group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* Indicadores Minimalistas de Barra Inferior (Láminas 1 a 11) */}
        <div className="relative z-30 pb-3 flex items-center justify-center gap-1.5 flex-shrink-0">
          {Array.from({ length: total }).map((_, i) => (
            <button
              key={i}
              onClick={() => goToSlide(i)}
              title={`Ir a lámina ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === currentIndex
                  ? 'w-7 bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]'
                  : 'w-2 bg-emerald-950 border border-emerald-700/50 hover:bg-emerald-800'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
"""

with open(tsx_path, 'w', encoding='utf-8') as f:
    f.write(tsx_content)
print("Updated SextaBrigadaSlideViewer.tsx successfully!")

# Now update divisiones.json and unit_database.json
div_path = r'c:\Proyectos\Interactivo\mvp_ejercito\pantalla_4_divisiones\src\data\divisiones.json'
with open(div_path, 'r', encoding='utf-8') as f:
    div_data = json.load(f)

slides_es = [
    {"numero": 1, "slideIndex": 0, "titulo": "Reseña Histórica Oficial (Parte I: 1974 – 2010)", "imagen": ""},
    {"numero": 2, "slideIndex": 1, "titulo": "Reseña Histórica Oficial (Parte II: 2010 – 2018)", "imagen": ""},
    {"numero": 3, "slideIndex": 2, "titulo": "Reseña Histórica Oficial (Parte III: 2018 – 2024)", "imagen": ""},
    {"numero": 4, "slideIndex": 3, "titulo": "Galería de Ex Comandantes Generales (1976 – 1983)", "imagen": ""},
    {"numero": 5, "slideIndex": 4, "titulo": "Galería de Ex Comandantes Generales (1985 – 1990)", "imagen": ""},
    {"numero": 6, "slideIndex": 5, "titulo": "Galería de Ex Comandantes Generales (1991 – 1999)", "imagen": ""},
    {"numero": 7, "slideIndex": 6, "titulo": "Galería de Ex Comandantes Generales (2010 – 2016)", "imagen": ""},
    {"numero": 8, "slideIndex": 7, "titulo": "Galería de Ex Comandantes Generales (2017 – 2026)", "imagen": ""},
    {"numero": 9, "slideIndex": 8, "titulo": "Heráldica y Simbología del Escudo", "imagen": ""},
    {"numero": 10, "slideIndex": 9, "titulo": "Lema: Siempre Listos, Venceremos", "imagen": ""},
    {"numero": 11, "slideIndex": 10, "titulo": "Grito de Guerra y Mística Blindada", "imagen": ""}
]

slides_en = [
    {"numero": 1, "slideIndex": 0, "titulo": "Official Historical Summary (Part I: 1974 – 2010)", "imagen": ""},
    {"numero": 2, "slideIndex": 1, "titulo": "Official Historical Summary (Part II: 2010 – 2018)", "imagen": ""},
    {"numero": 3, "slideIndex": 2, "titulo": "Official Historical Summary (Part III: 2018 – 2024)", "imagen": ""},
    {"numero": 4, "slideIndex": 3, "titulo": "Gallery of Former Commanding Generals (1976 – 1983)", "imagen": ""},
    {"numero": 5, "slideIndex": 4, "titulo": "Gallery of Former Commanding Generals (1985 – 1990)", "imagen": ""},
    {"numero": 6, "slideIndex": 5, "titulo": "Gallery of Former Commanding Generals (1991 – 1999)", "imagen": ""},
    {"numero": 7, "slideIndex": 6, "titulo": "Gallery of Former Commanding Generals (2010 – 2016)", "imagen": ""},
    {"numero": 8, "slideIndex": 7, "titulo": "Gallery of Former Commanding Generals (2017 – 2026)", "imagen": ""},
    {"numero": 9, "slideIndex": 8, "titulo": "Heraldry and Shield Symbolism", "imagen": ""},
    {"numero": 10, "slideIndex": 9, "titulo": "Motto: Always Ready, We Shall Overcome", "imagen": ""},
    {"numero": 11, "slideIndex": 10, "titulo": "War Cry and Armored Mystique", "imagen": ""}
]

slides_qu = [
    {"numero": 1, "slideIndex": 0, "titulo": "Wiñay Kawsay Willakuy (Ñawpaq Kaq: 1974 – 2010)", "imagen": ""},
    {"numero": 2, "slideIndex": 1, "titulo": "Wiñay Kawsay Willakuy (Iskay Kaq: 2010 – 2018)", "imagen": ""},
    {"numero": 3, "slideIndex": 2, "titulo": "Wiñay Kawsay Willakuy (Kimsa Kaq: 2018 – 2024)", "imagen": ""},
    {"numero": 4, "slideIndex": 3, "titulo": "Ñawpaq Umalliqkunaq Wankin (1976 – 1983)", "imagen": ""},
    {"numero": 5, "slideIndex": 4, "titulo": "Ñawpaq Umalliqkunaq Wankin (1985 – 1990)", "imagen": ""},
    {"numero": 6, "slideIndex": 5, "titulo": "Ñawpaq Umalliqkunaq Wankin (1991 – 1999)", "imagen": ""},
    {"numero": 7, "slideIndex": 6, "titulo": "Ñawpaq Umalliqkunaq Wankin (2010 – 2016)", "imagen": ""},
    {"numero": 8, "slideIndex": 7, "titulo": "Ñawpaq Umalliqkunaq Wankin (2017 – 2026)", "imagen": ""},
    {"numero": 9, "slideIndex": 8, "titulo": "Wiphala Unanchakuna Escudomanta", "imagen": ""},
    {"numero": 10, "slideIndex": 9, "titulo": "Rimay: Wiñay Listos, Venceremos", "imagen": ""},
    {"numero": 11, "slideIndex": 10, "titulo": "Awqay Qapariy Blindada Mística nisqa", "imagen": ""}
]

for div in div_data.get('divisiones', []):
    for b in div.get('brigadas', []):
        if b.get('id') == '6-brig-blind':
            b['slides'] = slides_es
            if 'language' in b:
                if 'es' in b['language']:
                    b['language']['es']['slides'] = slides_es
                if 'en' in b['language']:
                    b['language']['en']['slides'] = slides_en
                if 'qu' in b['language']:
                    b['language']['qu']['slides'] = slides_qu

with open(div_path, 'w', encoding='utf-8') as f:
    json.dump(div_data, f, indent=2, ensure_ascii=False)
print("Updated divisiones.json successfully!")

# Update unit_database.json
udb_path = r'c:\Proyectos\Interactivo\mvp_ejercito\pantalla_4_divisiones\src\data\unit_database.json'
with open(udb_path, 'r', encoding='utf-8') as f:
    udb_data = json.load(f)

for k in ['6-brig-blind', '6brigadablindada', '6ª BRIGADA Blindada', '6ª BRIGADA BLINDADA']:
    if k in udb_data:
        udb_data[k]['slides'] = slides_es
        if 'language' in udb_data[k]:
            if 'es' in udb_data[k]['language']:
                udb_data[k]['language']['es']['slides'] = slides_es
            if 'en' in udb_data[k]['language']:
                udb_data[k]['language']['en']['slides'] = slides_en
            if 'qu' in udb_data[k]['language']:
                udb_data[k]['language']['qu']['slides'] = slides_qu

with open(udb_path, 'w', encoding='utf-8') as f:
    json.dump(udb_data, f, indent=2, ensure_ascii=False)
print("Updated unit_database.json successfully!")

