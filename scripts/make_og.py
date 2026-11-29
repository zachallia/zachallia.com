"""Build 1200x630 share images (public/og/*.jpg) from the set covers.

Run once after changing covers: python3 scripts/make_og.py
Crops landscape covers around the center and portrait covers around the
upper third, where faces usually are.
"""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
W, H = 1200, 630
FOCUS_Y = {"portrait": 0.33, "landscape": 0.5}
# per-set overrides where the default crop misses the subject
OVERRIDE_Y: dict = {}
# tall covers that no wide crop flatters: use another photo from the set
OVERRIDE_SRC = {"scotland": "scotland-03"}


def crop(src: Path, out: Path, fy=None):
    im = Image.open(src).convert("RGB")
    iw, ih = im.size
    scale = max(W / iw, H / ih)
    im = im.resize((round(iw * scale), round(ih * scale)), Image.LANCZOS)
    iw, ih = im.size
    if fy is None:
        fy = FOCUS_Y["portrait" if ih / iw > H / W * 1.6 else "landscape"]
    top = min(max(int(ih * fy - H / 2), 0), ih - H)
    left = (iw - W) // 2
    im.crop((left, top, left + W, top + H)).save(out, "JPEG", quality=82, optimize=True, progressive=True)


data = json.loads((ROOT / "src/data/galleries.json").read_text())
photos = ROOT / "public/photos"
crop(photos / "hero-2400.webp", ROOT / "public/og/home.jpg")
for g in data["galleries"]:
    crop(photos / f"{OVERRIDE_SRC.get(g['slug'], g['cover'])}-2400.webp", ROOT / f"public/og/{g['slug']}.jpg", OVERRIDE_Y.get(g["slug"]))
print("wrote", len(data["galleries"]) + 1, "images")
