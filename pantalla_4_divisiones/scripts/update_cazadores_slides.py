import json

cazadores_slides = [
    {"numero": 1, "slideIndex": 0, "titulo": "Reseña Histórica e Información Institucional", "imagen": ""},
    {"numero": 2, "slideIndex": 1, "titulo": "Galería de Ex Comandantes Generales (2009 – 2017)", "imagen": ""},
    {"numero": 3, "slideIndex": 2, "titulo": "Galería de Ex Comandantes Generales (2018 – 2027)", "imagen": ""},
    {"numero": 4, "slideIndex": 3, "titulo": "Heráldica y Simbología del Escudo", "imagen": ""},
    {"numero": 5, "slideIndex": 4, "titulo": "Lema: Honor, Sacrificio y Audacia", "imagen": ""},
    {"numero": 6, "slideIndex": 5, "titulo": "Grito de Guerra", "imagen": "" }
]

# 1. Update divisiones.json
div_path = 'c:/Proyectos/Interactivo/mvp_ejercito/pantalla_4_divisiones/src/data/divisiones.json'
with open(div_path, 'r', encoding='utf-8') as f:
    data = json.load(f)

for div in data['divisiones']:
    if div['id'] == 'III-DE':
        for b in div.get('brigadas', []):
            if b['id'] == 'agrup-antitanque-3':
                b['slides'] = cazadores_slides
                b['escudo'] = '/assets/divisiones/cazadores_assets/escudo_cazadores.jpeg'
                for lang in ['es', 'en', 'qu']:
                    if lang in b.get('language', {}):
                        b['language'][lang]['slides'] = cazadores_slides
                print('Updated agrup-antitanque-3 in divisiones.json')

with open(div_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)
print('Saved divisiones.json')

# 2. Update unit_database.json
db_path = 'c:/Proyectos/Interactivo/mvp_ejercito/pantalla_4_divisiones/src/data/unit_database.json'
with open(db_path, 'r', encoding='utf-8') as f:
    db = json.load(f)

updated_keys = 0
for k, v in db.items():
    if 'cazadores' in k.lower() and 'antitanque' in k.lower() and ('3' in k or 'n3' in k.lower()):
        v['slides'] = cazadores_slides
        v['escudo'] = '/assets/divisiones/cazadores_assets/escudo_cazadores.jpeg'
        if 'language' in v:
            for lang in ['es', 'en', 'qu']:
                if lang in v['language']:
                    v['language'][lang]['slides'] = cazadores_slides
        updated_keys += 1
        print(f'Updated key in unit_database.json: {k}')

with open(db_path, 'w', encoding='utf-8') as f:
    json.dump(db, f, indent=2, ensure_ascii=False)
print(f'Saved unit_database.json, updated {updated_keys} keys')
