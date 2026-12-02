"""Measure the three local failures from the frozen R2 holdout in the live viewer."""
import argparse
import base64
import csv
import io
from pathlib import Path
from urllib.parse import urlsplit
from PIL import Image, ImageDraw
import numpy as np
from playwright.sync_api import sync_playwright

from compare import BASE, HERE, SIZE, capture, digest, prior, projected_triangles, read, sampling_regions

TARGETS = (("h-crossbody", 57, "left_wrist"), ("h-tabletop", 42, "right_wrist"),
           ("h-9090-liftoff", 18, "crotch"))


def check(args):
    modes = ("layers", "r2", "r3")
    refs = args.dump / "layers"
    samples = read(BASE / "round3/holdout-samples.json")["samples"]
    manifest = read(refs / "manifest.json")
    rest = np.fromfile(refs / "rest.f32", "<f4").reshape(-1, 3)
    regions = sampling_regions(rest, manifest)
    faces = np.fromfile(refs / "faces.i32", "<i4").reshape(-1, 3)
    rows, loaded = [], {}
    sheet = Image.new("RGB", (660, len(TARGETS)*3*110), "white") if args.inspect else None
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page()
        page.on("response", lambda r: loaded.__setitem__(urlsplit(r.url).path.lstrip("/"), r))
        page.goto(args.url.rstrip("/") + "/?set=holdout&model=r3", wait_until="networkidle")
        page.wait_for_function("window.review", timeout=120000)
        for j, (aid, frame, region) in enumerate(TARGETS):
            i = next(i for i, s in enumerate(samples) if (s["actionId"], s["frame"]) == (aid, frame))
            ids = regions[region]
            mask = np.zeros(len(rest), dtype=bool)
            mask[ids] = True
            triangles = faces[mask[faces].all(axis=1)]
            xyz = {mode:np.fromfile(args.dump / mode / f"{i}.f32", "<f4").reshape(-1, 3) for mode in modes}
            for k, view in enumerate(prior.VIEWS):
                imgs, cameras = {}, {}
                for mode in modes:
                    cameras[mode], imgs[mode] = capture(page, mode, i, view, samples[i])
                    if not np.allclose(cameras[mode], cameras["layers"], rtol=0, atol=1e-12):
                        raise ValueError("Camera mismatch")
                roi = np.logical_or.reduce([projected_triangles(xyz[m], triangles, cameras[m]) for m in modes])
                for base, test in (("layers","r2"), ("layers","r3"), ("r2","r3")):
                    a, b = imgs[base], imgs[test]
                    changed = (np.max(abs(a-b), axis=2) > 16) & roi
                    sil = (prior.foreground(a) ^ prior.foreground(b)) & roi
                    rows.append(dict(action=aid, frame=frame, view=view, region=region, reference=base,
                                     candidate=test, regionVertices=len(ids), regionTriangles=len(triangles),
                                     projectedPx=int(roi.sum()), colorDiffPx=int(changed.sum()),
                                     silhouetteDiffPx=int(sil.sum())))
                if sheet is not None:
                    y, x = np.nonzero(roi)
                    bounds = (max(0, int(x.min())-20),max(0, int(y.min())-20),
                              min(SIZE, int(x.max())+21), min(SIZE,int(y.max())+21))
                    for c, mode in enumerate(modes):
                        crop = Image.fromarray(imgs[mode].astype("uint8")).crop(bounds)
                        crop.thumbnail((216,87),Image.Resampling.LANCZOS)
                        top = (j*3+k)*110
                        sheet.paste(crop,(c*220+(220-crop.width)//2,top))
                        ImageDraw.Draw(sheet).text((c*220+2,top+89),f"{mode} {aid} {view}",fill="black")
        cfg = page.evaluate("async ()=> (await import('./variants.mjs')).variants")
        for mode in ("r2", "r3"):
            expected = read(HERE / f"holdout-{mode}.json")["sources"]
            for key in ("model","rules","runtime","outline"):
                assert digest(loaded[cfg[mode][key]].body()) == expected[key+"Sha256"]
        browser.close()
    dest = HERE / "holdout-hotspots.csv"
    with dest.open("w", newline="",encoding="utf8") as f:
        writer = csv.DictWriter(f, rows[0], lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    if sheet is not None:
        data=io.BytesIO()
        sheet.save(data,"JPEG",quality=92)
        print(base64.b64encode(data.getvalue()).decode())
    else:
        print(dest, len(rows), "comparisons")


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--url",default="http://127.0.0.1:8964")
    p.add_argument("--dump",type=Path,required=True)
    p.add_argument("--inspect",action="store_true",help="Print an in-memory contact sheet as base64")
    check(p.parse_args())
