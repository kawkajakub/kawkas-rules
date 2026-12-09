"""Three icon options for Kawka's Rules, 1024 px each, plus a side-by-side preview."""
import math, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(sys.argv[1])
S, F = 4096, 1024
def u(v): return int(v * S / 100)

def base(bg):
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, S - 1, S - 1], radius=u(22), fill=bg)
    return img, d

def dot(d, x, y, r, c): d.ellipse([u(x - r), u(y - r), u(x + r), u(y + r)], fill=c)

def check(d, pts, w, c):
    d.line([(u(x), u(y)) for x, y in pts], fill=c, width=u(w), joint="curve")
    for x, y in pts: dot(d, x, y, w / 2, c)

# A: jackdaw ("kawka") — black bird, grey nape, pale eye, on warm yellow
def jackdaw():
    img, d = base((244, 196, 78, 255))
    BLACK, GREY, EYE = (30, 30, 34, 255), (128, 132, 142, 255), (236, 240, 245, 255)
    # tail
    d.polygon([(u(30), u(70)), (u(12), u(86)), (u(24), u(88)), (u(40), u(76))], fill=BLACK)
    # body
    d.ellipse([u(24), u(42), u(74), u(82)], fill=BLACK)
    # wing highlight
    d.chord([u(30), u(50), u(68), u(80)], 200, 340, fill=(52, 54, 62, 255))
    # head with grey nape
    d.ellipse([u(46), u(20), u(80), u(54)], fill=GREY)
    d.ellipse([u(52), u(20), u(82), u(50)], fill=BLACK)
    # beak
    d.polygon([(u(79), u(31)), (u(93), u(37)), (u(79), u(42))], fill=BLACK)
    # pale eye
    dot(d, 70, 33, 4.2, EYE); dot(d, 71, 33, 1.8, BLACK)
    # legs
    for x in (44, 54):
        d.line([(u(x), u(80)), (u(x), u(90))], fill=BLACK, width=u(2.2))
        d.line([(u(x - 3), u(90)), (u(x + 3), u(90))], fill=BLACK, width=u(2.2))
    return img

# B: bold "K" monogram with a check mark, on deep teal
def monogram():
    img, d = base((22, 92, 98, 255))
    W = (250, 247, 240, 255)
    d.rounded_rectangle([u(24), u(20), u(38), u(80)], radius=u(3), fill=W)          # stem
    d.line([(u(36), u(54)), (u(70), u(22))], fill=W, width=u(13))                    # upper arm
    d.line([(u(44), u(46)), (u(72), u(78))], fill=W, width=u(13))                    # lower leg
    d.rectangle([u(0), u(80), u(100), u(100)], fill=(22, 92, 98, 255))             # flat feet
    d.rounded_rectangle([0, 0, S - 1, S - 1], radius=u(22), outline=(22, 92, 98, 255), width=u(1))
    # re-round the bottom corners
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=u(22), fill=255)
    img.putalpha(mask)
    d = ImageDraw.Draw(img)
    dot(d, 76, 76, 15, (244, 196, 78, 255))
    check(d, [(69, 76), (74.5, 81.5), (84, 71)], 3.6, (22, 92, 98, 255))
    return img

# C: rule list — card with three ticked lines, on violet
def rulelist():
    img, d = base((92, 76, 196, 255))
    CARD, LINE, TICK = (250, 247, 240, 255), (200, 196, 222, 255), (64, 178, 128, 255)
    d.rounded_rectangle([u(22), u(16), u(78), u(84)], radius=u(7), fill=CARD)
    for i, y in enumerate((33, 50, 67)):
        dot(d, 33, y, 5, TICK)
        check(d, [(30.3, y), (32.4, y + 2.2), (36, y - 2)], 1.4, CARD)
        d.rounded_rectangle([u(43), u(y - 2.2), u(70 - i * 6), u(y + 2.2)], radius=u(2.2), fill=LINE)
    return img

opts = {"A-kawka": jackdaw(), "B-litera-K": monogram(), "C-lista": rulelist()}
small = []
for name, im in opts.items():
    out = im.resize((F, F), Image.LANCZOS)
    out.save(OUT / f"icon-{name}.png", optimize=True)
    small.append((name, out.resize((300, 300), Image.LANCZOS)))

prev = Image.new("RGB", (3 * 300 + 4 * 30, 300 + 90), (255, 255, 255))
dp = ImageDraw.Draw(prev)
try: font = ImageFont.truetype("arialbd.ttf", 28)
except OSError: font = ImageFont.load_default()
for i, (name, im) in enumerate(small):
    x = 30 + i * 330
    prev.paste(im, (x, 20), im)
    dp.text((x + 150, 345), name.split("-")[0], fill=(30, 30, 30), font=font, anchor="mm")
prev.save(OUT / "icons-preview.png")
print("ok")
