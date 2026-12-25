"""Makes the sharp photos for recipe pages, and packs the photos of the Google Drive recipes in the app too.

    python scripts/build-large-photos.py <folder for the downloaded originals>

Reads recipes/images.json. Writes public/photos/large/<id>.webp (up to 1280 x 960) for every recipe with a photo,
and public/photos/<id>.webp (640 x 480, for cards) where it is missing. Photos that are already there are skipped.
Needs: pip install pillow
"""
import json
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
CACHE = Path(sys.argv[1])
CACHE.mkdir(parents=True, exist_ok=True)
SMALL, LARGE = ROOT / "public/photos", ROOT / "public/photos/large"
LARGE.mkdir(parents=True, exist_ok=True)
QUALITY = 74


def get(url):
    request = urllib.request.Request(url, headers={"User-Agent": "RecipeImageTool/1.0"})
    for attempt in range(6):
        try:
            return urllib.request.urlopen(request, timeout=40).read()
        except Exception as error:
            if getattr(error, "code", None) in (400, 404):
                return None
            time.sleep(6 * (attempt + 1))
    return None


def thumb(url, size):
    """Address of a standard size: .../commons/a/ab/Name.jpg becomes .../commons/thumb/a/ab/Name.jpg/960px-Name.jpg"""
    url = url.split("?")[0]
    return url.replace("/commons/", "/commons/thumb/") + f"/{size}px-" + url.rsplit("/", 1)[1]


images = json.loads((ROOT / "recipes/images.json").read_text("utf-8"))
title = {rid: "File:" + urllib.parse.unquote(i["page"].split("/wiki/File:")[1]).replace("_", " ") for rid, i in images.items() if "/wiki/File:" in i["page"]}
packed = {r["id"] for f in (ROOT / "public/data/recipes").glob("*.json") if f.name != "index.json" for r in json.loads(f.read_text("utf-8"))}  # Run build-recipes.mjs first.
packed |= set(json.loads((ROOT / "src/data/extraPhotos.json").read_text("utf-8")))  # Photos of recipes that are downloaded.
ONLINE = ROOT / "photos-online"  # Newer countries ("online": true in images.json): on the website, not in the app.
(ONLINE / "large").mkdir(parents=True, exist_ok=True)


def places(r):
    """Where the card photo and the sharp photo of a recipe go."""
    if images[r].get("online"):
        return [ONLINE / f"{r}.webp"] + ([SMALL / f"{r}.webp"] if r in packed else []), ONLINE / "large" / f"{r}.webp"
    return [SMALL / f"{r}.webp"], LARGE / f"{r}.webp"


todo = [r for r in images if (r in packed or images[r].get("online")) and not all(p.exists() for p in [*places(r)[0], places(r)[1]])]
print(f"{len(todo)} photos to make", flush=True)

address = {}
wanted = [r for r in todo if r in title and not (CACHE / r).exists()]  # Photos from Flickr are put in the folder by hand.
for n in range(0, len(wanted), 40):
    part = wanted[n:n + 40]
    query = urllib.parse.urlencode({
        "action": "query", "format": "json", "formatversion": 2, "prop": "imageinfo", "iiprop": "url|size", "iiurlwidth": 1280,
        "titles": "|".join(title[r] for r in part),
    })
    pages = {p["title"]: p for p in json.loads(get(f"https://commons.wikimedia.org/w/api.php?{query}"))["query"]["pages"]}
    for r in part:
        info = (pages.get(title[r], {}).get("imageinfo") or [None])[0]
        if info:
            # Wikimedia asks tools to use its standard sizes and not the original files.
            size = next((w for w in (1280, 960, 500) if info["width"] > w), None)
            if size:
                address[r] = info["thumburl"].split("?")[0].replace("/1280px-", f"/{size}px-") if info["width"] > 1280 else thumb(info["url"], size)
    time.sleep(1)

failed = []
for n, r in enumerate(todo):
    file = CACHE / r
    if not file.exists():
        data = get(address[r].split("?")[0]) if r in address else None
        if not data:
            failed.append(r)
            continue
        file.write_bytes(data)
        time.sleep(0.4)
    with Image.open(file) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        cards, sharp = places(r)
        for card in cards:
            if not card.exists():
                ImageOps.fit(im, (640, 480), Image.LANCZOS).save(card, quality=68, method=6)
        # Never made bigger than the original.
        width = int(min(1280, im.width, im.height * 4 / 3))
        ImageOps.fit(im, (width, width * 3 // 4), Image.LANCZOS).save(sharp, quality=QUALITY, method=6)
    if n % 50 == 49:
        print(n + 1, flush=True)

for folder in (SMALL, LARGE):
    for f in folder.glob("*.webp"):
        if f.stem not in images or f.stem not in packed or (folder == LARGE and images[f.stem].get("online")):
            f.unlink()
size = {f.name: sum(p.stat().st_size for p in f.glob("*.webp")) / 1048576 for f in (SMALL, LARGE)}
print(f"Done. MB: {size}. Failed: {failed or 'none'}")
