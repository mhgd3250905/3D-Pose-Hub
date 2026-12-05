#!/usr/bin/env python3
"""fitness-meta-r1 rendered loops on R2 (pack/r2-v1/media/<id>/fitness-20261205/<id>.loop.720.mp4).

fetch : one id at a time (no concurrency): HEAD, then GET to a local copy; receipt = HTTP status, Content-Length,
        ETag, bytes, SHA-256, MD5 (ETag check), ffprobe stream facts. Writes <work>/receipts.json.
stills: cover (640x640) and thumbnail (192x192) WebP q80 from frame 0 of each loop (the loops are opaque
        720x720 and R2 has no cover/thumbnail for them; the SDK needs all three media kinds).
        Run under /workspace/bin/heavy. Writes <work>/stills/<id>.{cover,thumbnail}.webp + stills.json.
Never uploads anything.
"""
import argparse, datetime, hashlib, json, subprocess, urllib.request
from pathlib import Path

BASE = "https://media.uuugk.win/"
PREFIX = "pack/r2-v1/"
SET = "fitness-20261205"
WORK = Path("/workspace/work/meta-media-r1")
UA = {"User-Agent": "curl/8.5.0"}  # Cloudflare answers 403 to the default Python UA


def key(aid):
    return f"media/{aid}/{SET}/{aid}.loop.720.mp4"


def probe(p):
    pr = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", str(p)]))
    v = next(s for s in pr["streams"] if s["codec_type"] == "video")
    num, den = (int(x) for x in v["r_frame_rate"].split("/"))
    return {"width": v["width"], "height": v["height"], "codec": v["codec_name"], "pixelFormat": v.get("pix_fmt"),
            "fps": round(num / den, 3), "frames": int(v.get("nb_read_frames") or v.get("nb_frames")),
            "durationSeconds": round(float(pr["format"]["duration"]), 3),
            "audio": any(s["codec_type"] == "audio" for s in pr["streams"])}


def fetch(ids):
    out, dl = [], WORK / "dl"
    dl.mkdir(parents=True, exist_ok=True)
    for aid in ids:
        url = BASE + PREFIX + key(aid)
        row = {"id": aid, "url": url, "objectKey": PREFIX + key(aid), "path": key(aid)}
        try:
            with urllib.request.urlopen(urllib.request.Request(url, method="HEAD", headers=UA), timeout=30) as r:
                row.update(head=r.status, contentLength=int(r.headers.get("Content-Length", -1)),
                           etag=(r.headers.get("ETag") or "").strip('"'), lastModified=r.headers.get("Last-Modified"))
        except urllib.error.HTTPError as e:
            row.update(head=e.code)
        if row["head"] == 200:
            f = dl / f"{aid}.loop.720.mp4"
            if not f.is_file():
                with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                    f.write_bytes(r.read())
            b = f.read_bytes()
            row.update(bytes=len(b), sha256=hashlib.sha256(b).hexdigest(), md5=hashlib.md5(b).hexdigest(), **probe(f))
            row["verified"] = row["contentLength"] == row["bytes"] and row["etag"] == row["md5"]
        out.append(row)
        print(aid, row["head"], row.get("verified"), flush=True)
    (WORK / "receipts.json").write_text(json.dumps({"checkedAt": datetime.datetime.now().astimezone().isoformat(timespec="seconds"),
                                                     "count": len(out), "items": out}, ensure_ascii=False, indent=1) + "\n")


def stills():
    rec = json.loads((WORK / "receipts.json").read_text())["items"]
    sd = WORK / "stills"
    sd.mkdir(exist_ok=True)
    res = []
    for r in rec:
        if r["head"] != 200:
            continue
        src = WORK / "dl" / f"{r['id']}.loop.720.mp4"
        for kind, size in (("cover", 640), ("thumbnail", 192)):
            dst = sd / f"{r['id']}.{kind}.webp"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-threads", "1", "-i", str(src), "-frames:v", "1",
                            "-vf", f"scale={size}:{size}:flags=lanczos", "-c:v", "libwebp", "-quality", "80",
                            "-compression_level", "6", "-map_metadata", "-1", str(dst)], check=True)
            b = dst.read_bytes()
            res.append({"id": r["id"], "kind": kind, "file": str(dst), "width": size, "height": size, "alpha": False,
                        "coverFrame": 0, "bytes": len(b), "sha256": hashlib.sha256(b).hexdigest()})
    (WORK / "stills.json").write_text(json.dumps(res, ensure_ascii=False, indent=1) + "\n")
    print("stills", len(res))


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("cmd", choices=("fetch", "stills"))
    ap.add_argument("--ids", type=Path, default=WORK / "ids.json")
    a = ap.parse_args()
    fetch(json.loads(a.ids.read_text())) if a.cmd == "fetch" else stills()
