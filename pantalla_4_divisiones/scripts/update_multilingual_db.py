import json

db_path = r'c:\Proyectos\Interactivo\mvp_ejercito\pantalla_4_divisiones\src\data\unit_database.json'
with open(db_path, 'r', encoding='utf-8') as f:
    db = json.load(f)

slides_es = [
    {
        "numero": 2,
        "slideIndex": 1,
        "titulo": "Creación, Traslados y Denominación Actual",
        "imagen": "/assets/divisiones/btn_633_slides/es/slide_2.png"
    },
    {
        "numero": 3,
        "slideIndex": 2,
        "titulo": "Patrono: Cap EP Ilich Montesinos Quiroz",
        "imagen": "/assets/divisiones/btn_633_slides/es/slide_3.png"
    },
    {
        "numero": 4,
        "slideIndex": 3,
        "titulo": "Acción Heroica en el VRAEM",
        "imagen": "/assets/divisiones/btn_633_slides/es/slide_4.png"
    },
    {
        "numero": 5,
        "slideIndex": 4,
        "titulo": "Galería de Ex Comandantes BTN FFEE N° 613",
        "imagen": "/assets/divisiones/btn_633_slides/es/slide_5.png"
    },
    {
        "numero": 6,
        "slideIndex": 5,
        "titulo": "Galería de Ex Comandantes BTN INF PA N° 633",
        "imagen": "/assets/divisiones/btn_633_slides/es/slide_6.png"
    },
    {
        "numero": 7,
        "slideIndex": 6,
        "titulo": "Heráldica y Simbología del Batallón",
        "imagen": "/assets/divisiones/btn_633_slides/es/slide_7.png"
    },
    {
        "numero": 8,
        "slideIndex": 7,
        "titulo": "Lema Institucional: «Patria, Amazonía y Vida»",
        "imagen": "/assets/divisiones/btn_633_slides/es/slide_8.png"
    },
    {
        "numero": 9,
        "slideIndex": 8,
        "titulo": "Operaciones y Despliegue en la Amazonía",
        "imagen": "/assets/divisiones/btn_633_slides/es/slide_9.png"
    },
    {
        "numero": 10,
        "slideIndex": 9,
        "titulo": "Ejército del Perú - ¡Gracias!",
        "imagen": "/assets/divisiones/btn_633_slides/es/slide_10.png"
    }
]

slides_en = [
    {
        "numero": 2,
        "slideIndex": 1,
        "titulo": "Creation, Redeployments and Current Designation",
        "imagen": "/assets/divisiones/btn_633_slides/en/slide_2.png"
    },
    {
        "numero": 3,
        "slideIndex": 2,
        "titulo": "Patron: Captain EP Ilich Montesinos Quiroz",
        "imagen": "/assets/divisiones/btn_633_slides/en/slide_3.png"
    },
    {
        "numero": 4,
        "slideIndex": 3,
        "titulo": "Heroic Action in the VRAEM",
        "imagen": "/assets/divisiones/btn_633_slides/en/slide_4.png"
    },
    {
        "numero": 5,
        "slideIndex": 4,
        "titulo": "Former Commanders - BTN FFEE No. 613",
        "imagen": "/assets/divisiones/btn_633_slides/en/slide_5.png"
    },
    {
        "numero": 6,
        "slideIndex": 5,
        "titulo": "Commanders - BTN INF PROTEC AMAZ No. 633",
        "imagen": "/assets/divisiones/btn_633_slides/en/slide_6.png"
    },
    {
        "numero": 7,
        "slideIndex": 6,
        "titulo": "Heraldry and Symbolism of the Battalion",
        "imagen": "/assets/divisiones/btn_633_slides/en/slide_7.png"
    },
    {
        "numero": 8,
        "slideIndex": 7,
        "titulo": "Unit Motto: «Patria, Amazonía y Vida»",
        "imagen": "/assets/divisiones/btn_633_slides/en/slide_8.png"
    },
    {
        "numero": 9,
        "slideIndex": 8,
        "titulo": "Amazon Protection Operations",
        "imagen": "/assets/divisiones/btn_633_slides/en/slide_9.png"
    },
    {
        "numero": 10,
        "slideIndex": 9,
        "titulo": "Army of Peru - Thank You!",
        "imagen": "/assets/divisiones/btn_633_slides/en/slide_10.png"
    }
]

slides_qu = [
    {
        "numero": 2,
        "slideIndex": 1,
        "titulo": "Kamasqa, Astasqakuna chaymanta Kunan Suti",
        "imagen": "/assets/divisiones/btn_633_slides/qu/slide_2.png"
    },
    {
        "numero": 3,
        "slideIndex": 2,
        "titulo": "Patron: Capitán EP Ilich Montesinos Quiroz",
        "imagen": "/assets/divisiones/btn_633_slides/qu/slide_3.png"
    },
    {
        "numero": 4,
        "slideIndex": 3,
        "titulo": "Hatun Awqa Maqanakuy VRAEM Suyupi",
        "imagen": "/assets/divisiones/btn_633_slides/qu/slide_4.png"
    },
    {
        "numero": 5,
        "slideIndex": 4,
        "titulo": "Ñawpaq Umalliqkuna - BTN FFEE N° 613",
        "imagen": "/assets/divisiones/btn_633_slides/qu/slide_5.png"
      },
    {
        "numero": 6,
        "slideIndex": 5,
        "titulo": "Umalliqkuna - BTN INF PROTEC AMAZ N° 633",
        "imagen": "/assets/divisiones/btn_633_slides/qu/slide_6.png"
    },
    {
        "numero": 7,
        "slideIndex": 6,
        "titulo": "Huñupa Sananpa Chaymanta Unanchan",
        "imagen": "/assets/divisiones/btn_633_slides/qu/slide_7.png"
    },
    {
        "numero": 8,
        "slideIndex": 7,
        "titulo": "Huñupa Leman: «Patria, Amazonía y Vida»",
        "imagen": "/assets/divisiones/btn_633_slides/qu/slide_8.png"
    },
    {
        "numero": 9,
        "slideIndex": 8,
        "titulo": "Amazonía Amachay Ruwaykuna",
        "imagen": "/assets/divisiones/btn_633_slides/qu/slide_9.png"
    },
    {
        "numero": 10,
        "slideIndex": 9,
        "titulo": "Piruw Awqaqkuna - ¡Sullpayki!",
        "imagen": "/assets/divisiones/btn_633_slides/qu/slide_10.png"
    }
]

target_keys = [
    'batallndeinfanteradeselvadeproteccindelaamazonan633',
    'BATALLÓN DE INFANTERÍA DE SELVA DE PROTECCIÓN DE LA AMAZONÍA N° 633',
    'Batallón de Infantería de Selva de Protección de la Amazonía N° 633',
    'bispan633',
    'BIS PA N° 633',
    'batallondeinfanteriadeselvadeprotecciondelaamazonian633'
]

for k in target_keys:
    if k in db:
        db[k]['slides'] = slides_es
        if 'language' not in db[k]:
            db[k]['language'] = {}
        if 'es' not in db[k]['language']:
            db[k]['language']['es'] = {}
        if 'en' not in db[k]['language']:
            db[k]['language']['en'] = {}
        if 'qu' not in db[k]['language']:
            db[k]['language']['qu'] = {}

        db[k]['language']['es']['slides'] = slides_es
        db[k]['language']['en']['slides'] = slides_en
        db[k]['language']['qu']['slides'] = slides_qu

with open(db_path, 'w', encoding='utf-8') as f:
    json.dump(db, f, indent=2, ensure_ascii=False)

print("Updated unit_database.json with language-specific slides for ES, EN, and QU!")
