"""Compare h-tabletop f42 in the frozen review camera, outline, and material pipeline."""
import argparse
import json
import sys
from pathlib import Path
from urllib.parse import urlsplit

import numpy as np
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
BASE = HERE.parents[1]
sys.path.insert(0, str(BASE/"round3/visual"))
from compare import SIZE, capture, digest, prior, projected_triangles, read, sampling_regions


def compare(args):
    modes = ("layers", "r2", "r3", "palm")
    datasets = {key: args.holdout/key for key in modes[:-1]}
    datasets["palm"] = args.palm
    sources = {key: read(folder/"manifest.json") for key, folder in datasets.items()}
    poses = read(BASE/"round3/holdout-samples.json")["samples"]
    index = next(i for i, s in enumerate(poses) if s["actionId"] == "h-tabletop" and s["frame"] == 42)
    pose = poses[index]
    for manifest in sources.values():
        sample = manifest["samples"][index]
        if (sample["actionId"], sample["frame"]) != ("h-tabletop", 42):
            raise ValueError("Mismatched pose in geometry export")
    layers = datasets["layers"]
    bind = np.fromfile(layers/"rest.f32", "<f4").reshape(-1, 3)
    faces = np.fromfile(layers/"faces.i32", "<i4").reshape(-1, 3)
    region = sampling_regions(bind, sources["layers"])["right_wrist"]
    vertices = np.zeros(len(bind), bool)
    vertices[region] = True
    tris = faces[vertices[faces].all(axis=1)]
    xyz = {key: np.fromfile(folder/f"{index}.f32", "<f4").reshape(-1, 3) for key, folder in datasets.items()}
    rows, assets = [], {}
    columns = ("Approved", "Frozen R3", "Palm correction", "Palm vs approved")
    sheet = Image.new("RGB", (4*222, 3*154+28), "white")
    draw = ImageDraw.Draw(sheet)
    for i, label in enumerate(columns):
        draw.text((i*222+10, 5), label, fill="black")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page()
        page.on("response", lambda response: assets.__setitem__(urlsplit(response.url).path.lstrip("/"), response))
        page.goto(args.url.rstrip("/")+"/?set=holdout&model=r3", wait_until="networkidle")
        page.wait_for_function("window.review", timeout=120_000)
        for i, view in enumerate(prior.VIEWS):
            rendered = {name: capture(page, name, index, view, pose) for name in modes}
            camera, original = rendered["layers"]
            if not all(np.allclose(cam, camera, rtol=0, atol=1e-12) for cam, _ in rendered.values()):
                raise ValueError("Mismatched cameras")
            masks = [projected_triangles(xyz[name], tris, camera) for name in modes]
            old_region = np.logical_or.reduce(masks[:3])
            common_region = old_region | masks[3]
            foreground = prior.foreground(original)
            for name in ("r3", "palm"):
                img = rendered[name][1]
                next_foreground = prior.foreground(img)
                extra = next_foreground & ~foreground
                missing = foreground & ~next_foreground
                different = np.max(np.abs(img-original), axis=2) > 16
                rows.append(dict(view=view, variant=name, historicalRegionPixels=int(old_region.sum()),
                    commonRegionPixels=int(common_region.sum()), historicalXor=int(((extra|missing)&old_region).sum()),
                    commonXor=int(((extra|missing)&common_region).sum()), extra=int((extra&common_region).sum()),
                    missing=int((missing&common_region).sum()), color=int((different&common_region).sum())))
            ys, xs = np.nonzero(common_region)
            box = (max(0, xs.min()-17), max(0, ys.min()-12), min(SIZE, xs.max()+18), min(SIZE, ys.max()+13))
            overlay = original.copy()
            overlay[extra&common_region] = (31, 152, 209)
            overlay[missing&common_region] = (204, 66, 51)
            for j, img in enumerate((original, rendered["r3"][1], rendered["palm"][1], overlay)):
                crop = Image.fromarray(img.astype("uint8")).crop(box)
                factor = min(210/crop.width, 123/crop.height)
                crop = crop.resize((round(crop.width*factor), round(crop.height*factor)), Image.Resampling.NEAREST)
                sheet.paste(crop, (j*222+(222-crop.width)//2, 29+i*154+(123-crop.height)//2))
            draw.text((9, 154*i+155), view, fill="black")
        config = page.evaluate("async () => (await import('./variants.mjs')).variants")
        paths = list(dict.fromkeys(config["palm"][key] for key in ("model", "rules", "runtime", "outline")))
        paths += [config["r3"]["runtime"], "reference/toon-r5.js"]
        actual = {path: digest(assets[path].body()) for path in paths}
        fingerprint = sources["palm"]["sources"]
        for key, field in (("model", "modelSha256"), ("rules", "rulesSha256"), ("runtime", "runtimeSha256")):
            if actual[config["palm"][key]] != fingerprint[field]:
                raise ValueError("Browser asset and geometry export disagree: " + key)
        version = browser.version
        browser.close()
    result = dict(action="h-tabletop", frame=42, resolution=[SIZE, SIZE], region="right_wrist",
        vertices=len(region), triangles=len(tris), maps={"blue": "additional silhouette", "red": "missing silhouette"},
        browser=version, assets=actual, views=rows)
    args.output.write_text(json.dumps(result, indent=2)+"\n", encoding="utf8", newline="\n")
    if args.plate:
        if args.plate.suffix.lower() in (".jpg", ".jpeg"):
            sheet.save(args.plate, quality=94, subsampling=0)
        else:
            sheet.save(args.plate)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8964")
    parser.add_argument("--holdout", type=Path, required=True, help="Round-three holdout exports")
    parser.add_argument("--palm", type=Path, required=True, help="The full 96-pose palm export")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--plate", type=Path)
    compare(parser.parse_args())

