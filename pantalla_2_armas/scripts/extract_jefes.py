import os
import json
import pptx
from PIL import Image
import io

pptx_path = r"c:\Proyectos\Interactivo\Interactivo\ArmasyServicios\JEFES DEL COMANDO CONJUTO.pptx"
output_img_dir = r"c:\Proyectos\Interactivo\mvp_ejercito\pantalla_2_armas\public\assets\jefes_ccffaa"
os.makedirs(output_img_dir, exist_ok=True)

prs = pptx.Presentation(pptx_path)

jefes = []
orden_counter = 1

for slide_idx in range(1, len(prs.slides)):
    slide = prs.slides[slide_idx]
    
    pics = []
    names = []
    bios = []
    
    for s in slide.shapes:
        if s.shape_type == pptx.enum.shapes.MSO_SHAPE_TYPE.PICTURE:
            pics.append(s)
        elif s.has_text_frame:
            full_text = "\n".join(p.text.strip() for p in s.text_frame.paragraphs if p.text.strip())
            if len(full_text) > 120:
                bios.append((s.top, full_text))
            else:
                lines = [p.text.strip() for p in s.text_frame.paragraphs if p.text.strip()]
                names.append((s.top, lines))
                
    pics.sort(key=lambda p: p.top)
    names.sort(key=lambda n: n[0])
    bios.sort(key=lambda b: b[0])
    
    count = len(pics)
    for i in range(count):
        pic_shape = pics[i]
        name_lines = names[i][1]
        bio_text = bios[i][1]
        
        # Parse name, grade, period
        raw_nombre = name_lines[0] if len(name_lines) > 0 else ""
        raw_periodo = name_lines[1] if len(name_lines) > 1 else ""
        
        # Determine grade from raw_nombre or bio
        grado = "General de División"
        nombre_clean = raw_nombre
        if raw_nombre.startswith("GRAL DIV"):
            grado = "General de División"
            nombre_clean = raw_nombre.replace("GRAL DIV", "").strip()
        elif raw_nombre.startswith("GRAL EJTO."):
            grado = "General de Ejército"
            nombre_clean = raw_nombre.replace("GRAL EJTO.", "").strip()
        elif raw_nombre.startswith("GRAL. EJTO."):
            grado = "General de Ejército"
            nombre_clean = raw_nombre.replace("GRAL. EJTO.", "").strip()
        elif "General de Ejército" in bio_text[:100]:
            grado = "General de Ejército"
        elif "General de División" in bio_text[:100]:
            grado = "General de División"
            
        periodo_clean = raw_periodo.replace("PRESIDENTE DEL CCFFAA", "").replace("JEFE DEL CCFFAA", "").replace("JEFE  DEL CCFFAA", "").strip()
        
        img_filename = f"ccffaa_{orden_counter:03d}.jpg"
        img_path = os.path.join(output_img_dir, img_filename)
        
        # Save image
        image_bytes = pic_shape.image.blob
        pil_img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        pil_img.save(img_path, format="JPEG", quality=95)
        
        item = {
            "id": f"ccffaa_{orden_counter:03d}",
            "orden": orden_counter,
            "paginaPdf": slide_idx + 1,
            "nombreCompleto": raw_nombre.strip(),
            "nombre": nombre_clean.strip(),
            "grado": grado,
            "cargo": raw_periodo.strip(),
            "periodo": periodo_clean if periodo_clean else raw_periodo.strip(),
            "biografia": bio_text.strip(),
            "imagen": f"/assets/jefes_ccffaa/{img_filename}",
            "resolucionOriginal": f"{pil_img.width}x{pil_img.height}"
        }
        jefes.append(item)
        print(f"[{orden_counter:02d}] {item['nombreCompleto']} | {item['periodo']} | Img: {img_filename} ({pil_img.width}x{pil_img.height})")
        orden_counter += 1

json_path = r"c:\Proyectos\Interactivo\mvp_ejercito\pantalla_2_armas\src\data\jefes_comando_conjunto.json"
with open(json_path, "w", encoding="utf-8") as f:
    json.dump(jefes, f, ensure_ascii=False, indent=2)

print(f"\nSuccessfully generated {len(jefes)} entries in {json_path}")
