import json
import os
import sys
import time
import urllib.request
import urllib.parse

DATA_DIR = os.path.join(os.path.dirname(__file__), '..', 'src', 'data')
CG_PATH = os.path.join(DATA_DIR, 'comandantes_generales.json')
JC_PATH = os.path.join(DATA_DIR, 'jefes_comando_conjunto.json')
CACHE_PATH = os.path.join(DATA_DIR, 'translations_cache.json')

# Cargar caché existente si existe
cache = {}
if os.path.exists(CACHE_PATH):
    try:
        with open(CACHE_PATH, 'r', encoding='utf-8') as f:
            cache = json.load(f)
    except Exception as e:
        print("Error leyendo cache:", e)

def save_cache():
    with open(CACHE_PATH, 'w', encoding='utf-8') as f:
        json.dump(cache, f, ensure_ascii=False, indent=2)

def translate_text(text: str, target_lang: str) -> str:
    if not text or not text.strip():
        return ""
    cache_key = f"{target_lang}:{text.strip()}"
    if cache_key in cache:
        return cache[cache_key]
    
    # Dividir en fragmentos si el texto es muy largo (>1500 chars)
    chunks = []
    if len(text) > 1500:
        sentences = text.split('. ')
        current_chunk = []
        current_len = 0
        for s in sentences:
            if current_len + len(s) > 1200 and current_chunk:
                chunks.append('. '.join(current_chunk) + '.')
                current_chunk = [s]
                current_len = len(s)
            else:
                current_chunk.append(s)
                current_len += len(s)
        if current_chunk:
            chunks.append('. '.join(current_chunk))
    else:
        chunks = [text]

    translated_chunks = []
    for chunk in chunks:
        chunk_clean = chunk.strip()
        if not chunk_clean:
            continue
        c_key = f"{target_lang}:{chunk_clean}"
        if c_key in cache:
            translated_chunks.append(cache[c_key])
            continue

        attempts = 0
        chunk_trans = ""
        while attempts < 3:
            try:
                url = f"https://translate.googleapis.com/translate_a/single?client=gtx&sl=es&tl={target_lang}&dt=t&q=" + urllib.parse.quote(chunk_clean)
                req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
                with urllib.request.urlopen(req, timeout=10) as res:
                    data = json.loads(res.read().decode('utf-8'))
                    chunk_trans = ''.join([x[0] for x in data[0] if x and len(x) > 0 and x[0]])
                if chunk_trans:
                    cache[c_key] = chunk_trans
                    time.sleep(0.15)
                    break
            except Exception as ex:
                attempts += 1
                time.sleep(1.0 * attempts)
        
        if not chunk_trans:
            chunk_trans = chunk_clean  # fallback
        translated_chunks.append(chunk_trans)

    result = ' '.join(translated_chunks)
    cache[cache_key] = result
    return result

GRADO_MAP = {
    "Generalísimo": {"en": "Generalissimo", "qu": "Generalísimo"},
    "Gran Mariscal": {"en": "Grand Marshal", "qu": "Hatun Mariscal"},
    "General de Ejército": {"en": "General of the Army", "qu": "Awqaqpacha General"},
    "General de División": {"en": "Major General", "qu": "División General"},
    "General de Brigada": {"en": "Brigadier General", "qu": "Brigada General"},
    "General": {"en": "General", "qu": "General"},
    "Coronel": {"en": "Colonel", "qu": "Coronel"}
}

def translate_cargo(cargo_es: str, target: str) -> str:
    if not cargo_es:
        return ""
    if target == 'en':
        c = cargo_es.replace("PRESIDENTE DEL CCFFAA", "CHAIRMAN OF THE JOINT COMMAND")
        c = c.replace("JEFE DEL CCFFAA", "CHIEF OF THE JOINT COMMAND")
        c = c.replace("JEFE  DEL CCFFAA", "CHIEF OF THE JOINT COMMAND")
        c = c.replace("ACTUALIDAD", "PRESENT")
        return c
    elif target == 'qu':
        c = cargo_es.replace("PRESIDENTE DEL CCFFAA", "CCFFAA HATUN UMALLIQ")
        c = c.replace("JEFE DEL CCFFAA", "CCFFAA HATUN PUSAQ")
        c = c.replace("JEFE  DEL CCFFAA", "CCFFAA HATUN PUSAQ")
        c = c.replace("ACTUALIDAD", "KUNAN PACHA")
        return c
    return cargo_es

def process_comandantes():
    print("Iniciando traducción de Comandantes Generales...")
    with open(CG_PATH, 'r', encoding='utf-8') as f:
        comandantes = json.load(f)

    total = len(comandantes)
    for i, c in enumerate(comandantes):
        cid = c.get('id', f'cmdte_{i+1}')
        nombre = c.get('nombreCompleto', '')
        bio = c.get('biografia', '')
        grado = c.get('grado', '')

        # Grado translations
        if grado in GRADO_MAP:
            c['grado_en'] = GRADO_MAP[grado]['en']
            c['grado_qu'] = GRADO_MAP[grado]['qu']
        else:
            c['grado_en'] = grado
            c['grado_qu'] = grado

        # Biografia EN
        if not c.get('biografia_en') or len(c.get('biografia_en', '')) < 20:
            print(f"[{i+1}/{total}] Traduciendo EN: {nombre}")
            c['biografia_en'] = translate_text(bio, 'en')
        
        # Biografia QU
        if not c.get('biografia_qu') or len(c.get('biografia_qu', '')) < 20:
            print(f"[{i+1}/{total}] Traduciendo QU: {nombre}")
            c['biografia_qu'] = translate_text(bio, 'qu')

        if (i + 1) % 10 == 0:
            save_cache()
            with open(CG_PATH, 'w', encoding='utf-8') as f:
                json.dump(comandantes, f, ensure_ascii=False, indent=2)
            print(f"Progreso guardado: {i+1}/{total}")

    save_cache()
    with open(CG_PATH, 'w', encoding='utf-8') as f:
        json.dump(comandantes, f, ensure_ascii=False, indent=2)
    print("¡Comandantes Generales traducidos y guardados con éxito!")

def process_jefes():
    print("Iniciando traducción de Jefes del Comando Conjunto...")
    with open(JC_PATH, 'r', encoding='utf-8') as f:
        jefes = json.load(f)

    total = len(jefes)
    for i, j in enumerate(jefes):
        jid = j.get('id', f'ccffaa_{i+1}')
        nombre = j.get('nombreCompleto', '')
        bio = j.get('biografia', '')
        grado = j.get('grado', '')
        cargo = j.get('cargo', '')

        # Grado translations
        if grado in GRADO_MAP:
            j['grado_en'] = GRADO_MAP[grado]['en']
            j['grado_qu'] = GRADO_MAP[grado]['qu']
        else:
            j['grado_en'] = grado
            j['grado_qu'] = grado

        # Cargo translations
        j['cargo_en'] = translate_cargo(cargo, 'en')
        j['cargo_qu'] = translate_cargo(cargo, 'qu')

        # Biografia EN
        if not j.get('biografia_en') or len(j.get('biografia_en', '')) < 20:
            print(f"[{i+1}/{total}] Traduciendo EN CCFFAA: {nombre}")
            j['biografia_en'] = translate_text(bio, 'en')

        # Biografia QU
        if not j.get('biografia_qu') or len(j.get('biografia_qu', '')) < 20:
            print(f"[{i+1}/{total}] Traduciendo QU CCFFAA: {nombre}")
            j['biografia_qu'] = translate_text(bio, 'qu')

    save_cache()
    with open(JC_PATH, 'w', encoding='utf-8') as f:
        json.dump(jefes, f, ensure_ascii=False, indent=2)
    print("¡Jefes del Comando Conjunto traducidos y guardados con éxito!")

if __name__ == '__main__':
    process_comandantes()
    process_jefes()
    print("Proceso de traducción completado al 100%.")
