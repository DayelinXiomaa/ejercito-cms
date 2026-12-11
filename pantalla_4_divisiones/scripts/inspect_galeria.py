import fitz

pdf_path = r'c:\Proyectos\Interactivo\Interactivo\Divisiones_Brigadas\GALERIA III DE EX CMDTES GRALES.pdf'
doc = fitz.open(pdf_path)

for page_idx in range(1, len(doc)):
    page = doc[page_idx]
    image_list = page.get_images(full=True)
    text_blocks = page.get_text('blocks')
    print(f'=== PAGE {page_idx + 1} (Images: {len(image_list)}) ===')
    # sort blocks by x position to see left to right order
    sorted_blocks = sorted(text_blocks, key=lambda b: (b[1] // 100, b[0]))
    for b in sorted_blocks:
        txt = b[4].strip().replace('\n', ' | ')
        if txt and 'EJ' not in txt and 'EX COMANDANTES' not in txt:
            print(f'  Text at x={b[0]:.1f}, y={b[1]:.1f}: {txt}')
    
    # get image rects on page
    img_info = []
    for img in image_list:
        xref = img[0]
        rects = page.get_image_rects(xref)
        base_img = doc.extract_image(xref)
        for r in rects:
            img_info.append((r.x0, r.y0, r.x1, r.y1, xref, base_img['ext'], base_img['width'], base_img['height']))
    img_info.sort(key=lambda x: x[0]) # sort left to right
    for idx, (x0, y0, x1, y1, xref, ext, w, h) in enumerate(img_info):
        print(f'  Image at x={x0:.1f}, y={y0:.1f}: {w}x{h} ({ext}), xref={xref}')
