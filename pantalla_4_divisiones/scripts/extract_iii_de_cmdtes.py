import fitz
import os
import json

pdf_path = r'c:\Proyectos\Interactivo\Interactivo\Divisiones_Brigadas\GALERIA III DE EX CMDTES GRALES.pdf'
out_dir = r'c:\Proyectos\Interactivo\mvp_ejercito\pantalla_4_divisiones\public\assets\divisiones\iii_de_cmdtes'
os.makedirs(out_dir, exist_ok=True)

doc = fitz.open(pdf_path)

slides_data = []

# Process pages 2 to 10 (index 1 to 9)
for page_idx in range(1, len(doc)):
    page = doc[page_idx]
    
    # Render page to high-res pixmap (scale 2.0 or 3.0)
    zoom = 2.0
    mat = fitz.Matrix(zoom, zoom)
    pix = page.get_pixmap(matrix=mat)
    
    # Save full slide image just in case
    slide_num = page_idx + 1
    slide_img_name = f'slide_{slide_num}.jpg'
    pix.save(os.path.join(out_dir, slide_img_name))
    
    # Get image rects (excluding header banners: y < 150 or y > 500)
    img_list = page.get_images(full=True)
    commander_rects = []
    for img in img_list:
        xref = img[0]
        rects = page.get_image_rects(xref)
        for r in rects:
            # commanders are in the middle of page (y between 180 and 350)
            if r.y0 > 150 and r.y1 < 450:
                commander_rects.append((r, xref))
    
    # Sort commander images left to right
    commander_rects.sort(key=lambda item: item[0].x0)
    
    # Get all text blocks
    blocks = page.get_text('blocks')
    # Filter out header
    cmd_texts = []
    for b in blocks:
        txt = b[4].strip()
        if 'EJ' in txt or 'EX COMANDANTES' in txt or not txt:
            continue
        cmd_texts.append(b)
    
    # Group text blocks by commander (proximity to commander image x center)
    print(f"\n--- SLIDE {slide_num} --- (Found {len(commander_rects)} photos, {len(cmd_texts)} text blocks)")
    
    commanders_in_slide = []
    for c_idx, (r, xref) in enumerate(commander_rects):
        # crop commander image from high-res page pixmap
        # r is in points, pix is zoomed
        crop_box = fitz.Rect(r.x0 * zoom, r.y0 * zoom, r.x1 * zoom, r.y1 * zoom)
        # Create a new pixmap for crop
        # or use fitz.Pixmap(pix, crop_box)
        # Let's crop:
        try:
            # We can also extract the raw image if it has high resolution
            base_img = doc.extract_image(xref)
            ext = base_img["ext"]
            cmd_img_name = f'cmdte_p{slide_num}_{c_idx + 1}.{ext}'
            cmd_img_path = os.path.join(out_dir, cmd_img_name)
            with open(cmd_img_path, 'wb') as f:
                f.write(base_img["image"])
        except Exception as e:
            print("Error extracting image:", e)
            cmd_img_name = ""

        # Find matching text blocks underneath this photo (x near r.x0..r.x1, y > r.y1)
        photo_cx = (r.x0 + r.x1) / 2
        matching_texts = []
        for b in cmd_texts:
            b_cx = (b[0] + b[2]) / 2
            if abs(b_cx - photo_cx) < 80 and b[1] >= r.y0:
                matching_texts.append(b)
        
        # Sort matching texts by y position
        matching_texts.sort(key=lambda b: b[1])
        combined_text = " | ".join([b[4].strip().replace('\n', ' ') for b in matching_texts])
        print(f"  Cmdte {c_idx + 1}: Photo at x={r.x0:.1f} -> Text: {combined_text}")

