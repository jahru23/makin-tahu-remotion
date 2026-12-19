#!/usr/bin/env python3
"""Stage Ep04 assets into remotion/public/ep04 (full 4x) + ep04prev (2x preview). Idempotent."""
import json, shutil
from pathlib import Path
from PIL import Image

SRC = Path("/home/jae/Youtube/Makin Tahu/assets-makin-tahu/ep04-juice-jacking")
PUB = Path("/home/jae/Youtube/Makin Tahu/remotion/public")
FULL, PREV = PUB / "ep04", PUB / "ep04prev"
EP03 = PUB / "ep03"
WH = Path("/home/jae/Youtube/assets/universal-assets/sfx")

def cp(src: Path, dst: Path):
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def resize_png(src: Path, dst: Path, max_w=None, exact=None):
    dst.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert("RGBA")
    if exact:
        im = im.resize(exact, Image.Resampling.LANCZOS)
    elif max_w and max(im.size) > max_w:
        im.thumbnail((max_w, max_w), Image.Resampling.LANCZOS)
    im.save(dst)

def resize_jpg(src: Path, dst: Path, size):
    dst.parent.mkdir(parents=True, exist_ok=True)
    Image.open(src).convert("RGB").resize(size, Image.Resampling.LANCZOS).save(dst, quality=88)

spec = json.loads((SRC / "figcraft/ep04_anchor_spec.json").read_text())
doodles = sorted({c["defaultDoodle"] for c in spec.values()})

# ---- FULL tier (ep04) ----
for f in sorted((SRC / "backgrounds").glob("*.jpg")):
    cp(f, FULL / "bg" / f.name)
for shared in ["dark_grid_black.png", "film_grain_tile.png"]:
    cp(EP03 / "bg" / shared, FULL / "bg" / shared)
for sub in ["host", "actors", "props"]:
    for f in sorted((SRC / "cutouts" / sub).glob("*.png")):
        cp(f, FULL / sub / f.name)
for name in doodles:
    cp(SRC / "figcraft/doodle_staging" / f"{name}.png", FULL / "doodle/custom" / f"{name}.png")
for f in sorted((SRC / "news").glob("news_*.png")):
    cp(f, FULL / "news" / f.name)
for f in sorted((SRC / "figcraft/exports").glob("*.png")):
    cp(f, FULL / "ui" / f.name)
for f in sorted((EP03 / "fx").glob("*.png")):
    cp(f, FULL / "fx" / f.name)
    cp(f, PREV / "fx" / f.name)
for f in sorted((EP03 / "sfx").glob("*")):
    if f.is_file():
        cp(f, FULL / "sfx" / f.name)
for rel in ["beep/221-positive-interface-beep.mp3", "beep/989-alarm-digital-clock-beep.mp3",
            "click/1116-single-classic-click.mp3", "click/1113-mouse-click-close.mp3",
            "typing/1387-fast-keyboard-typing.mp3", "pop/2365-electric-pop.mp3"]:
    cp(WH / rel, FULL / "sfx" / Path(rel).name)

# ---- PREV tier (ep04prev): humans 1440x1920, props <=1600, bg 1080x1920 ----
for f in sorted((SRC / "backgrounds").glob("*.jpg")):
    resize_jpg(f, PREV / "bg" / f.name, (1080, 1920))
for sub in ["host", "actors"]:
    for f in sorted((SRC / "cutouts" / sub).glob("*.png")):
        resize_png(f, PREV / sub / f.name, exact=(1440, 1920))
for f in sorted((SRC / "cutouts/props").glob("*.png")):
    resize_png(f, PREV / "props" / f.name, max_w=1600)
for name in doodles:
    cp(SRC / "figcraft/doodle_staging" / f"{name}.png", PREV / "doodle/custom" / f"{name}.png")

def du(p: Path):
    return sum(f.stat().st_size for f in p.rglob("*") if f.is_file()) / 1e6

print(f"FULL ep04: {du(FULL):.1f} MB | PREV ep04prev: {du(PREV):.1f} MB")
for d in ["bg", "host", "actors", "props", "doodle/custom", "news", "ui", "fx", "sfx", "vo"]:
    p = FULL / d
    if p.exists():
        print(f"  ep04/{d}: {len([f for f in p.iterdir() if f.is_file()])} files, {du(p):.1f} MB")
for d in ["bg", "host", "actors", "props", "doodle/custom", "fx"]:
    p = PREV / d
    if p.exists():
        print(f"  ep04prev/{d}: {len([f for f in p.iterdir() if f.is_file()])} files, {du(p):.1f} MB")
print("doodles staged:", ", ".join(doodles))
