import fitz
import json
import os
import re
from PIL import Image
import io

pdf_path = r'c:\Proyectos\Interactivo\Interactivo\ArmasyServicios\nuevo\GALERIA CMDTES GRALES.pdf'
out_img_dir = r'c:\Proyectos\Interactivo\mvp_ejercito\pantalla_2_armas\public\assets\comandantes'
out_json_path = r'c:\Proyectos\Interactivo\mvp_ejercito\pantalla_2_armas\src\data\comandantes_generales.json'

os.makedirs(out_img_dir, exist_ok=True)
os.makedirs(os.path.dirname(out_json_path), exist_ok=True)

doc = fitz.open(pdf_path)

MONTHS_REGEX_PART = r'(?:ENE|FEB|MAR|ABR|ABRL|MAY|JUN|JUL|AGO|SET|SEP|OCT|NOV|DIC)'
PERIOD_REGEX = re.compile(
    rf'((?:{MONTHS_REGEX_PART}\s*\d{{4}}|\d{{4}})\s*[\–\-\—\s]+\s*(?:{MONTHS_REGEX_PART}\s*\d{{4}}|\d{{4}}|ACTUALIDAD|PRESENTE)|\b\d{{4}}\b)',
    re.IGNORECASE
)

commanders = []
commander_id = 1

for page_idx in range(1, len(doc)):
    page_num = page_idx + 1
    page = doc[page_idx]
    
    # 1. Images
    page_images = []
    for img_info in page.get_images():
        xref = img_info[0]
        rects = page.get_image_rects(xref)
        y0 = rects[0].y0 if rects else 0
        page_images.append({'xref': xref, 'y0': y0})
    page_images.sort(key=lambda x: x['y0'])
    
    # 2. Text blocks
    blocks = page.get_text('blocks')
    blocks = [b for b in blocks if b[4].strip()]
    
    # Biographies: wide blocks
    bios = [b for b in blocks if (b[2] - b[0] > 350 or len(b[4].strip()) > 80)]
    bios.sort(key=lambda x: x[1])
    
    # Labels: narrow blocks
    labels = [b for b in blocks if (b[2] - b[0] <= 350 and len(b[4].strip()) <= 80)]
    labels.sort(key=lambda x: x[1])
    
    count = len(bios)
    
    # Pre-calculate label pairs for this page
    label_pairs = []
    if page_num == 2:
        label_pairs = [
            (labels[0][4] if len(labels) > 0 else '', labels[1][4] if len(labels) > 1 else ''),
            (labels[2][4] if len(labels) > 2 else '', labels[3][4] if len(labels) > 3 else ''),
            ('GRAL. BRIG. RAMÓN HERRERA Y RODADO', labels[4][4] if len(labels) > 4 else 'FEB 1823 – MAY 1823')
        ]
    elif page_num == 13:
        label_pairs = [
            (labels[0][4], labels[1][4]),
            (labels[2][4], ''), # will parse regex
            (labels[3][4], labels[4][4])
        ]
    elif page_num == 14:
        label_pairs = [
            ('CRL. ISAAC RECAVARREN FLORES', 'ABR 1883 – JUN 1883'),
            (labels[0][4], labels[1][4]),
            (labels[2][4], labels[3][4])
        ]
    elif page_num == 15:
        label_pairs = [
            ('CRL. JUSTINIANO BORGOÑO CASTAÑEDA', labels[0][4]),
            (labels[1][4], labels[2][4]),
            (labels[3][4], labels[4][4])
        ]
    elif page_num == 22:
        label_pairs = [
            ('GRAL. BRIG. PEDRO PABLO MARTÍNEZ LEDESMA', labels[0][4]),
            (labels[1][4], labels[2][4]),
            (labels[3][4], labels[4][4])
        ]
    elif page_num == 34:
        label_pairs = [
            ('GRAL. DIV. LUIS EDGARDO MERCADO JARRÍN', labels[0][4]),
            (labels[1][4], labels[2][4]),
            (labels[3][4], labels[4][4])
        ]
    elif page_num == 47:
        label_pairs = [
            (labels[0][4], labels[1][4]),
            ('GRAL. EJTO. LUIS HUMBERTO RAMOS HUME', labels[2][4]),
            (labels[3][4], labels[4][4])
        ]
    elif page_num == 49:
        label_pairs = [
            (labels[0][4] + ' ' + (labels[1][4].split('\n')[0] if '\n' in labels[1][4] else ''),
             labels[1][4].split('\n')[1] if '\n' in labels[1][4] else labels[1][4])
        ]
    elif page_num == 50:
        label_pairs = [
            ('GRAL. EJTO. DAVID GUILLERMO OJEDA PARRA', 'DIC 2022 – DIC 2023'),
            (labels[2][4], labels[3][4])
        ]
    elif page_num == 51:
        label_pairs = [
            (labels[0][4], 'ENE 2026 – ACTUALIDAD')
        ]
    else:
        # Standard: 2 labels per bio
        for k in range(count):
            l1 = labels[2*k][4] if 2*k < len(labels) else ''
            l2 = labels[2*k+1][4] if 2*k+1 < len(labels) else ''
            label_pairs.append((l1, l2))
            
    for i in range(count):
        bio_block = bios[i]
        bio_text = bio_block[4].strip()
        
        # Save image
        img_filename = f"cmdte_{commander_id:03d}.jpg"
        img_filepath = os.path.join(out_img_dir, img_filename)
        
        if i < len(page_images):
            xref = page_images[i]['xref']
            base_image = doc.extract_image(xref)
            image_bytes = base_image['image']
            
            pil_img = Image.open(io.BytesIO(image_bytes))
            if pil_img.mode in ('RGBA', 'P'):
                pil_img = pil_img.convert('RGB')
            pil_img.save(img_filepath, format='JPEG', quality=95)
            
        # Extract name and period
        pair = label_pairs[i]
        combined_label = f"{pair[0]} {pair[1]}".strip()
        
        # Remove any trailing name attached to bio
        if '\nGRAL EJTO. LU' in bio_text:
            bio_text = bio_text.split('\nGRAL EJTO. LU')[0].strip()
            
        name = ""
        periodo = ""
        
        match = PERIOD_REGEX.search(combined_label)
        if match:
            periodo = match.group(1).strip()
            name = (combined_label[:match.start()] + " " + combined_label[match.end():]).strip()
        else:
            name = combined_label
            
        # Clean specific anomalies
        if commander_id == 28:
            name = "GRAL. BRIG. ISIDRO FRISANCHO"
            periodo = "OCT 1862 – ABR 1863"
        elif commander_id == 75:
            name = "GRAL. DIV. LUIS FRANCISCO ESCUDERO P."
            periodo = "1945"
            
        # Clean formatting
        name = ' '.join(name.replace('\n', ' ').split())
        periodo = ' '.join(periodo.replace('\n', ' ').split())
        
        # Standardize period dashes
        periodo = re.sub(r'[\-\—]', '–', periodo)
        periodo = re.sub(r'(\S)–(\S)', r'\1 – \2', periodo)
        periodo = re.sub(r'(\S)–', r'\1 – ', periodo)
        periodo = re.sub(r'–(\S)', r' – \1', periodo)
        periodo = ' '.join(periodo.split())
        
        # Determine rank
        upper_name = name.upper()
        grado = ""
        if 'GRALISÍMO' in upper_name or 'GRALISIMO' in upper_name:
            grado = 'Generalísimo'
        elif 'GRAL. EJTO' in upper_name or 'GRAL EJTO' in upper_name:
            grado = 'General de Ejército'
        elif 'GRAL. DIV' in upper_name or 'GRAL DIV' in upper_name:
            grado = 'General de División'
        elif 'GRAL. BRIG' in upper_name or 'GRAL BRIG' in upper_name:
            grado = 'General de Brigada'
        elif 'GRAL.' in upper_name or 'GRAL ' in upper_name:
            grado = 'General'
        elif 'MARISCAL' in upper_name:
            grado = 'Gran Mariscal'
        elif 'CRL.' in upper_name or 'CRL ' in upper_name or upper_name.startswith('CRL'):
            grado = 'Coronel'
        elif 'TTE. CRL.' in upper_name or 'TTE CRL' in upper_name:
            grado = 'Teniente Coronel'
            
        clean_bio = ' '.join(bio_text.split())
        
        commanders.append({
            "id": f"cmdte_{commander_id:03d}",
            "orden": commander_id,
            "paginaPdf": page_num,
            "nombreCompleto": name,
            "grado": grado,
            "periodo": periodo,
            "biografia": clean_bio,
            "imagen": f"/assets/comandantes/{img_filename}"
        })
        
        commander_id += 1

with open(out_json_path, 'w', encoding='utf-8') as f:
    json.dump(commanders, f, ensure_ascii=False, indent=2)

print(f"Total processed: {len(commanders)}")
