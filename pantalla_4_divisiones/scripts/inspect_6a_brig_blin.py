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

print(f"Loaded {target}, {len(doc)} pages.")

for pno in range(len(doc)):
    page = doc[pno]
    print(f"\n================ PAGE {pno+1} ================")
    
    # Save slide preview
    pix = page.get_pixmap(matrix=fitz.Matrix(2.0, 2.0))
    pix.save(os.path.join(out_dir, f"slide_{pno+1}.jpg"))
    
    # Text blocks
    blocks = page.get_text("blocks")
    for b in blocks:
        txt = b[4].strip().replace('\n', ' // ')
        if txt:
            print(f"  Text [{b[0]:.1f}, {b[1]:.1f}, {b[2]:.1f}, {b[3]:.1f}]: {txt[:100]}")
            
    # Images
    img_list = page.get_images(full=True)
    for img in img_list:
        xref = img[0]
        rects = page.get_image_rects(xref)
        base = doc.extract_image(xref)
        print(f"  Img xref {xref}: {base['width']}x{base['height']}, ext={base['ext']}, rects={rects}")

