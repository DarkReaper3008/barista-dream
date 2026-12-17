#!/usr/bin/env python3
"""Extract game assets from Barista Dream reference sheets.

Reference sheets live in ../barista-references/ (01..09).
Crops are relative boxes (x0,y0,x1,y1 in 0..1) tuned to the 2688x1512 sheets.
Background removal: the panels sit on a near-uniform cream, so we sample the
crop border colour and key out pixels close to it with a feathered alpha ramp.

Usage: python3 scripts/extract_assets.py [--only name1,name2]
Outputs: public/assets/extracted/*.png + manifest.json + _contact.png (QC)
"""
import argparse
import json
import os
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
_REF_CANDIDATES = [
    os.path.join(os.path.dirname(ROOT), "barista-references"),
    "/storage/emulated/0/Download/Antigem/barista-references",
]
REF = next((p for p in _REF_CANDIDATES if os.path.isdir(p)), _REF_CANDIDATES[0])
OUT = os.path.join(ROOT, "public", "assets", "extracted")

# (source file, output name, (x0,y0,x1,y1), max width)
CROPS = [
    # ---- 02 asset kit: furniture ----
    ("02-asset-kit.png", "table-rect", (0.042, 0.232, 0.178, 0.398), 512),
    ("02-asset-kit.png", "table-round", (0.194, 0.232, 0.306, 0.398), 512),
    ("02-asset-kit.png", "counter-long", (0.308, 0.222, 0.478, 0.402), 640),
    ("02-asset-kit.png", "armchair-brown", (0.042, 0.408, 0.116, 0.548), 384),
    ("02-asset-kit.png", "armchair-cream", (0.118, 0.412, 0.188, 0.542), 384),
    ("02-asset-kit.png", "chairs-pair", (0.196, 0.402, 0.306, 0.548), 512),
    ("02-asset-kit.png", "stools-pair", (0.308, 0.418, 0.372, 0.532), 384),
    # menu-stand dropped: A-frame sign is tiny/ambiguous at this resolution
    # ---- 02 asset kit: brewing equipment ----
    ("02-asset-kit.png", "espresso-machine", (0.522, 0.230, 0.644, 0.422), 512),
    ("02-asset-kit.png", "grinder", (0.650, 0.226, 0.714, 0.422), 384),
    ("02-asset-kit.png", "pitcher-pour", (0.720, 0.236, 0.810, 0.418), 512),
    ("02-asset-kit.png", "pour-over", (0.842, 0.230, 0.902, 0.418), 384),
    ("02-asset-kit.png", "server-carafe", (0.902, 0.288, 0.958, 0.418), 384),
    ("02-asset-kit.png", "kettle", (0.522, 0.432, 0.600, 0.548), 384),
    ("02-asset-kit.png", "syrups", (0.606, 0.428, 0.690, 0.548), 384),
    ("02-asset-kit.png", "knock-box", (0.700, 0.432, 0.764, 0.542), 384),
    ("02-asset-kit.png", "spice-jar", (0.770, 0.442, 0.806, 0.538), 256),
    ("02-asset-kit.png", "cup-espresso", (0.814, 0.458, 0.860, 0.532), 256),
    ("02-asset-kit.png", "cup-mug", (0.864, 0.452, 0.904, 0.538), 256),
    ("02-asset-kit.png", "cup-takeaway", (0.914, 0.438, 0.954, 0.538), 256),
    # ---- 02 asset kit: beverages ----
    # drink/pastry boxes measured by column-projection segmentation (exact plate bounds)
    ("02-asset-kit.png", "drink-espresso", (0.042, 0.690, 0.112, 0.799), 384),
    ("02-asset-kit.png", "drink-latte", (0.122, 0.688, 0.196, 0.799), 384),
    ("02-asset-kit.png", "drink-iced-latte", (0.204, 0.666, 0.252, 0.799), 384),
    ("02-asset-kit.png", "drink-matcha", (0.261, 0.688, 0.334, 0.799), 384),
    ("02-asset-kit.png", "drink-iced-coffee", (0.342, 0.668, 0.388, 0.799), 384),
    # ---- 02 asset kit: pastries ----
    ("02-asset-kit.png", "pastry-croissant", (0.038, 0.826, 0.122, 0.920), 512),
    ("02-asset-kit.png", "pastry-muffin", (0.126, 0.818, 0.209, 0.928), 512),
    ("02-asset-kit.png", "pastry-cinnamon", (0.214, 0.822, 0.300, 0.928), 512),
    ("02-asset-kit.png", "pastry-loaf", (0.305, 0.817, 0.392, 0.928), 512),
    # ---- 02 asset kit: customers (busts) — measured on gridded panel crops ----
    ("02-asset-kit.png", "cust-barista", (0.435, 0.650, 0.495, 0.800), 384),
    ("02-asset-kit.png", "cust-student", (0.505, 0.650, 0.595, 0.802), 448),
    ("02-asset-kit.png", "cust-reader", (0.610, 0.655, 0.675, 0.802), 384),
    ("02-asset-kit.png", "cust-business", (0.440, 0.810, 0.500, 0.940), 384),
    ("02-asset-kit.png", "cust-hipster", (0.530, 0.810, 0.598, 0.940), 384),
    ("02-asset-kit.png", "cust-elder", (0.618, 0.820, 0.672, 0.940), 384),
    # ---- 02 asset kit: icons — measured on gridded panel crop ----
    ("02-asset-kit.png", "icon-coins", (0.716, 0.638, 0.772, 0.714), 256),
    ("02-asset-kit.png", "icon-bean", (0.780, 0.638, 0.818, 0.706), 192),
    ("02-asset-kit.png", "icon-beans3", (0.814, 0.650, 0.866, 0.708), 256),
    ("02-asset-kit.png", "icon-star1", (0.870, 0.642, 0.901, 0.706), 192),
    ("02-asset-kit.png", "icon-star2", (0.902, 0.642, 0.933, 0.706), 192),
    ("02-asset-kit.png", "icon-star3", (0.934, 0.642, 0.964, 0.706), 192),
    ("02-asset-kit.png", "icon-patience-bar", (0.715, 0.716, 0.858, 0.780), 384),
    ("02-asset-kit.png", "icon-segment-bar", (0.860, 0.710, 0.962, 0.780), 384),
    # thought bubbles are DOM-built in-game (crisper + dynamic patience fill)
    ("02-asset-kit.png", "icon-medal", (0.718, 0.855, 0.765, 0.940), 256),
    ("02-asset-kit.png", "icon-book", (0.785, 0.858, 0.848, 0.938), 256),
    ("02-asset-kit.png", "icon-hammer", (0.846, 0.858, 0.918, 0.940), 256),
    ("02-asset-kit.png", "icon-steam", (0.916, 0.860, 0.958, 0.938), 256),
    # ---- 01 UI kit: HUD bits + decorative pour art ----
    ("01-ui-kit.png", "icon-star-badge", (0.042, 0.232, 0.118, 0.330), 256),
    ("01-ui-kit.png", "icon-coin-dollar", (0.202, 0.238, 0.252, 0.320), 192),
    ("01-ui-kit.png", "pour-art", (0.838, 0.248, 0.938, 0.422), 448),
    # ---- 03 mechanics: table tier progression icons ----
    ("03-mechanics.png", "table-tier1", (0.442, 0.704, 0.488, 0.768), 320),
    ("03-mechanics.png", "table-tier2", (0.542, 0.700, 0.602, 0.768), 384),
    # table-tier3 dropped: luxury table crop kept catching neighbours
]


def key_out(img):
    """Feathered background keying using the crop border colour."""
    from PIL import Image  # noqa

    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()
    border = []
    step = max(1, min(w, h) // 60)
    for x in range(0, w, step):
        border.append(px[x, 0])
        border.append(px[x, h - 1])
    for y in range(0, h, step):
        border.append(px[0, y])
        border.append(px[w - 1, y])
    bg = tuple(int(statistics.median(c)) for c in zip(*border))
    # Dominant-colour override: crops where a plate/object touches most of the
    # border (pastries) fool the border median; the panel cream is the mode.
    from collections import Counter

    bins = Counter()
    small = rgb.resize((max(1, w // 4), max(1, h // 4)))
    spx = small.load()
    for yy in range(small.height):
        for xx in range(small.width):
            r, g, b = spx[xx, yy]
            bins[(r // 16, g // 16, b // 16)] += 1
    (br, bgc, bb), cnt = bins.most_common(1)[0]
    if cnt > 0.22 * small.width * small.height:
        members = [spx[xx, yy] for yy in range(small.height) for xx in range(small.width)
                   if (spx[xx, yy][0] // 16, spx[xx, yy][1] // 16, spx[xx, yy][2] // 16) == (br, bgc, bb)]
        bg = tuple(int(statistics.median(c)) for c in zip(*members))

    out = img.convert("RGBA")
    opx = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            d = ((r - bg[0]) ** 2 + (g - bg[1]) ** 2 + (b - bg[2]) ** 2) ** 0.5
            if d < 16:
                a = 0
            elif d > 54:
                a = 255
            else:
                a = int((d - 16) / 38 * 255)
            opx[x, y] = (r, g, b, a)
    # trim fully transparent margins (pad 5px)
    bbox = out.getbbox()
    if bbox:
        x0 = max(0, bbox[0] - 5)
        y0 = max(0, bbox[1] - 5)
        x1 = min(w, bbox[2] + 5)
        y1 = min(h, bbox[3] + 5)
        out = out.crop((x0, y0, x1, y1))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default="")
    args = ap.parse_args()
    only = {s for s in args.only.split(",") if s}

    from PIL import Image, ImageDraw

    os.makedirs(OUT, exist_ok=True)
    sheets = {}
    manifest = []
    thumbs = []

    for src_name, name, (x0, y0, x1, y1), max_w in CROPS:
        if only and name not in only:
            continue
        if src_name not in sheets:
            path = os.path.join(REF, src_name)
            if not os.path.exists(path):
                print(f"MISSING {path}", file=sys.stderr)
                return 1
            sheets[src_name] = Image.open(path).convert("RGB")
        sheet = sheets[src_name]
        W, H = sheet.size
        box = (int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H))
        crop = sheet.crop(box)
        cut = key_out(crop)
        if cut.width > max_w:
            nh = int(cut.height * max_w / cut.width)
            cut = cut.resize((max_w, nh), Image.LANCZOS)
        out_path = os.path.join(OUT, name + ".png")
        cut.save(out_path, optimize=True)
        manifest.append(
            {"name": name, "file": f"assets/extracted/{name}.png",
             "source": src_name, "box": [x0, y0, x1, y1],
             "size": [cut.width, cut.height]}
        )
        thumbs.append((name, cut.copy()))
        print(f"{name}: {cut.size[0]}x{cut.size[1]}")

    # merge with any previous manifest so --only runs don't truncate it
    mpath = os.path.join(OUT, "manifest.json")
    if only and os.path.exists(mpath):
        with open(mpath) as f:
            prev = {e["name"]: e for e in json.load(f)}
        prev.update({e["name"]: e for e in manifest})
        manifest = sorted(prev.values(), key=lambda e: e["name"])
    with open(mpath, "w") as f:
        json.dump(manifest, f, indent=1)

    # QC contact sheet: checkerboard cells, labelled
    if thumbs:
        cell_w, cell_h, label_h = 260, 220, 22
        cols = 6
        rows = (len(thumbs) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * cell_w, rows * (cell_h + label_h)), (250, 250, 250))
        d = ImageDraw.Draw(sheet)
        for i, (name, im) in enumerate(thumbs):
            cx, cy = (i % cols) * cell_w, (i // cols) * (cell_h + label_h)
            for yy in range(cy, cy + cell_h, 16):
                for xx in range(cx, cx + cell_w, 16):
                    if ((xx - cx) // 16 + (yy - cy) // 16) % 2 == 0:
                        d.rectangle([xx, yy, xx + 15, yy + 15], fill=(210, 210, 210))
            t = im.copy()
            t.thumbnail((cell_w - 12, cell_h - 12), Image.LANCZOS)
            sheet.paste(t, (cx + (cell_w - t.width) // 2, cy + (cell_h - t.height) // 2), t)
            d.rectangle([cx, cy + cell_h, cx + cell_w, cy + cell_h + label_h], fill=(30, 30, 30))
            d.text((cx + 6, cy + cell_h + 5), name, fill=(255, 255, 0))
        sheet.save(os.path.join(OUT, "_contact.png"))
        print("contact sheet:", os.path.join(OUT, "_contact.png"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
