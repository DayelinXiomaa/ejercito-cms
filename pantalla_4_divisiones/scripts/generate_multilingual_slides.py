import os
import shutil
import fitz

BASE_PDF = r'c:\Proyectos\Interactivo\Interactivo\Divisiones_Brigadas\RESEÑA HISTORIA DEL BTN INF PA N° 633.pdf'
OUT_DIR = r'c:\Proyectos\Interactivo\mvp_ejercito\pantalla_4_divisiones\public\assets\divisiones\btn_633_slides'

os.makedirs(os.path.join(OUT_DIR, 'es'), exist_ok=True)
os.makedirs(os.path.join(OUT_DIR, 'en'), exist_ok=True)
os.makedirs(os.path.join(OUT_DIR, 'qu'), exist_ok=True)

# Copy existing spanish slides to es/ directory
for i in range(2, 11):
    src = os.path.join(OUT_DIR, f'slide_{i}.png')
    dst = os.path.join(OUT_DIR, 'es', f'slide_{i}.png')
    if os.path.exists(src):
        shutil.copy2(src, dst)
print("Copied Spanish slides to es/ folder")

# Translations dictionary
TRANSLATIONS = {
    'en': {
        2: {
            'header': 'ARMY OF PERU',
            'blocks': [
                (fitz.Rect(19.9, 118.2, 934.4, 502.6),
                 'Through Ministerial Resolution No. 164-2012/DE/EP of February 7, 2012, the Special Forces Battalion "CAP Ilich Montesinos Quiroz" No. 613 was created in the Puno region, headquartered in Santa Rosa, as an organic unit of the 6th Special Forces Brigade - III Army Division.\n\n'
                 'Subsequently, through Resolution of the General Commander of the Army No. 00538/COTE/V-1.a of July 20, 2015, its transfer to the facilities of the Antitank Squadron "Tte. Rufino Albarracín Berríos" No. 6 in the province of Tarata (Tacna), organic unit of the 3rd Cavalry Brigade - Tacna, was ordered.\n\n'
                 'In 2018, by order of the Army Land Operations Command, the unit was redeployed to the province of Tambopata, Madre de Dios region, garrisoning at Fuerte Teniente Acevedo.\n\n'
                 'Finally, through Ministerial Resolution No. 00395-2024-DE of April 26, 2024, the creation, deactivation, and renaming of various organic units of the III Army Division was approved as part of Phase 1 of the Force Structure and Magnitude Plan to 2034. By virtue of this regulation, the unit adopted its current designation: Amazon Protection Infantry Battalion No. 633.',
                 18)
            ]
        },
        3: {
            'header': 'ARMY OF PERU',
            'blocks': [
                (fitz.Rect(39.3, 133.1, 626.0, 488.9),
                 'Born in La Merced, province of Chanchamayo, Captain EP Ilich Montesinos Quiroz distinguished himself by his military devotion, exemplary leadership, and the profound respect he inspired in his subordinates.\n\n'
                 'He began his military training at the age of 13 by entering the "Elías Aguirre" Military School in Chiclayo. Subsequently, he entered the Escuela Militar de Chorrillos "Coronel Francisco Bolognesi", graduating on December 14, 1999, as Second Lieutenant of the Engineer Branch, member of the 105th Class "Cap. Raúl Jiménez Chávez".\n\n'
                 'In 2003, he graduated as a Commando after successfully completing the XLII Regular Commando Course (Commando No. 35).',
                 17)
            ]
        },
        4: {
            'header': 'ARMY OF PERU',
            'blocks': [
                (fitz.Rect(107.3, 131.3, 852.8, 491.7),
                 'On October 5, 2010, at 31 years of age and serving in the 22nd Engineer Brigade, Captain EP Montesinos Quiroz participated in counter-terrorist operations in the Valley of the Apurímac, Ene, and Mantaro Rivers (VRAEM).\n\n'
                 'During operations in the Quebrada Rondayacu sector, Monobamba district, Jauja province (Junín region), his patrol made contact and engaged in intense armed combat against a column of narcoterrorist criminals.\n\n'
                 'Despite being severely wounded during the initial actions of combat, Captain EP Montesinos Quiroz displayed extraordinary military courage and esprit de corps, refusing to withdraw and continuing to direct the attack at the command of his patrol until neutralizing the enemy threat and eliminating one of the column ringleaders. Having achieved the tactical objective, he perished as a consequence of the severe wounds received in action.',
                 16)
            ]
        },
        5: {
            'header': 'ARMY OF PERU',
            'blocks': [
                (fitz.Rect(69.2, 95.0, 875.5, 145.0),
                 'FORMER UNIT COMMANDERS - BTN FFEE No. 613',
                 28, True),
                (fitz.Rect(597.5, 435.0, 713.1, 460.0),
                 'AUG 2020 – 2021',
                 12, True)
            ]
        },
        6: {
            'header': 'ARMY OF PERU',
            'blocks': [
                (fitz.Rect(12.4, 75.0, 933.2, 125.0),
                 'FORMER & CURRENT COMMANDERS - BTN INF PROTEC AMAZ No. 633',
                 26, True)
            ]
        },
        7: {
            'header': 'ARMY OF PERU',
            'blocks': [
                (fitz.Rect(542.5, 142.0, 930.0, 170.0), 'AMAZON PROTECTION INFANTRY BATTALION No. 633', 14, True),
                (fitz.Rect(544.0, 198.0, 930.0, 225.0), 'SUN OF THE INCAS - INTI', 13, True),
                (fitz.Rect(546.1, 258.0, 940.0, 305.0), 'OPERATIONAL CAPABILITY OF MODERN TECHNOLOGICAL EQUIPMENT OF THE UNIT', 13, True),
                (fitz.Rect(545.8, 323.0, 940.0, 365.0), 'INFANTRY SOLDIER PROTECTING THE AMAZON OF PEM', 13, True),
                (fitz.Rect(545.4, 375.0, 940.0, 405.0), 'THE JUNGLE OF PEM PROTECTED AND REFORESTED', 13, True),
                (fitz.Rect(545.4, 422.0, 950.0, 468.0), 'WEAPONRY: SYMBOL OF THE UNIT COMBAT READINESS', 13, True),
                (fitz.Rect(545.4, 475.0, 940.0, 502.0), 'MOTTO OF THE UNIT', 13, True)
            ]
        },
        8: {
            'header': 'ARMY OF PERU',
            'blocks': [
                (fitz.Rect(14.3, 85.0, 930.3, 120.0),
                 'MOTTO OF THE AMAZON PROTECTION INFANTRY BATTALION No. 633\n«PATRIA, AMAZONÍA Y VIDA» (HOMELAND, AMAZON, AND LIFE)',
                 16, True),
                (fitz.Rect(22.8, 138.0, 930.7, 215.0),
                 'PATRIA (HOMELAND): Symbolizes our common home, the land that saw us born and for which we fight. The homeland is the legacy of our ancestors and the future of our generations. Defending it is an act of love and steadfast loyalty.',
                 14),
                (fitz.Rect(22.8, 226.0, 930.8, 305.0),
                 'AMAZONÍA (AMAZON): Represents the green heart of Peru, the lung of the world, and the cradle of millenary cultures. The Amazon is more than territory: it is a natural and spiritual treasure that demands respect, care, and continuous protection.',
                 14),
                (fitz.Rect(22.8, 315.0, 930.9, 415.0),
                 'VIDA (LIFE): Evokes the most sacred thing that exists. Human, animal, and plant life flourishes in the Amazon, and protecting it ensures the continuity of our country, the planet, and humanity. Life is the guiding principle of all military action in defense of nature and our people.',
                 14),
                (fitz.Rect(22.8, 426.0, 930.8, 505.0),
                 '«PATRIA, AMAZONÍA Y VIDA»: Expresses a profound conviction: the Army is at the service of the nation, committed to defending the jungle as the fountain of life, because protecting the Amazon is safeguarding the very essence of Peru.',
                 14)
            ]
        },
        9: {
            'header': 'ARMY OF PERU',
            'blocks': [
                (fitz.Rect(100.0, 475.0, 860.0, 510.0),
                 'AMAZON PROTECTION OPERATIONS • DEPLOYMENT IN MADRE DE DIOS',
                 16, True)
            ]
        },
        10: {
            'header': 'ARMY OF PERU',
            'blocks': [
                (fitz.Rect(350.0, 468.0, 610.0, 515.0),
                 'THANK YOU!',
                 36, True)
            ]
        }
    },
    'qu': {
        2: {
            'header': 'PERÚ MAMALLAQTA AWQAQKUNA',
            'blocks': [
                (fitz.Rect(19.9, 118.2, 934.4, 502.6),
                 'Resolución Ministerial N.° 164-2012/DE/EP nisqawan, 7 p\'unchay febrero killapi 2012 watapi, Batallón de Fuerzas Especiales "CAP Ilich Montesinos Quiroz" N.° 613 kamasqa karqan Puno suyupi, Santa Rosa llaqtapi tiyaspa, 6a Brigada de Fuerzas Especiales - III División de Ejército nisqapa ukunpi.\n\n'
                 'Chaymanta, Resolución del Comandante General del Ejército Nº 00538/COTE/V-1.a nisqawan, 20 p\'unchay julio killapi 2015 watapi, Escuadrón Antitanque "Tte. Rufino Albarracín Berríos" N.° 6 wasiman astasqa karqan, Tarata (Tacna) provinciapi, 3a Brigada de Caballería - Tacna nisqapa ukunpi.\n\n'
                 '2018 watapi, Comando de Operaciones Terrestres kamachisqanwan, kay huñu Tambopata provinciaman, Madre de Dios suyuman astasqa karqan, Fuerte Teniente Acevedo nisqapi tiyaykuspa.\n\n'
                 'Tukuypi, Resolución Ministerial N.° 00395-2024-DE nisqawan, 26 p\'unchay abril killapi 2024 watapi, III División de Ejército huñukuna wakmanta allichasqa karqan, Plan de Estructura y Magnitud de la Fuerza al 2034 nisqapa ñawpaq t\'aqanpi. Kay kamachiyninwan, kunan sutinta chaskirqan: Batallón de Infantería de Protección de la Amazonía N.° 633.',
                 17)
            ]
        },
        3: {
            'header': 'PERÚ MAMALLAQTA AWQAQKUNA',
            'blocks': [
                (fitz.Rect(39.3, 133.1, 626.0, 488.9),
                 'La Merced llaqtapi paqarisqa, Chanchamayo provinciapi, Capitán EP Ilich Montesinos Quiroz ancha riqsisqa karqan awqapuri sonqonwan, pusaq kayninwan chaymanta awqakunapa jatun yupaychayninta chaskisqanwan.\n\n'
                 '13 watayuq kaspa awqa puriy yachayninta qallarirqan Colegio Militar "Elías Aguirre" Chiclayo llaqtapi yaykuspa. Chaymanta, Escuela Militar de Chorrillos "Coronel Francisco Bolognesi" nisqaman yaykurqan, chaymanta lluqsirqan 14 p\'unchay diciembre killapi 1999 watapi Subteniente de Ingeniería kaspas, 105.ª Promoción "Cap. Raúl Jiménez Chávez" nisqapa ukunpi.\n\n'
                 'Hinallataq, 2003 watapi Comando tukuspa llikllachakurqan XLII Curso Regular de Comandos (Comando N.° 35) allin tukusqanrayku.',
                 16)
            ]
        },
        4: {
            'header': 'PERÚ MAMALLAQTA AWQAQKUNA',
            'blocks': [
                (fitz.Rect(107.3, 131.3, 852.8, 491.7),
                 '5 p\'unchay octubre killapi 2010 watapi, 31 watayuq kaspa, 22.ª Brigada de Ingeniería nisqapi llamk\'aspa, Capitán EP Montesinos Quiroz contraterrorista llamk\'aykunapi llamk\'arqan Apurímac, Ene y Mantaro (VRAEM) mayukunapi.\n\n'
                 'Rondayacu wayq\'opi, Monobamba distritopi, Jauja provinciapi (Junín suyu), patrullanqa narcoterrorista suwakunawan tupanarquspas sinchita maqanakurqanku.\n\n'
                 'Maqanakuy qallariyllanpi ancha k\'irisqa kaspapas, Capitán EP Montesinos Quiroz hatun awqa sonqota rikuchirqan, mana qhipaman kutispa patrullanta pusallarqan awqakunata chinkachinankama, umalliqnintapas wañuchispa. Tactical nisqa munayta hunt\'aruspa, k\'irisqankunarayku kawsayninta qurqan awqa llamk\'aypi.',
                 16)
            ]
        },
        5: {
            'header': 'PERÚ MAMALLAQTA AWQAQKUNA',
            'blocks': [
                (fitz.Rect(69.2, 95.0, 875.5, 145.0),
                 'ÑAWPAQ UMALLIQKUNA - BTN FFEE N° 613',
                 28, True),
                (fitz.Rect(597.5, 435.0, 713.1, 460.0),
                 'AGO 2020 – 2021',
                 12, True)
            ]
        },
        6: {
            'header': 'PERÚ MAMALLAQTA AWQAQKUNA',
            'blocks': [
                (fitz.Rect(12.4, 75.0, 933.2, 125.0),
                 'ÑAWPAQ CHAYMANTA KUNAN UMALLIQKUNA - BTN INF PROTEC AMAZ N° 633',
                 24, True)
            ]
        },
        7: {
            'header': 'PERÚ MAMALLAQTA AWQAQKUNA',
            'blocks': [
                (fitz.Rect(542.5, 142.0, 930.0, 170.0), 'BATALLÓN DE INFANTERÍA PA N° 633', 14, True),
                (fitz.Rect(544.0, 198.0, 930.0, 225.0), 'INTIKUNA INTI - TAYTA INTI', 13, True),
                (fitz.Rect(546.1, 258.0, 940.0, 305.0), 'KUNAN PACHA YACHAY LLAQTAQ LLANK\'AY ATIKUY', 13, True),
                (fitz.Rect(545.8, 323.0, 940.0, 365.0), 'INFANTERÍA AWQA AMAZONÍA PEM NISQATA AMACHASPA', 13, True),
                (fitz.Rect(545.4, 375.0, 940.0, 405.0), 'PEM MALLKI-SACHA SACHA SAYAICHIY CHAYMANTA REFORESTASQA', 13, True),
                (fitz.Rect(545.4, 422.0, 950.0, 468.0), 'ARMAKUY: AWQAY ATIPAYTA RIKUCHIQ', 13, True),
                (fitz.Rect(545.4, 475.0, 940.0, 502.0), 'HUÑUPA KAMAY LEWAN', 13, True)
            ]
        },
        8: {
            'header': 'PERÚ MAMALLAQTA AWQAQKUNA',
            'blocks': [
                (fitz.Rect(14.3, 85.0, 930.3, 120.0),
                 'BATALLÓN DE INFANTERÍA PA N° 633 NISQAPA LEMAN\n«PATRIA, AMAZONÍA Y VIDA»',
                 16, True),
                (fitz.Rect(22.8, 138.0, 930.7, 215.0),
                 'PATRIA (MAMALLAQTA): Llapa runapa wasintam rikuchin, maypichus paqarirqanchik chay allpatam amachanchik. Ñawpa taytanchikkunapa qillqasqanmi, hamuq runakunapa paqariyninmi. Amachayqa munakuywan hunt\'asqa sunqunchikpa rurayninmi.',
                 14),
                (fitz.Rect(22.8, 226.0, 930.8, 305.0),
                 'AMAZONÍA (SACHA SUYU): Piruwpa q\'omer sonqonmi, teqsi muyupa wayran, ñawpa kawsaykunapa paqariynin. Amazoníaqa manam allpallachu: allin kawsaypa qhapaq kayninmi, yupaychana, amachana sut\'imanta.',
                 14),
                (fitz.Rect(22.8, 315.0, 930.9, 415.0),
                 'VIDA (KAWSAY): Llapa kawsaymanta aswan santum. Runa, uywa, yura kawsaymi Amazoníapi wiñan, chayta amachayqa suyunchikpa, allpantinpa wiñay kawsaynintam takyachin. Kawsaymi llapa awqa ruwayta pusan pachamamata llaqtanchiktapas waqaychaspa.',
                 14),
                (fitz.Rect(22.8, 426.0, 930.8, 505.0),
                 '«PATRIA, AMAZONÍA Y VIDA»: Hatun iñiytam rikuchin: Awqaqkunam llaqtanchikpaq llamk\'an, sacha suyuta kawsay pukyu hina amachaspa, Amazoníata amachayqa Piruwpa sonqontam amachay.',
                 14)
            ]
        },
        9: {
            'header': 'PERÚ MAMALLAQTA AWQAQKUNA',
            'blocks': [
                (fitz.Rect(100.0, 475.0, 860.0, 510.0),
                 'AMAZONÍA PACHAMAMA AMACHAY RUWAYKUNA • MADRE DE DIOS',
                 16, True)
            ]
        },
        10: {
            'header': 'PERÚ MAMALLAQTA AWQAQKUNA',
            'blocks': [
                (fitz.Rect(350.0, 468.0, 610.0, 515.0),
                 '¡SULLPAYKI!',
                 36, True)
            ]
        }
    }
}

def generate_slides_for_lang(lang_code):
    print(f"\n--- Generating slides for: {lang_code.upper()} ---")
    doc = fitz.open(BASE_PDF)
    lang_data = TRANSLATIONS[lang_code]

    for page_idx in range(1, len(doc)):
        slide_num = page_idx + 1
        page = doc[page_idx]

        if slide_num in lang_data:
            s_data = lang_data[slide_num]

            # 1. Update Header if needed
            header_rect = fitz.Rect(668.7, 36.2, 933.2, 68.2)
            # Check if this page has the header
            page.add_redact_annot(header_rect, fill=(0.14, 0.28, 0.17)) # Dark military green background ribbon
            page.apply_redactions()
            hdr_text = s_data.get('header', 'ARMY OF PERU' if lang_code == 'en' else 'PERÚ MAMALLAQTA AWQAQKUNA')
            page.insert_textbox(header_rect, hdr_text, fontname='helv', fontsize=12, color=(1, 1, 1), align=fitz.TEXT_ALIGN_CENTER)

            # 2. Redact and insert each block
            for block_tuple in s_data.get('blocks', []):
                rect = block_tuple[0]
                text = block_tuple[1]
                size = block_tuple[2]
                is_bold = block_tuple[3] if len(block_tuple) > 3 else False

                page.add_redact_annot(rect, fill=(1, 1, 1))
                page.apply_redactions()

                font = 'hebo' if is_bold else 'helv'
                align = fitz.TEXT_ALIGN_CENTER if is_bold else fitz.TEXT_ALIGN_JUSTIFY
                page.insert_textbox(rect, text, fontname=font, fontsize=size, color=(0, 0, 0), align=align)

        # Render 2x (1920x1080)
        pix = page.get_pixmap(matrix=fitz.Matrix(2.0, 2.0))
        out_path = os.path.join(OUT_DIR, lang_code, f'slide_{slide_num}.png')
        pix.save(out_path)
        print(f"Saved {out_path} ({pix.width}x{pix.height})")

generate_slides_for_lang('en')
generate_slides_for_lang('qu')
print("\nAll multilingual slides generated successfully!")
