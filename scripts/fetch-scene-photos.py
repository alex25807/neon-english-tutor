#!/usr/bin/env python3
"""Download Wikimedia Commons photos for lesson scenes. CC0 / CC BY / CC BY-SA only."""
from __future__ import annotations

import json
import subprocess
import urllib.parse
import urllib.request
from pathlib import Path

UA = "neon-english-tutor/1.0 (educational; https://github.com/alex25807/neon-english-tutor)"
OUT = Path(__file__).resolve().parents[1] / "public" / "scenes"

# local name -> Commons file title
FILES = {
    "zoo": "File:Giraffe Ithala KZN South Africa Luca Galuzzi 2004.JPG",
    "room": "File:Cozy living room with a gray sofa.jpg",
    "cafe": "File:Orange juice 1 edit1.jpg",
    "weather": "File:White Cumulus Clouds against Blue Sky (2).jpg",
    "compare-giraffe": "File:Giraffe Ithala KZN South Africa Luca Galuzzi 2004.JPG",
    "compare-cat": "File:Cat November 2010-1a.jpg",
    "park": "File:Path through the trees in Albert Park - geograph.org.uk - 1299806.jpg",
    "school": "File:Empty classroom.jpg",
    "shop": "File:A fruit stand in Mauritius.jpg",
    "doctor": "File:Doctors stethoscope 1.jpg",
    "clock": "File:Round analog clock (Unsplash).jpg",
    "hello": "File:Man and Woman Shaking Hands.jpg",
    "phone": "File:Apple-iphone-smartphone-desk (24243796611).jpg",
    "farm-city": "File:Philadelphia skyline-daytime-crop1.jpg",
    "farm-cow": "File:Dairy cows on pasture in Ireland.jpg",
    "picnic": "File:Picnic basket 01.jpg",
    "tent": "File:A small tent with a blue tarp draped over it sits in a clearing between trees. (46645bde-1a56-4bca-bdcf-5d48330ee411).jpg",
    "card": "File:1923 - East Knoyle postcard - back.jpg",
}


def api(titles: list[str]) -> dict:
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "titles": "|".join(titles),
        "prop": "imageinfo",
        "iiprop": "url|extmetadata|size|mime",
        "iiurlwidth": 1600,
    })
    req = urllib.request.Request(
        f"https://commons.wikimedia.org/w/api.php?{params}",
        headers={"User-Agent": UA},
    )
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.loads(r.read().decode())


def download(url: str, dest: Path) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r, dest.open("wb") as f:
        f.write(r.read())


def to_webp(src: Path, dest: Path) -> None:
    subprocess.check_call([
        "ffmpeg", "-y", "-i", str(src),
        "-vf", "scale=1280:-2",
        "-q:v", "50",
        str(dest),
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    tmp = OUT / "_tmp"
    tmp.mkdir(exist_ok=True)
    pages = api(list(dict.fromkeys(FILES.values()))).get("query", {}).get("pages", {})
    by_title = {p["title"]: p for p in pages.values()}
    credits = []
    for local, title in FILES.items():
        page = by_title.get(title)
        if not page or not page.get("imageinfo"):
            raise SystemExit(f"missing {title}")
        info = page["imageinfo"][0]
        meta = info.get("extmetadata") or {}
        lic = (meta.get("LicenseShortName") or {}).get("value", "?")
        artist = (meta.get("Artist") or {}).get("value", "Unknown")
        url = info.get("thumburl") or info.get("url")
        raw = tmp / f"{local}.src"
        webp = OUT / f"{local}.webp"
        print("GET", local, lic, url[:90])
        download(url, raw)
        to_webp(raw, webp)
        credits.append({
            "file": f"{local}.webp",
            "commons": title,
            "license": lic,
            "artist": artist,
            "page": f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}",
        })
        print(" ", webp.stat().st_size, "bytes")
    (OUT / "credits.json").write_text(json.dumps(credits, indent=2, ensure_ascii=False) + "\n")
    for p in tmp.iterdir():
        p.unlink()
    tmp.rmdir()


if __name__ == "__main__":
    main()
