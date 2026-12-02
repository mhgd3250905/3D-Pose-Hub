"""Read paired WebGL canvases at 640x640, keeping only numeric measurements."""
import argparse
import base64
import csv
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import sys
from urllib.parse import urlencode, urlsplit

import numpy as np
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
from scipy.ndimage import binary_erosion, distance_transform_edt

HERE = Path(__file__).resolve().parent
BASE = HERE.parents[1]
sys.path.insert(0, str(BASE))
from measure import sampling_regions

spec = importlib.util.spec_from_file_location("round2_visual", BASE / "r2/visual-check.py")
prior = importlib.util.module_from_spec(spec)
spec.loader.exec_module(prior)
SIZE = 640


def digest(data):
    return hashlib.sha256(data).hexdigest()


def read(file):
    return json.loads(file.read_bytes())


def projected_triangles(vertices, triangles, camera):
    matrix = np.array(camera).reshape(4, 4).T
    clip = vertices @ matrix[:, :3].T + matrix[:, 3]
    pixels = np.rint((1 + clip[:, :2] / clip[:, 3:4] * [1, -1]) * SIZE / 2).astype(int)
    coverage = Image.new("1", (SIZE, SIZE))
    draw = ImageDraw.Draw(coverage)
    for tri in pixels[triangles].reshape(-1, 6).tolist():
        draw.polygon(tri, fill=1)
    return np.asarray(coverage)


def capture(page, mode, index, view, pose):
    state, png = page.evaluate("""async ([mode,index,view]) => {
        const state = await window.review.show(mode,index,view,true);
        return [state,document.querySelector('#stage canvas').toDataURL('image/png').split(',')[1]];
    }""", [mode, index, view])
    if (not state["hair"] or state["mode"] != mode or state["action"] != pose["actionId"] or
            state["frame"] != pose["frame"] or state["meshes"] < 8):
        raise ValueError(state)
    with Image.open(io.BytesIO(base64.b64decode(png))) as img:
        if img.size != (SIZE, SIZE):
            raise ValueError(img.size)
        rgb = np.asarray(img.convert("RGB"), dtype=np.int16)
    return state["camera"], rgb


def row_metrics(a, b, local, crotch):
    if not np.array_equal(a[0, 0], b[0, 0]):
        raise ValueError("Viewer background differs")
    fa, fb = prior.foreground(a), prior.foreground(b)
    overlap = fa & fb
    silhouette_diff = fa ^ fb
    edge_a = fa ^ binary_erosion(fa)
    edge_b = fb ^ binary_erosion(fb)
    distances = np.concatenate([distance_transform_edt(~edge_a)[edge_b], distance_transform_edt(~edge_b)[edge_a]])
    changed = np.max(abs(a - b), axis=2) > 16
    result = dict(silhouetteIoU=round(float(overlap.sum() / (fa | fb).sum()), 7),
                  outlineP99Px=round(float(np.percentile(distances, 99)), 4),
                  outlineMaxPx=round(float(distances.max()), 4),
                  colorChangedPct=round(float(100 * (changed & overlap).sum() / overlap.sum()), 4),
                  outsidePatchSilhouetteDiffPx=int((silhouette_diff & ~local).sum()),
                  outsidePatchColorDiffPx=int((changed & ~local).sum()))
    if crotch is None:
        result.update(crotchProjectedPx="", crotchColorDiffPx="", crotchSilhouetteDiffPx="",
                      crotchColorDiffOutsideWristPatchPx="")
    else:
        result.update(crotchProjectedPx=int(crotch.sum()), crotchColorDiffPx=int((changed & crotch).sum()),
                      crotchSilhouetteDiffPx=int((silhouette_diff & crotch).sum()),
                      crotchColorDiffOutsideWristPatchPx=int((changed & crotch & ~local).sum()))
    return result


def extrema(rows, key, lowest=False):
    row = (min if lowest else max)(rows, key=lambda r: r[key])
    return {k: row[k] for k in ("action", "frame", "view", key)}


def compare(args):
    source = BASE / ("round3/holdout-samples.json" if args.suite == "holdout" else "motion-samples.json")
    samples = read(source)["samples"]
    prior.SAMPLES = samples
    approved = read(args.approved_dump / "manifest.json")
    candidate = read(args.candidate_dump / "manifest.json")
    faces = np.fromfile(args.approved_dump / "faces.i32", "<i4").reshape(-1, 3)
    rest = np.fromfile(args.approved_dump / "rest.f32", "<f4").reshape(-1, 3)
    vertices = sampling_regions(rest, approved)["crotch"]
    remap = np.full(len(rest), -1)
    remap[vertices] = np.arange(len(vertices))
    triangles = remap[faces]
    triangles = triangles[(triangles >= 0).all(axis=1)]
    if len(vertices) != 4159 or not len(triangles):
        raise ValueError("Approved crotch region differs from geometric audit")
    query = urlencode(dict(set=args.suite, model=args.mode))
    rows, errors, loaded = [], [], {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda msg: errors.append(msg.text) if "Shader Error" in msg.text else None)
        page.on("response", lambda r: loaded.__setitem__(urlsplit(r.url).path.lstrip("/"), r)
                if urlsplit(r.url).netloc == urlsplit(args.url).netloc else None)
        page.goto(args.url.rstrip("/") + "/?" + query, wait_until="networkidle")
        page.wait_for_function("window.review", timeout=120_000)
        browser_order = page.evaluate("window.review.samples.map(x=>[x.actionId,x.frame])")
        if browser_order != [[s["actionId"], s["frame"]] for s in samples]:
            raise ValueError("Website is serving a different sample list")
        configs = page.evaluate("async ()=> (await import('./variants.mjs')).variants")
        clouds = prior.moved_patches(args.approved_dump, args.candidate_dump)
        for i, (s, (patches, radius)) in enumerate(zip(samples, clouds, strict=True)):
            crotch_vertices = None
            if s["actionId"] == "breaking-airflare":
                raw = np.fromfile(args.approved_dump / f"{i}.f32", "<f4").reshape(-1, 3)
                crotch_vertices = raw[vertices]
            for view in prior.VIEWS:
                camera, a = capture(page, "layers", i, view, s)
                test_camera, b = capture(page, args.mode, i, view, s)
                if not np.allclose(camera, test_camera, rtol=0, atol=1e-12):
                    raise ValueError(f"Camera differs at {i} {view}")
                local = prior.projected_patches(patches, camera, SIZE)
                crop = projected_triangles(crotch_vertices, triangles, camera) if crotch_vertices is not None else None
                rows.append(dict(action=s["actionId"], frame=s["frame"], view=view,
                                 maxBindDistanceToWristMm=round(radius, 3), **row_metrics(a, b, local, crop)))
        def served_sha(file):
            response = loaded[file]
            if not response.ok:
                raise ValueError(f"{file}: HTTP {response.status}")
            return digest(response.body())
        config = configs[args.mode]
        hashes = {k + "Sha256": served_sha(config[k]) for k in ("model", "rules", "runtime", "outline")}
        hashes.update(referenceSha256=served_sha(configs["layers"]["model"]), inputsSha256=served_sha(source.relative_to(BASE).as_posix()),
                      r7Sha256=served_sha("reference/crotchfix.js"), v31Sha256=served_sha("reference/crotchfix-v31.js"),
                      toonSha256=served_sha("reference/toon-r5.js"), viewerSha256=served_sha("viewer.mjs"),
                      playbackSha256=served_sha("round3/playback.mjs"))
        for key, value in candidate["sources"].items():
            if key in hashes and hashes[key] != value:
                raise ValueError(f"Browser and geometry export differ on {key}")
        if hashes["inputsSha256"] != digest(source.read_bytes()) or hashes["referenceSha256"] != digest((BASE/configs["layers"]["model"]).read_bytes()):
            raise ValueError("Browser data differs from fixed local reference")
        version = browser.version
        browser.close()
    if errors:
        raise RuntimeError(errors)
    args.out.mkdir(parents=True, exist_ok=True)
    file = args.out / f"{args.suite}-{args.mode}.csv"
    with file.open("w", encoding="utf-8", newline="") as s:
        writer = csv.DictWriter(s, fieldnames=rows[0], lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    af = [r for r in rows if r["crotchProjectedPx"] != ""]
    report = dict(mode=args.mode, suite=args.suite, pairedViews=len(rows), poses=len(samples), width=SIZE, height=SIZE,
                  views=prior.VIEWS, browser=version, sources=hashes, csvSha256=digest(file.read_bytes()),
                  minimumIoU=extrema(rows, "silhouetteIoU", True), medianIoU=float(np.median([r["silhouetteIoU"] for r in rows])),
                  maxima={k: extrema(rows, k) for k in ("outlineP99Px", "outlineMaxPx", "colorChangedPct",
                          "maxBindDistanceToWristMm", "outsidePatchSilhouetteDiffPx", "outsidePatchColorDiffPx")},
                  afCrotch=dict(pairedViews=len(af), referenceVertices=len(vertices), referenceTriangles=len(triangles),
                                maxColorDiff=extrema(af, "crotchColorDiffPx"), maxSilhouetteDiff=extrema(af, "crotchSilhouetteDiffPx"),
                                maxColorDiffOutsideWristPatch=extrema(af, "crotchColorDiffOutsideWristPatchPx")))
    file.with_suffix(".json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf8", newline="\n")
    print(file, len(rows), "paired WebGL views", "minimum IoU", report["minimumIoU"], flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--suite", required=True, choices=["holdout", "original"])
    p.add_argument("--mode", required=True, choices=["r2", "r3"])
    p.add_argument("--url", default="http://127.0.0.1:8964")
    p.add_argument("--approved-dump", required=True, type=Path)
    p.add_argument("--candidate-dump", required=True, type=Path)
    p.add_argument("--out", default=HERE, type=Path)
    compare(p.parse_args())
