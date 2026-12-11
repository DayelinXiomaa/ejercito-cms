import fitz
import os
import json
import io
from PIL import Image

pdf_path = r'c:\Proyectos\Interactivo\Interactivo\Divisiones_Brigadas\GALERIA IV DE EX CMDTES GRALES.pdf'
out_dir = r'c:\Proyectos\Interactivo\mvp_ejercito\pantalla_4_divisiones\public\assets\divisiones\iv_de_cmdtes'
os.makedirs(out_dir, exist_ok=True)

doc = fitz.open(pdf_path)

slides_data = []

# Slide metadata definition based on slides 2, 3, 4, 5
slide_info = {
    2: {
        "badge": "HISTORIAL DE COMANDO • 2008 A 2011",
        "periodo": "2008 – 2011",
        "commanders": [
            {
                "grado": "GRAL BRIG",
                "nombre": "R. FLORES C.",
                "periodo": "ENE 2008 – DIC 2008"
            },
            {
                "grado": "GRAL DIV",
                "nombre": "R. MONCADA N.",
                "periodo": "ENE 2009 – DIC 2009"
            },
            {
                "grado": "GRAL DIV",
                "nombre": "L. CABRERA P.",
                "periodo": "ENE 2010 – DIC 2010"
            },
            {
                "grado": "GRAL DIV",
                "nombre": "V. MONTES B.",
                "periodo": "ENE 2011 – DIC 2011"
            }
        ]
    },
    3: {
        "badge": "HISTORIAL DE COMANDO • 2012 A 2014",
        "periodo": "2012 – 2014",
        "commanders": [
            {
                "grado": "GRAL DIV",
                "nombre": "R. HURTADO M.",
                "periodo": "ENE 2012 – MAY 2012"
            },
            {
                "grado": "GRAL BRIG",
                "nombre": "C. DIAZ P.",
                "periodo": "JUN 2012 – OCT 2013"
            },
            {
                "grado": "GRAL DIV",
                "nombre": "R. FLORES C.",
                "periodo": "NOV 2013 – DIC 2013"
            },
            {
                "grado": "GRAL DIV",
                "nombre": "L. LONGA L.",
                "periodo": "ENE 2014 – JUN 2014"
            }
        ]
    },
    4: {
        "badge": "HISTORIAL DE COMANDO • 2014 A 2019",
        "periodo": "2014 – 2019",
        "commanders": [
            {
                "grado": "GRAL DIV",
                "nombre": "W. ASTUDILLO S.",
                "periodo": "JUL 2014 – DIC 2015"
            },
            {
                "grado": "GRAL BRIG",
                "nombre": "F. ACOSTA R.",
                "periodo": "ENE 2016 – SET 2016"
            },
            {
                "grado": "GRAL DIV",
                "nombre": "M. GOMEZ DE LA TORRES A.",
                "periodo": "OCT 2016 – OCT 2018"
            },
            {
                "grado": "GRAL DIV",
                "nombre": "A. VILLARROEL R.",
                "periodo": "NOV 2018 – DIC 2019"
            }
        ]
    },
    5: {
        "badge": "HISTORIAL DE COMANDO • 2019 A 2025",
        "periodo": "2019 – 2025",
        "commanders": [
            {
                "grado": "GRAL DIV",
                "nombre": "O. RIOS A.",
                "periodo": "DIC 2019 – DIC 2021"
            },
            {
                "grado": "GRAL DIV",
                "nombre": "M. GONZALES B.",
                "periodo": "ENE 2022 – DIC 2023"
            },
            {
                "grado": "GRAL DIV",
                "nombre": "H. MOLINA C.",
                "periodo": "ENE 2024 – DIC 2025"
            }
        ]
    }
}

for page_idx in range(1, len(doc)):
    slide_num = page_idx + 1
    page = doc[page_idx]

    # Save high-res full slide image
    pix = page.get_pixmap(matrix=fitz.Matrix(2.0, 2.0))
    pix.save(os.path.join(out_dir, f'slide_{slide_num}.jpg'))

    img_list = page.get_images(full=True)
    commander_rects = []
    for img in img_list:
        xref = img[0]
        rects = page.get_image_rects(xref)
        for r in rects:
            if r.y0 > 150 and r.y1 < 460 and (r.x1 - r.x0) > 80:
                commander_rects.append((r, xref))
    
    commander_rects.sort(key=lambda item: item[0].x0)
    print(f"Slide {slide_num}: {len(commander_rects)} photos found")

    slide_entry = {
        "slideNumero": slide_num - 1,
        "pdfSlide": slide_num,
        "badge": slide_info[slide_num]["badge"],
        "periodo": slide_info[slide_num]["periodo"],
        "commanders": []
    }

    expected_cmds = slide_info[slide_num]["commanders"]

    for c_idx, (r, xref) in enumerate(commander_rects):
        base_img = doc.extract_image(xref)
        ext = base_img["ext"]
        cmd_img_name = f'cmdte_p{slide_num}_{c_idx + 1}.{ext}'
        cmd_img_path = os.path.join(out_dir, cmd_img_name)
        
        # Check if the image needs rotation:
        # In Slide 2 (all 4 commanders) and Slide 3 (1st commander),
        # the raw photos were stored in landscape (width > height)
        # while placed portrait on the slide. Rotate 90 degrees clockwise (ROTATE_270).
        raw_w = base_img["width"]
        raw_h = base_img["height"]
        needs_rotation = (slide_num == 2) or (slide_num == 3 and c_idx == 0) or (raw_w > raw_h and r.height > r.width)

        if needs_rotation:
            img_obj = Image.open(io.BytesIO(base_img["image"]))
            img_obj = img_obj.transpose(Image.ROTATE_270)
            img_obj.save(cmd_img_path, 'JPEG', quality=95)
            print(f"  Extracted & Rotated 90° CW: {cmd_img_name} ({img_obj.width}x{img_obj.height})")
        else:
            with open(cmd_img_path, 'wb') as f:
                f.write(base_img["image"])
            print(f"  Extracted: {cmd_img_name} ({base_img['width']}x{base_img['height']})")

        cmd_data = expected_cmds[c_idx] if c_idx < len(expected_cmds) else {
            "grado": "",
            "nombre": "",
            "periodo": ""
        }

        slide_entry["commanders"].append({
            "grado": cmd_data["grado"],
            "nombre": cmd_data["nombre"],
            "periodo": cmd_data["periodo"],
            "foto": f"/assets/divisiones/iv_de_cmdtes/{cmd_img_name}?v=2"
        })

    slides_data.append(slide_entry)

json_out_path = r'c:\Proyectos\Interactivo\mvp_ejercito\pantalla_4_divisiones\src\data\iv_de_ex_cmdtes.json'
with open(json_out_path, 'w', encoding='utf-8') as f:
    json.dump(slides_data, f, ensure_ascii=False, indent=2)

print(f"\nWrote JSON to {json_out_path}")
