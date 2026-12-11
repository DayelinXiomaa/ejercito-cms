import fitz
import os
import io
from PIL import Image

folder = r'c:\Proyectos\Interactivo\Interactivo\Divisiones_Brigadas'
target = [f for f in os.listdir(folder) if '6a BRIG BLIN' in f and f.endswith('.pdf')][0]
pdf_path = os.path.join(folder, target)
doc = fitz.open(pdf_path)

out_dir = r'c:\Proyectos\Interactivo\mvp_ejercito\pantalla_4_divisiones\public\assets\divisiones\6a_brig_blin'
os.makedirs(out_dir, exist_ok=True)

# 1. Extract Official Shield from Page 11 (xref 17) or Page 1
page11 = doc[10] # Page 11
base_shield = doc.extract_image(17)
shield_path = os.path.join(out_dir, "escudo_6a_brig_blin.png")
with open(shield_path, "wb") as f:
    f.write(base_shield["image"])
print(f"Saved shield to {shield_path} ({base_shield['width']}x{base_shield['height']})")

# Also let's extract or render high-res shield
pix_shield = page11.get_pixmap(clip=fitz.Rect(32.0, 136.5, 342.8, 485.1), matrix=fitz.Matrix(3.0, 3.0))
pix_shield.save(os.path.join(out_dir, "escudo_6a_brig_blin_clean.png"))

# 2. Extract Commanders from Pages 5 to 10
# Page 5: 1976 - 1983
# Page 6: 1985 - 1990
# Page 7: 1991 - 1999
# Page 8: 2010 - 2016
# Page 9: 2017 - 2024
# Page 10: 2026

cmdtes_meta = {
    5: [
        {"grado": "GRAL BRIG", "nombre": "C. DE VINATEA A.", "periodo": "1976"},
        {"grado": "GRAL BRIG", "nombre": "R. ORJEDA C.", "periodo": "1978"},
        {"grado": "GRAL BRIG", "nombre": "M. JIMENEZ R.", "periodo": "1980"},
        {"grado": "GRAL BRIG", "nombre": "R. BRICEÑO Z.", "periodo": "1982"},
        {"grado": "GRAL BRIG", "nombre": "J. ZEGARRA D.", "periodo": "1983"},
    ],
    6: [
        {"grado": "GRAL BRIG", "nombre": "P. VILLANUEVA V.", "periodo": "1985"},
        {"grado": "GRAL BRIG", "nombre": "R. BENAVIDES U.", "periodo": "1986"},
        {"grado": "GRAL BRIG", "nombre": "F. SANCHEZ A.", "periodo": "1987"},
        {"grado": "GRAL BRIG", "nombre": "R. ROBLES E.", "periodo": "1989"},
        {"grado": "GRAL BRIG", "nombre": "J. PICON A.", "periodo": "1990"},
    ],
    7: [
        {"grado": "GRAL BRIG", "nombre": "F. NEYRA G.", "periodo": "1991"},
        {"grado": "GRAL BRIG", "nombre": "P. CORREA F.", "periodo": "1994"},
        {"grado": "GRAL BRIG", "nombre": "W. CALLE G.", "periodo": "1996"},
        {"grado": "GRAL BRIG", "nombre": "V. OLIVARI A.", "periodo": "1998"},
        {"grado": "GRAL BRIG", "nombre": "V. PALACIOS L.", "periodo": "1999"},
    ],
    8: [
        {"grado": "CRL EP", "nombre": "L. AGUILAR A.", "periodo": "2010"},
        {"grado": "CRL EP", "nombre": "M. VALVERDE N.", "periodo": "2011"},
        {"grado": "GRAL BRIG", "nombre": "O. RETO O.", "periodo": "2012"},
        {"grado": "GRAL BRIG", "nombre": "A. TORRICO L.", "periodo": "2014"},
        {"grado": "GRAL BRIG", "nombre": "O. VARGAS O.", "periodo": "2016"},
    ],
    9: [
        {"grado": "GRAL BRIG", "nombre": "M. DE LA VEGA P.", "periodo": "2017"},
        {"grado": "GRAL BRIG", "nombre": "J. LEÓN R.", "periodo": "2018"},
        {"grado": "GRAL BRIG", "nombre": "L. RIVERA P.", "periodo": "2020"},
        {"grado": "GRAL BRIG", "nombre": "C. ORREGO A.", "periodo": "2022"},
        {"grado": "GRAL BRIG", "nombre": "E. ALCALDE M.", "periodo": "2024"},
    ],
    10: [
        {"grado": "GRAL BRIG", "nombre": "N. BALLESTEROS R.", "periodo": "2026"}
    ]
}

extracted_data = {}

for pno, expected_cmds in cmdtes_meta.items():
    page = doc[pno - 1]
    img_list = page.get_images(full=True)
    commander_rects = []
    for img in img_list:
        xref = img[0]
        rects = page.get_image_rects(xref)
        for r in rects:
            # Exclude header and footer banners
            if r.y0 > 120 and r.y1 < 480 and (r.x1 - r.x0) > 80:
                commander_rects.append((r, xref))
    
    # Sort left to right
    commander_rects.sort(key=lambda item: item[0].x0)
    print(f"\nPage {pno}: Found {len(commander_rects)} photos for {len(expected_cmds)} commanders")
    
    extracted_data[pno] = []
    for c_idx, (r, xref) in enumerate(commander_rects):
        base_img = doc.extract_image(xref)
        meta = expected_cmds[c_idx] if c_idx < len(expected_cmds) else {"grado": "", "nombre": f"cmd_{c_idx+1}", "periodo": ""}
        
        # Clean slug for filename
        slug = meta["nombre"].lower().replace(' ', '_').replace('.', '').replace('ñ', 'n').replace('á', 'a').replace('é', 'e').replace('í', 'i').replace('ó', 'o').replace('ú', 'u')
        fname = f"cmdte_p{pno}_{c_idx+1}_{slug}.jpg"
        fpath = os.path.join(out_dir, fname)
        
        # Check orientation: if width > height and rect height > width, rotate 90 deg clockwise
        raw_w = base_img["width"]
        raw_h = base_img["height"]
        needs_rot = (raw_w > raw_h and r.height > r.width)
        
        img_obj = Image.open(io.BytesIO(base_img["image"]))
        if needs_rot:
            img_obj = img_obj.transpose(Image.ROTATE_270)
            print(f"  Rotated 90° CW: {fname}")
        
        img_obj.save(fpath, "JPEG", quality=95)
        print(f"  Saved {fname} ({img_obj.width}x{img_obj.height}) for {meta['grado']} {meta['nombre']} ({meta['periodo']})")
        
        extracted_data[pno].append({
            "grado": meta["grado"],
            "nombre": meta["nombre"],
            "periodo": meta["periodo"],
            "foto": f"/assets/divisiones/6a_brig_blin/{fname}"
        })

print("\nAsset extraction complete!")

