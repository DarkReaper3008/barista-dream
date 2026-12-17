#!/usr/bin/env python3
"""Generate full-body customer walk-cycle frames + expression badges in code.

These bridging frames exist because the reference sheets only contain seated
busts. Seated in-game art remains the exact extracted busts; generated walkers
are used only for entering/leaving animation. Style (palette + brown outline)
matches public/assets/extracted/cust-*.png and the SVG BaristaFigure.

Output: public/assets/generated/customers/{type}-walk{0,1}.png (480x720),
face-angry.png, face-happy.png (320x320), _contact_walkers.png (QC sheet).
"""
import os

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "public", "assets", "generated", "customers")
S = 2  # supersample
LW, LH = 240, 360
OUTLINE = "#5d3a1e"


class D:
    def __init__(self, img):
        self.d = ImageDraw.Draw(img)

    def pts(self, pts):
        return [(x * S, y * S) for x, y in pts]

    def box(self, b):
        return (b[0] * S, b[1] * S, b[2] * S, b[3] * S)

    def line(self, pts, width, fill):
        self.d.line(self.pts(pts), fill=fill, width=int(width * S), joint="curve")

    def poly(self, pts, fill=None, outline=OUTLINE, width=3):
        self.d.polygon(self.pts(pts), fill=fill, outline=outline, width=int(width * S))

    def ellipse(self, b, fill=None, outline=OUTLINE, width=3):
        self.d.ellipse(self.box(b), fill=fill, outline=outline, width=int(width * S))

    def rrect(self, b, r, fill=None, outline=OUTLINE, width=3):
        self.d.rounded_rectangle(self.box(b), radius=r * S, fill=fill, outline=outline, width=int(width * S))

    def circle(self, cx, cy, r, fill, outline=None, width=3):
        self.d.ellipse(self.box((cx - r, cy - r, cx + r, cy + r)), fill=fill, outline=outline, width=int(width * S))

    def arc(self, b, start, end, fill, width=3):
        self.d.arc(self.box(b), start=start, end=end, fill=fill, width=int(width * S))

    def pieslice(self, b, start, end, fill, outline=OUTLINE, width=3):
        self.d.pieslice(self.box(b), start=start, end=end, fill=fill, outline=outline, width=int(width * S))


SPECS = {
    "student": dict(skin="#ffd9ae", hair="#6b4a2f", hair_kind="messy", top="#4e93a8", bottom="pants",
                    bottom_c="#3d4a63", shoes="#e8e2d4", prop="laptop", accessory="headphones"),
    "reader": dict(skin="#ffd9ae", hair="#5d3a26", hair_kind="bob", top="#c46a5a", bottom="skirt",
                   bottom_c="#6b5a78", shoes="#6b4423", prop="book", accessory=None),
    "business": dict(skin="#f2c39b", hair="#3a2a20", hair_kind="bob", top="#33415e", bottom="pants",
                     bottom_c="#2f3a52", shoes="#4a2f1d", prop="bag", accessory=None),
    "hipster": dict(skin="#f2c39b", hair="#6b4423", hair_kind="cap", top="#9a7a52", bottom="pants",
                    bottom_c="#55483a", shoes="#6b4423", prop="cup", accessory="beard"),
    "elder": dict(skin="#ffd9ae", hair="#cfcfcf", hair_kind="curly", top="#9a7ab8", bottom="skirt",
                  bottom_c="#7a6a8a", shoes="#4a2f1d", prop="cane", accessory="glasses"),
}


def limb(d: D, shoulder, elbow, hand, sleeve):
    d.line([shoulder, elbow], 21, OUTLINE)
    d.line([shoulder, elbow], 15, sleeve)
    d.line([elbow, hand], 17, OUTLINE)
    d.line([elbow, hand], 11, d_skin)
    d.circle(hand[0], hand[1], 9, d_skin, outline=OUTLINE, width=2.6)


d_skin = "#ffd9ae"


def draw_character(spec, frame):
    global d_skin
    d_skin = spec["skin"]
    img = Image.new("RGBA", (LW * S, LH * S), (0, 0, 0, 0))
    d = D(img)
    stride = 1 if frame == 0 else -1
    # shadow
    d.ellipse((56, 322, 184, 344), fill=(60, 35, 12, 46), outline=None)
    # legs (frame-dependent stride)
    if frame == 0:
        feet = {"back": (86, 322), "front": (150, 326)}
        knees = {"back": (104, 262), "front": (130, 264)}
    else:
        feet = {"back": (132, 324), "front": (112, 322)}
        knees = {"back": (126, 262), "front": (120, 266)}
    leg_c = "#8a6b52" if spec["bottom"] == "skirt" else spec["bottom_c"]
    for side, hip in (("back", (128, 208)), ("front", (112, 208))):
        d.line([hip, knees[side]], 23, OUTLINE)
        d.line([hip, knees[side]], 16, leg_c)
        d.line([knees[side], feet[side]], 20, OUTLINE)
        d.line([knees[side], feet[side]], 13, leg_c)
        fx, fy = feet[side]
        d.ellipse((fx - 17, fy - 7, fx + 19, fy + 8), fill=spec["shoes"], outline=OUTLINE, width=3)
    # skirt
    if spec["bottom"] == "skirt":
        d.poly([(94, 192), (146, 192), (160, 262), (80, 262)], fill=spec["bottom_c"])
    # arms behind torso: swinging arm opposite to stride
    sway = 14 * stride
    left_hand = (66 + sway, 206)
    right_hand = (174 - sway, 206)
    if spec["prop"] == "book":
        left_hand, right_hand = (92, 178), (148, 178)
    elif spec["prop"] == "laptop":
        left_hand = (58, 196)
    elif spec["prop"] == "bag":
        right_hand = (176, 198)
    elif spec["prop"] == "cup":
        right_hand = (150, 176)
    elif spec["prop"] == "cane":
        right_hand = (164, 196)
    limb(d, (84, 124), (68 + sway // 2, 166), left_hand, spec["top"])
    # torso
    d.rrect((78, 106, 162, 218), 16, fill=spec["top"])
    if spec["prop"] == "book":
        pass  # book drawn after front arm
    elif spec.get("accessory") == "beard":
        for yy in (138, 158, 178, 198):
            d.line([(82, yy), (158, yy)], 3.4, "#7a5a38")
    if spec["prop"] == "bag":
        pass
    if spec["top"] == "#33415e":  # business shirt V + tie hint
        d.poly([(108, 110), (132, 110), (120, 150)], fill="#fff6e6", outline=None)
    if spec["top"] == "#9a7ab8":  # elder blouse
        d.poly([(106, 110), (134, 110), (120, 146)], fill="#f3e5c3", outline=None)
    if spec["prop"] == "laptop":
        d.line([(104, 150), (104, 172)], 3, "#2f6b7a")
        d.line([(136, 150), (136, 172)], 3, "#2f6b7a")
    # front arm
    limb(d, (156, 124), (172 - sway // 2, 166), right_hand, spec["top"])
    # props
    if spec["prop"] == "book":
        d.rrect((86, 148, 154, 196), 5, fill="#4a6b8a")
        d.poly([(120, 152), (120, 192)], fill=None, outline="#fff6e6", width=3)
        d.rrect((92, 154, 116, 188), 3, fill="#fdf6e3", outline=None)
        d.rrect((124, 154, 148, 188), 3, fill="#fdf6e3", outline=None)
    elif spec["prop"] == "laptop":
        d.rrect((30, 168, 88, 208), 5, fill="#b9bec4")
        d.rrect((36, 174, 82, 198), 3, fill="#8f979f", outline=None)
        d.circle(59, 186, 5, "#ffffff", outline=None)
    elif spec["prop"] == "bag":
        d.rrect((152, 204, 196, 246), 7, fill="#9a6335")
        d.arc((162, 188, 186, 214), 180, 360, OUTLINE, 4)
        d.rrect((166, 218, 182, 228), 3, fill="#f2c14e", outline=None)
    elif spec["prop"] == "cup":
        d.rrect((136, 158, 160, 184), 5, fill="#fff6e6")
        d.ellipse((140, 160, 156, 168), fill="#6b4423", outline=None)
        d.arc((158, 164, 172, 178), -70, 70, OUTLINE, 3)
    elif spec["prop"] == "cane":
        d.line([(164, 190), (176, 322)], 7, "#6b4423")
        d.arc((150, 176, 176, 202), 180, 330, "#6b4423", 6)
    # neck + head
    d.rrect((110, 88, 130, 114), 6, fill=spec["skin"], outline=OUTLINE, width=2.6)
    draw_head(d, spec)
    return img


def draw_head(d: D, spec):
    skin = spec["skin"]
    hair = spec["hair"]
    kind = spec["hair_kind"]
    if kind in ("bob", "curly"):
        d.ellipse((80, 18, 160, 104), fill=hair)
    d.circle(84, 68, 8, skin, outline=OUTLINE, width=2.4)
    d.circle(156, 68, 8, skin, outline=OUTLINE, width=2.4)
    d.ellipse((87, 28, 153, 105), fill=skin, outline=OUTLINE, width=3.4) if kind in ("bob", "curly") else \
        d.ellipse((86, 26, 154, 104), fill=skin, outline=OUTLINE, width=3.4)
    if kind == "messy":
        d.poly([(84, 66), (82, 32), (94, 44), (102, 22), (114, 38), (124, 18), (136, 36), (148, 26), (154, 52), (150, 70),
                (138, 52), (126, 62), (112, 50), (98, 62), (90, 54)], fill=hair)
    elif kind == "bob":
        d.rrect((80, 50, 98, 100), 8, fill=hair, outline=None)
        d.rrect((142, 50, 160, 100), 8, fill=hair, outline=None)
        d.arc((92, 14, 148, 60), 180, 360, hair, 10)
    elif kind == "curly":
        for cx, cy, r in [(92, 34, 13), (108, 22, 15), (128, 22, 15), (146, 34, 13), (84, 52, 11), (156, 52, 11), (100, 40, 12), (140, 42, 12)]:
            d.circle(cx, cy, r, hair)
    elif kind == "cap":
        d.poly([(86, 62), (88, 34), (104, 26), (128, 28), (146, 40), (152, 62), (140, 50), (126, 58), (112, 48), (98, 60), (90, 52)], fill=hair)
        d.pieslice((82, 10, 158, 72), 180, 360, fill="#6f7f4f")
        d.ellipse((58, 38, 102, 56), fill="#6f7f4f")
        # beard over chin
        d.pieslice((98, 66, 142, 106), 0, 180, fill="#6b4423", outline=None)
    # face
    d.circle(106, 68, 4, "#4a2c14")
    d.circle(134, 68, 4, "#4a2c14")
    d.arc((100, 54, 112, 64), 200, 340, "#4a2c14", 2.6)
    d.arc((128, 54, 140, 64), 200, 340, "#4a2c14", 2.6)
    d.line([(120, 70), (123, 78), (118, 80)], 2.4, "#d99a63")
    if spec.get("accessory") == "beard":
        d.line([(140, 78), (150, 86)], 3, "#6b4423")
    d.arc((108, 78, 132, 94), 20, 160, "#4a2c14", 3)
    d.ellipse((94, 78, 108, 86), fill="#f2a0a0", outline=None)
    d.ellipse((132, 78, 146, 86), fill="#f2a0a0", outline=None)
    if spec.get("accessory") == "headphones":
        d.arc((78, 12, 162, 84), 180, 360, "#333340", 9)
        d.rrect((72, 52, 94, 88), 9, fill="#333340")
        d.rrect((146, 52, 168, 88), 9, fill="#333340")
        d.rrect((79, 60, 87, 80), 4, fill="#5a5a6e", outline=None)
        d.rrect((153, 60, 161, 80), 4, fill="#5a5a6e", outline=None)
    if spec.get("accessory") == "glasses":
        d.circle(106, 68, 12, (255, 255, 255, 40), outline="#4a2f18", width=3.4)
        d.circle(134, 68, 12, (255, 255, 255, 40), outline="#4a2f18", width=3.4)
        d.line([(118, 68), (122, 68)], 3.4, "#4a2f18")


def face_badge(kind):
    img = Image.new("RGBA", (160 * S, 160 * S), (0, 0, 0, 0))
    d = D(img)
    d.circle(80, 80, 62, "#ffd9ae", outline=OUTLINE, width=6)
    d.ellipse((38, 94, 62, 106), fill="#f28a8a" if kind == "angry" else "#f2a0a0", outline=None)
    d.ellipse((98, 94, 122, 106), fill="#f28a8a" if kind == "angry" else "#f2a0a0", outline=None)
    if kind == "angry":
        d.line([(48, 52), (72, 64)], 7, "#4a2c14")
        d.line([(112, 52), (88, 64)], 7, "#4a2c14")
        d.circle(60, 78, 6, "#4a2c14")
        d.circle(100, 78, 6, "#4a2c14")
        d.line([(64, 112), (74, 102), (82, 112), (90, 102), (98, 112)], 5, "#8a3a2a")
    else:
        d.arc((44, 62, 72, 86), 180, 360, "#4a2c14", 6)
        d.arc((88, 62, 116, 86), 180, 360, "#4a2c14", 6)
        d.pieslice((58, 92, 102, 122), 0, 180, fill="#8a4b3a", outline="#4a2c14", width=4)
        d.ellipse((70, 108, 90, 120), fill="#e77f7f", outline=None)
    return img


def main():
    os.makedirs(OUT, exist_ok=True)
    sheets = []
    for type_id, spec in SPECS.items():
        for frame in (0, 1):
            img = draw_character(spec, frame)
            name = f"{type_id}-walk{frame}.png"
            img.save(os.path.join(OUT, name), optimize=True)
            sheets.append((name, img.copy()))
            print(name, img.size)
    for kind in ("angry", "happy"):
        img = face_badge(kind)
        name = f"face-{kind}.png"
        img.save(os.path.join(OUT, name), optimize=True)
        sheets.append((name, img.copy()))
        print(name, img.size)
    # QC contact sheet (checkerboard, labelled)
    cell_w, cell_h, label_h = 220, 330, 24
    cols = 6
    rows = (len(sheets) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell_w, rows * (cell_h + label_h)), (250, 250, 250))
    d = ImageDraw.Draw(sheet)
    for i, (name, im) in enumerate(sheets):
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
    sheet.save(os.path.join(OUT, "_contact_walkers.png"))
    print("contact:", os.path.join(OUT, "_contact_walkers.png"))


if __name__ == "__main__":
    main()
