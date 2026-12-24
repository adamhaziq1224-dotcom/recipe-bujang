"""Turns approved photos into small files for the app.

    python scripts/build-photos.py <candidates folder>

Reads recipes/photo-choices.json ({"recipe id": candidate number}) and candidates.json from the folder
made by find-photos.mjs. Writes public/photos/<id>.webp for built-in recipes and recipes/images.json
with the photographer and licence of every photo. Needs: pip install pillow
"""
import json
import sys
import time
import urllib.request
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1])
WIDTH, HEIGHT, QUALITY = 640, 480, 68

choices = json.loads((ROOT / "recipes/photo-choices.json").read_text("utf-8"))
candidates = json.loads((SRC / "candidates.json").read_text("utf-8"))
out = ROOT / "public/photos"
out.mkdir(parents=True, exist_ok=True)



def large(rid, n, url):
    """The candidates are small previews. Fetch the approved ones once in a sharper size."""
    file = SRC / f"{rid}__{n}.large"
    if not file.exists():
        address = url.split("?")[0].replace("/500px-", "/960px-")
        request = urllib.request.Request(address, headers={"User-Agent": "RecipeImageTool/1.0"})
        for attempt in range(6):
            try:
                file.write_bytes(urllib.request.urlopen(request, timeout=30).read())
                time.sleep(0.4)
                break
            except Exception as error:
                code = getattr(error, "code", None)
                if code in (400, 404):  # The original is smaller than 960 pixels.
                    return SRC / f"{rid}__{n}.img"
                time.sleep(10 * (attempt + 1))
        else:
            return SRC / f"{rid}__{n}.img"
    return file


extra_ids = set()
for f in [*(ROOT / "drive-upload/PantryPintar/datasets").rglob("*.json"), *(p for p in (ROOT / "drive-upload/PantryPintar/viral_food").glob("*.json") if p.name != "manifest.json")]:
    extra_ids |= {r["id"] for r in json.loads(f.read_text("utf-8"))}

images_file = ROOT / "recipes/images.json"
images = json.loads(images_file.read_text("utf-8")) if images_file.exists() else {}
for rid, n in choices.items():
    if rid not in candidates:
        continue
    c = candidates[rid][n]
    if rid in extra_ids:
        src = c["url"].split("?")[0]  # Downloaded recipes load their photo from Wikimedia.
    else:
        src = f"/photos/{rid}.webp"
        with Image.open(large(rid, n, c["url"])) as im:
            im = ImageOps.exif_transpose(im).convert("RGB")
            im = ImageOps.fit(im, (WIDTH, HEIGHT), Image.LANCZOS, centering=(0.5, 0.5))
            im.save(out / f"{rid}.webp", quality=QUALITY, method=6)
    images[rid] = {"src": src, "author": c["author"], "licence": c["licence"], "licenceUrl": c["licenceUrl"], "page": c["page"]}

for rid in [r for r in images if r not in choices]:
    del images[rid]
for f in out.glob("*.webp"):
    if f.stem not in choices:
        f.unlink()

images_file.write_text(json.dumps(dict(sorted(images.items())), ensure_ascii=False, indent=1) + "\n", "utf-8")
size = sum(f.stat().st_size for f in out.glob("*.webp"))
print(f"{len(images)} photos, {size / 1024 / 1024:.1f} MB in the app")
