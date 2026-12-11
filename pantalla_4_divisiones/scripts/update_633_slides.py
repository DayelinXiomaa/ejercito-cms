import json
import os

db_path = r'c:\Proyectos\Interactivo\mvp_ejercito\pantalla_4_divisiones\src\data\unit_database.json'
with open(db_path, 'r', encoding='utf-8') as f:
    db = json.load(f)

slides_data = [
    {
        "numero": 2,
        "slideIndex": 1,
        "titulo": "Creación, Traslados y Denominación Actual",
        "imagen": "/assets/divisiones/btn_633_slides/slide_2.png"
    },
    {
        "numero": 3,
        "slideIndex": 2,
        "titulo": "Patrono: Cap EP Ilich Montesinos Quiroz",
        "imagen": "/assets/divisiones/btn_633_slides/slide_3.png"
    },
    {
        "numero": 4,
        "slideIndex": 3,
        "titulo": "Acción Heroica en el VRAEM",
        "imagen": "/assets/divisiones/btn_633_slides/slide_4.png"
    },
    {
        "numero": 5,
        "slideIndex": 4,
        "titulo": "Galería de Ex Comandantes BTN FFEE N° 613",
        "imagen": "/assets/divisiones/btn_633_slides/slide_5.png"
    },
    {
        "numero": 6,
        "slideIndex": 5,
        "titulo": "Galería de Ex Comandantes BTN INF PA N° 633",
        "imagen": "/assets/divisiones/btn_633_slides/slide_6.png"
    },
    {
        "numero": 7,
        "slideIndex": 6,
        "titulo": "Heráldica y Simbología del Batallón",
        "imagen": "/assets/divisiones/btn_633_slides/slide_7.png"
    },
    {
        "numero": 8,
        "slideIndex": 7,
        "titulo": "Lema Institucional: «Patria, Amazonía y Vida»",
        "imagen": "/assets/divisiones/btn_633_slides/slide_8.png"
    },
    {
        "numero": 9,
        "slideIndex": 8,
        "titulo": "Operaciones y Despliegue en la Amazonía",
        "imagen": "/assets/divisiones/btn_633_slides/slide_9.png"
    },
    {
        "numero": 10,
        "slideIndex": 9,
        "titulo": "Ejército del Perú - ¡Gracias!",
        "imagen": "/assets/divisiones/btn_633_slides/slide_10.png"
    }
]

resena_es = (
    "Mediante la Resolución Ministerial N.° 164-2012/DE/EP del 7 de febrero de 2012, se creó el Batallón de Fuerzas Especiales "
    "«CAP Ilich Montesinos Quiroz» N.° 613 en la región Puno, con sede en Santa Rosa, como unidad orgánica de la 6a Brigada de Fuerzas Especiales - III División de Ejército.\n\n"
    "Posteriormente, mediante Resolución del Comandante General del Ejército Nº 00538/COTE/V-1.a del 20 de julio de 2015, se dispuso su traslado a las instalaciones del "
    "Escuadrón Antitanque «Tte. Rufino Albarracín Berríos» N.° 6, en la provincia de Tarata (Tacna), unidad orgánica de la 3a Brigada de Caballería - Tacna.\n\n"
    "En el año 2018, por disposición del Comando de Operaciones Terrestres del Ejército, la unidad fue desplazada a la provincia de Tambopata, región Madre de Dios, acantonándose en el Fuerte Teniente Acevedo.\n\n"
    "Finalmente, mediante la Resolución Ministerial N.° 00395-2024-DE del 26 de abril del 2024, se aprobó la creación, desactivación y cambio de denominación de diversas unidades orgánicas de la III DE, "
    "como parte de la Fase 1 del Plan de Estructura y Magnitud de la Fuerza al 2034. En virtud de esta norma, la unidad adoptó la denominación actual de Batallón de Infantería de Protección de la Amazonía N.° 633, "
    "integrada a la 2ª Brigada de Selva de Protección de la Amazonía.\n\n"
    "Su patrono institucional, el Capitán EP Ilich Montesinos Quiroz (Promoción «Cap. Raúl Jiménez Chávez» - 1999, Comando N.° 35), ofrendó su vida el 5 de octubre de 2010 durante operaciones contraterroristas "
    "en la quebrada Rondayacu, Monobamba (VRAEM), liderando heroicamente a su patrulla hasta neutralizar la columna enemiga.\n\n"
    "Su lema oficial es «PATRIA, AMAZONÍA Y VIDA», que simboliza el deber sagrado de salvaguardar el corazón verde del Perú y asegurar la continuidad de nuestra soberanía."
)

resena_en = (
    "Created by Ministerial Resolution N.° 164-2012/DE/EP on February 7, 2012, as the Batallón de Fuerzas Especiales \"CAP Ilich Montesinos Quiroz\" N.° 613 in Puno (Santa Rosa), "
    "under the 6th Special Forces Brigade - III Division of the Army.\n\n"
    "In 2015 it was transferred to Tarata (Tacna), and in 2018 redeployed to Tambopata, Madre de Dios (Fuerte Teniente Acevedo).\n\n"
    "Under Ministerial Resolution N.° 00395-2024-DE of April 26, 2024 (Force Structure and Magnitude Plan to 2034), it officially became the Batallón de Infantería de Protección de la Amazonía N.° 633 "
    "under the 2ª Brigada de Selva de Protección de la Amazonía.\n\n"
    "Its patron, Captain EP Ilich Montesinos Quiroz, heroically sacrificed his life on October 5, 2010, in the VRAEM while commanding his patrol against a narcoterrorist column.\n\n"
    "Its institutional motto is \"PATRIA, AMAZONÍA Y VIDA\" (Homeland, Amazon, and Life)."
)

resena_qu = (
    "Resolución Ministerial N.° 164-2012/DE/EP nisqawan kamasqa karqan 7 p'unchay febrero killapi 2012 watapi, Batallón de Fuerzas Especiales \"CAP Ilich Montesinos Quiroz\" N.° 613 sutiyuq Puno suyupi.\n\n"
    "2015 watapi Tarata (Tacna) llaqtaman astasqa karqan, 2018 watapitaq Tambopata, Madre de Dios suyuman (Fuerte Teniente Acevedo).\n\n"
    "Resolución Ministerial N.° 00395-2024-DE nisqawan 26 p'unchay abril killapi 2024 watapi, Batallón de Infantería de Protección de la Amazonía N.° 633 sutiwan riqsisqa kapurqan, 2ª Brigada de Selva de Protección de la Amazonía ukhupi.\n\n"
    "Patrononqa Capitán EP Ilich Montesinos Quiroz kawsayninta qurqan 5 p'unchay octubre killapi 2010 watapi VRAEM suyupi narcoterroristakunawan maqanakuspa.\n\n"
    "Lemanqa «PATRIA, AMAZONÍA Y VIDA» nisqam."
)

target_keys = [
    'batallndeinfanteradeselvadeproteccindelaamazonan633',
    'BATALLÓN DE INFANTERÍA DE SELVA DE PROTECCIÓN DE LA AMAZONÍA N° 633',
    'Batallón de Infantería de Selva de Protección de la Amazonía N° 633',
    'bispan633',
    'BIS PA N° 633',
    'batallondeinfanteriadeselvadeprotecciondelaamazonian633'
]

updated_count = 0
for k in target_keys:
    if k in db:
        db[k]['slides'] = slides_data
        db[k]['resena'] = resena_es
        db[k]['sede'] = 'Fuerte Teniente Acevedo, Tambopata, Madre de Dios'
        db[k]['creacion'] = 'R.M. N.° 164-2012 / R.M. N.° 00395-2024-DE'
        if 'language' not in db[k]:
            db[k]['language'] = {}
        db[k]['language']['es'] = {
            'nombre': 'BATALLÓN DE INFANTERÍA DE SELVA DE PROTECCIÓN DE LA AMAZONÍA N° 633',
            'resena': resena_es
        }
        db[k]['language']['en'] = {
            'nombre': 'BATALLÓN DE INFANTERÍA DE SELVA DE PROTECCIÓN DE LA AMAZONÍA N° 633',
            'resena': resena_en
        }
        db[k]['language']['qu'] = {
            'nombre': 'BATALLÓN DE INFANTERÍA DE SELVA DE PROTECCIÓN DE LA AMAZONÍA N° 633',
            'resena': resena_qu
        }
        updated_count += 1

print(f'Updated {updated_count} entries in unit_database.json')

with open(db_path, 'w', encoding='utf-8') as f:
    json.dump(db, f, indent=2, ensure_ascii=False)

print('Successfully saved unit_database.json')
