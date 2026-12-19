"""Build the menu-only atlas from the transparent, authored idle frames."""
from pathlib import Path
import json
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
LIB = ROOT / "src" / "lib"
PUBLIC = ROOT / "public"
ORDER = ("dennis", "robin", "florian", "backennecker", "laura", "karin", "bettina", "harald")
CELL_W, CELL_H, VISIBLE_H, FOOT_LINE = 180, 256, 224, 240
atlas = json.loads((LIB / "animation-atlas.json").read_text())
atlas.update(json.loads((LIB / "harald-atlas.json").read_text()))
out = Image.new("RGBA", (CELL_W * len(ORDER), CELL_H))
for index, name in enumerate(ORDER):
    sheet = atlas[name]
    frame = sheet["frames"][0]
    x, y = frame["x"], frame["y"]
    with Image.open(PUBLIC / sheet["src"].lstrip("/")) as src:
        pose = src.convert("RGBA").crop((x, y, x + frame["w"], y + frame["h"]))
    box = pose.getchannel("A").point(lambda a: 255 if a >= 18 else 0).getbbox()
    if not box:
        raise ValueError(f"{name}: transparent idle frame")
    pose = pose.crop(box)
    visible_w = round(pose.width / pose.height * VISIBLE_H * (1.10 if name == "harald" else 1))
    if visible_w > CELL_W - 8:
        raise ValueError(f"{name}: pose wider than the normalized menu frame")
    pose = pose.resize((visible_w, VISIBLE_H), Image.Resampling.NEAREST)
    out.alpha_composite(pose, (index * CELL_W + (CELL_W - visible_w)//2, FOOT_LINE - VISIBLE_H))
    print(f"{name:13} visible {visible_w}×{VISIBLE_H} at baseline {FOOT_LINE}")
out.save(PUBLIC / "animation" / "menu-fighters.webp", "WEBP", lossless=True, method=6)
