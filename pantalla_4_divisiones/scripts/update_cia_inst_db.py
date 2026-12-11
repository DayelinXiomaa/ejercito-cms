import json

slides_es = [
    { 'numero': 1, 'slideIndex': 0, 'titulo': 'Reseña Histórica e Información Institucional', 'imagen': '' },
    { 'numero': 2, 'slideIndex': 1, 'titulo': 'Reseña Biográfica del Patrono: Tte Inf Williams Leyva Cárdenas', 'imagen': '' },
    { 'numero': 3, 'slideIndex': 2, 'titulo': 'Galería de Ex Comandantes (2009 – 2015)', 'imagen': '' },
    { 'numero': 4, 'slideIndex': 3, 'titulo': 'Galería de Ex Comandantes (2016 – 2026)', 'imagen': '' },
    { 'numero': 5, 'slideIndex': 4, 'titulo': 'Heráldica y Simbología del Escudo', 'imagen': '' },
    { 'numero': 6, 'slideIndex': 5, 'titulo': 'Lema Oficial: «Un Solo Puño, Un Solo Corazón»', 'imagen': '' },
    { 'numero': 7, 'slideIndex': 6, 'titulo': 'Mística y Doctrina de Instrucción Técnica', 'imagen': '' }
]

slides_en = [
    { 'numero': 1, 'slideIndex': 0, 'titulo': 'Historical Overview and Institutional Information', 'imagen': '' },
    { 'numero': 2, 'slideIndex': 1, 'titulo': 'Biographical Sketch of the Patron: 1st Lt Williams Leyva Cárdenas', 'imagen': '' },
    { 'numero': 3, 'slideIndex': 2, 'titulo': 'Former Commanders Gallery (2009 – 2015)', 'imagen': '' },
    { 'numero': 4, 'slideIndex': 3, 'titulo': 'Former Commanders Gallery (2016 – 2026)', 'imagen': '' },
    { 'numero': 5, 'slideIndex': 4, 'titulo': 'Heraldry and Unit Shield Symbolism', 'imagen': '' },
    { 'numero': 6, 'slideIndex': 5, 'titulo': 'Official Motto: «One Single Fist, One Single Heart»', 'imagen': '' },
    { 'numero': 7, 'slideIndex': 6, 'titulo': 'Antitank Instruction Mystique and Doctrine', 'imagen': '' }
]

slides_qu = [
    { 'numero': 1, 'slideIndex': 0, 'titulo': 'Wiñay Kawsay Willakuy chaymanta Willaykuna', 'imagen': '' },
    { 'numero': 2, 'slideIndex': 1, 'titulo': 'Patrono Williams Leyva Cárdenas Kawsay Willakuy', 'imagen': '' },
    { 'numero': 3, 'slideIndex': 2, 'titulo': 'Ñawpaq Umalliqkunaq Wankin (2009 – 2015)', 'imagen': '' },
    { 'numero': 4, 'slideIndex': 3, 'titulo': 'Ñawpaq Umalliqkunaq Wankin (2016 – 2026)', 'imagen': '' },
    { 'numero': 5, 'slideIndex': 4, 'titulo': 'Wiphala Unanchakuna Escudomanta', 'imagen': '' },
    { 'numero': 6, 'slideIndex': 5, 'titulo': 'Rimay: «Huk Makilla, Huk Sunqulla»', 'imagen': '' },
    { 'numero': 7, 'slideIndex': 6, 'titulo': 'Yachachiy Mística Antitanque nisqa', 'imagen': '' }
]

unit_path = r'c:\Proyectos\Interactivo\mvp_ejercito\pantalla_4_divisiones\src\data\unit_database.json'
with open(unit_path, 'r', encoding='utf-8') as f:
    unit_data = json.load(f)

escudo_path = '/assets/divisiones/cia_inst_ap_tec_3/escudo_cia_inst_ap_tec_clean.png'

keys_to_update = [
    'compaadeinstruccindeapoyotcnicon3',
    'compañíadeinstruccióndeapoyotécnicon°3',
    'COMPAÑÍA DE INSTRUCCIÓN DE APOYO TÉCNICO N° 3',
    'compañía-de-instrucción-de-apoyo-técnico-n°-3',
    'compañiadeinstrucciondeapoyotecnicon3',
    'ciainstruccionyapoyotecnico',
    'ciainstruccionyapoyotecnicon3',
    'centrodeinstruccionyapoyotecniconro3',
    'centro-de-instruccion-y-apoyo-tecnico-nro-3'
]

base_entry = {
    'nombre': 'COMPAÑÍA DE INSTRUCCIÓN DE APOYO TÉCNICO N° 3',
    'tipo': 'Unidad Orgánica',
    'alias': '«Tte Williams Leyva Cárdenas»',
    'sede': 'Fuerte Arica, Locumba, Tacna',
    'creacion': '14 de agosto de 2009 (R.M. N° 779-2009/DE/EP)',
    'resena': 'La Compañía de Instrucción y Apoyo Técnico N° 3 «Tte Williams Leyva Cárdenas» fue creada mediante Resolución Ministerial N° 779-2009/DE/EP el 14 de agosto de 2009 en Lima, como elemento fundamental de doctrina y especialización de la Región Militar del Sur y del Agrupamiento Antitanque «Cazadores» N° 3.\n\nHa tenido como sedes históricas el Cuartel General del Ejército en San Borja, Fuerte Hoyos Rubio en el Rímac, Cuartel San Martín en Miraflores, COEDE en Chorrillos, Cuartel Albarracín en Tacna y actualmente en el Fuerte Arica de Locumba.\n\nTiene la misión de capacitar, certificar y brindar soporte técnico integral en los modernos sistemas de misiles antitanque SPIKE-IR, SPIKE LR y KORNET-E.',
    'escudo': escudo_path,
    'unidades': [],
    'slides': slides_es,
    'language': {
        'es': {
            'nombre': 'COMPAÑÍA DE INSTRUCCIÓN DE APOYO TÉCNICO N° 3',
            'resena': 'La Compañía de Instrucción y Apoyo Técnico N° 3 «Tte Williams Leyva Cárdenas» fue creada mediante Resolución Ministerial N° 779-2009/DE/EP el 14 de agosto de 2009 en Lima, como elemento fundamental de doctrina y especialización de la Región Militar del Sur y del Agrupamiento Antitanque «Cazadores» N° 3.\n\nHa tenido como sedes históricas el Cuartel General del Ejército en San Borja, Fuerte Hoyos Rubio en el Rímac, Cuartel San Martín en Miraflores, COEDE en Chorrillos, Cuartel Albarracín en Tacna y actualmente en el Fuerte Arica de Locumba.\n\nTiene la misión de capacitar, certificar y brindar soporte técnico integral en los modernos sistemas de misiles antitanque SPIKE-IR, SPIKE LR y KORNET-E.',
            'slides': slides_es
        },
        'en': {
            'nombre': 'INSTRUCTION AND TECHNICAL SUPPORT COMPANY NO. 3',
            'resena': 'The Instruction and Technical Support Company No. 3 «1st Lt Williams Leyva Cárdenas» was established by Ministerial Resolution No. 779-2009/DE/EP on August 14, 2009, in Lima, as the doctrinal and specialized core of the Antitank Group "Cazadores" No. 3 and the 3rd Army Division.',
            'slides': slides_en
        },
        'qu': {
            'nombre': 'COMPAÑÍA DE INSTRUCCIÓN Y APOYO TÉCNICO N° 3',
            'resena': 'Compañía de Instrucción y Apoyo Técnico N° 3 «Tte Williams Leyva Cárdenas»qa 14 agosto 2009 p’unchawmi Lima llaqtapi kamasqa karqan Resolución Ministerial N° 779-2009/DE/EP nisqawan, Agrupamiento Antitanque «Cazadores» N° 3 nisqapa yachachiynin kananpaq.',
            'slides': slides_qu
        }
    }
}

for k in keys_to_update:
    unit_data[k] = base_entry
    print(f'Set {k} in unit_database.json')

with open(unit_path, 'w', encoding='utf-8') as f:
    json.dump(unit_data, f, indent=2, ensure_ascii=False)
print('unit_database.json saved successfully')

