# Trims blank page margins from source-page PNGs (content itself untouched) so the
# question text is larger on phones. Usage: python3 tools/trim_images.py dist/workshop/question-images
import sys, os
from PIL import Image, ImageOps
d = sys.argv[1]
for f in sorted(os.listdir(d)):
    if not f.endswith('.png'): continue
    p = os.path.join(d, f); im = Image.open(p).convert('RGB')
    g = ImageOps.invert(im.convert('L')).point(lambda v: 255 if v > 60 else 0)
    w, h = g.size; px = g.load()
    # ignore near-full-height rules (columns inked in >60% of rows)
    cols = [x for x in range(w) if sum(1 for y in range(0, h, 4) if px[x, y]) > 0.6 * h / 4]
    for x in cols:
        for y in range(h): px[x, y] = 0
    box = g.getbbox()
    if not box: continue
    pad = 14
    box = (max(0, box[0]-pad), max(0, box[1]-pad), min(w, box[2]+pad), min(h, box[3]+pad))
    im.crop(box).save(p, optimize=True)
    print(f, (w, h), '->', (box[2]-box[0], box[3]-box[1]))
