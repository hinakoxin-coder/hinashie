#!/usr/bin/env python3
"""Mirror verified song artwork to GitHub Pages, keeping failed sources unchanged."""
import hashlib, io, json, pathlib, re, time, urllib.request
from PIL import Image, ImageOps

ROOT = pathlib.Path("fukuoka-trip-deploy")
SOURCES = [ROOT / "archive-song-meta.js", ROOT / "setlist-data.js"]
OUT = ROOT / "song-jackets"
REPORT = pathlib.Path("reports/jacket-localization.json")
OUT.mkdir(parents=True, exist_ok=True)
REPORT.parent.mkdir(parents=True, exist_ok=True)
MAX_BYTES = 12 * 1024 * 1024
MAX_PIXELS = 30_000_000
Image.MAX_IMAGE_PIXELS = MAX_PIXELS
results = []
cache = {}

def fetch(url):
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (compatible; HinaShieArtworkMirror/1.0)",
        "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        "Referer": "https://gakuen-label.idolmaster-official.jp/",
    })
    with urllib.request.urlopen(req, timeout=20) as response:
        if response.status != 200:
            raise ValueError("HTTP " + str(response.status))
        data = response.read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES:
            raise ValueError("image exceeds 12MB")
        return data

for source in SOURCES:
    raw = source.read_text(encoding="utf-8")
    begin, end = raw.index("{"), raw.rindex("}") + 1
    data = json.loads(raw[begin:end])
    changed = 0
    for song in data["songs"]:
        url = song.get("image", "")
        if not url.startswith(("https://", "http://")):
            continue
        name = song.get("title", "untitled")
        if url in cache:
            dest = cache[url]
        else:
            dest = None
            try:
                raw_img = fetch(url)
                with Image.open(io.BytesIO(raw_img)) as image:
                    image.verify()
                with Image.open(io.BytesIO(raw_img)) as image:
                    if image.width < 100 or image.height < 100:
                        raise ValueError("image is too small")
                    if image.width * image.height > MAX_PIXELS:
                        raise ValueError("image too large")
                    image = ImageOps.exif_transpose(image).convert("RGB")
                    image.thumbnail((400, 400), Image.Resampling.LANCZOS)
                    if image.width != image.height:
                        image = ImageOps.fit(image, (min(image.width,image.height),)*2, method=Image.Resampling.LANCZOS)
                    digest = hashlib.sha256(url.encode()).hexdigest()[:20]
                    dest = OUT / (digest + ".webp")
                    image.save(dest, "WEBP", quality=82, method=6)
                    with Image.open(dest) as check:
                        check.verify()
                cache[url] = dest
            except Exception as exc:
                results.append({"song":name,"source":str(source),"status":"failed","reason":str(exc)[:200],"url":url})
                continue
        song["image"] = "song-jackets/" + dest.name
        changed += 1
        results.append({"song":name,"source":str(source),"status":"localized","path":song["image"]})
    if changed:
        source.write_text(raw[:begin] + json.dumps(data, ensure_ascii=False, indent=2) + raw[end:], encoding="utf-8")
    print(source, "localized", changed)
REPORT.write_text(json.dumps({"results":results,"localized":sum(x["status"]=="localized" for x in results),"failed":sum(x["status"]=="failed" for x in results)},ensure_ascii=False,indent=2),encoding="utf-8")
print("TOTAL",len(results),"LOCALIZED",sum(x["status"]=="localized" for x in results),"FAILED",sum(x["status"]=="failed" for x in results))
