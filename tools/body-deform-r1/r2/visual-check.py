"""Capture the 42 review poses on identical cameras and compare their toon silhouettes."""
import argparse
import base64
import csv
import json
from pathlib import Path

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
from scipy.ndimage import binary_erosion, distance_transform_edt

HERE = Path(__file__).resolve().parent
SAMPLES = json.loads((HERE.parent / "motion-samples.json").read_bytes())["samples"]
VIEWS = ("front", "side", "back")


def frame_name(sample, view):
    return f"{sample['actionId']}-{sample['frame']}-{view}.png"


def capture(url, folder, mode):
    target = folder / mode
    target.mkdir(parents=True, exist_ok=True)
    errors, cameras = [], {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda msg: errors.append(msg.text) if "Shader Error" in msg.text else None)
        page.goto(url, wait_until="networkidle")
        page.wait_for_function("window.review", timeout=120_000)
        for i, sample in enumerate(SAMPLES):
            for view in VIEWS:
                state, png = page.evaluate("""async ([mode,index,view]) => {
                    const state = await window.review.show(mode,index,view,true);
                    return [state,document.querySelector('#stage canvas').toDataURL('image/png').split(',')[1]];
                }""", [mode, i, view])
                if not state["hair"] or state["mode"] != mode or state["frame"] != sample["frame"]:
                    raise ValueError(state)
                cameras[frame_name(sample, view)] = state["camera"]
                (target / frame_name(sample, view)).write_bytes(base64.b64decode(png))
        browser.close()
    if errors:
        raise RuntimeError(errors)
    (target / "cameras.json").write_text(json.dumps(cameras), encoding="utf-8")


def foreground(rgb):
    # Controls antialias noise when estimating the body against the solid background.
    mask = np.max(np.abs(rgb - rgb[0, 0]), axis=2) > 24
    if mask.sum() < 1500 or mask[0].any() or mask[-1].any() or mask[:, 0].any() or mask[:, -1].any():
        raise ValueError("Blank or cropped view")
    return mask


def moved_patches(ref_dir, candidate_dir):
    # Include all corners of every moved triangle in both bodies. Keep the two
    # wrists separate so the torso between them still counts in the image test.
    def points(folder, filename):
        return np.fromfile(folder / filename, "<f4").reshape(-1, 3)
    indices = [np.fromfile(d / "faces.i32", "<i4") for d in (ref_dir, candidate_dir)]
    if not np.array_equal(*indices):
        raise ValueError("The silhouette localization check requires matching topology")
    faces = indices[0].reshape(-1, 3)
    rest = points(ref_dir, "rest.f32")
    manifests = [json.loads((d / "manifest.json").read_bytes()) for d in (ref_dir, candidate_dir)]
    wrists = np.array([manifests[0]["rest"][side+"Hand"]["p"] for side in ("left", "right")])
    nearest = np.linalg.norm(rest[:, None] - wrists, axis=2)
    sides = nearest.argmin(axis=1)
    for index, sample in enumerate(SAMPLES):
        for doc in manifests:
            pose = doc["samples"][index]
            if (pose["actionId"], pose["frame"]) != (sample["actionId"], sample["frame"]):
                raise ValueError("Pose order in geometry and render differs")
        a, b = (points(d, f"{index}.f32") for d in (ref_dir, candidate_dir))
        moved = np.linalg.norm(a - b, axis=1) > 1e-6
        vertices = np.unique(faces[moved[faces].any(axis=1)])
        clouds = []
        for side in (0, 1):
            ids = vertices[sides[vertices] == side]
            if ids.size:
                clouds.append(np.concatenate([a[ids], b[ids]]))
        radius_mm = float(nearest[moved].min(axis=1).max(initial=0) * 1000)
        yield clouds, radius_mm


def projected_patches(clouds, camera, size):
    mask = np.zeros((size, size), dtype=bool)
    matrix = np.asarray(camera).reshape(4, 4).T
    for xyz in clouds:
        clip = xyz @ matrix[:, :3].T + matrix[:, 3]
        xy = clip[:, :2] / clip[:, 3:4]
        pixels = (1 + xy * [1, -1]) * (.5 * size)
        # Allow five pixels for the toon ink shell and edge antialiasing.
        x0, y0 = np.maximum(0, np.floor(pixels.min(axis=0)).astype(int) - 5)
        x1, y1 = np.minimum(size, np.ceil(pixels.max(axis=0)).astype(int) + 6)
        mask[y0:y1, x0:x1] = True
    return mask


def compare(folder, table, approved_dump, r2_dump):
    rows = []
    cameras = [json.loads((folder / mode / "cameras.json").read_bytes()) for mode in ("layers", "r2")]
    for sample, (patches, radius) in zip(SAMPLES, moved_patches(approved_dump, r2_dump), strict=True):
        for view in VIEWS:
            name = frame_name(sample, view)
            ref, test = (np.asarray(Image.open(folder / mode / name).convert("RGB"), dtype=np.int16)
                         for mode in ("layers", "r2"))
            if not np.array_equal(ref[0, 0], test[0, 0]):
                raise ValueError(f"Background changed in {name}")
            if not np.allclose(cameras[0][name], cameras[1][name], rtol=0, atol=1e-12):
                raise ValueError(f"Camera changed in {name}")
            a, b = foreground(ref), foreground(test)
            overlap, union = a & b, a | b
            edge_a, edge_b = a ^ binary_erosion(a), b ^ binary_erosion(b)
            distances = np.concatenate([distance_transform_edt(~edge_b)[edge_a],
                                        distance_transform_edt(~edge_a)[edge_b]])
            changed = np.max(np.abs(ref - test), axis=2) > 16
            local = projected_patches(patches, cameras[0][name], ref.shape[0])
            rows.append(dict(action=sample["actionId"], frame=sample["frame"], view=view,
                             silhouetteIoU=round(overlap.sum() / union.sum(), 7),
                             outlineP99Px=round(float(np.percentile(distances, 99)), 4),
                             outlineMaxPx=round(float(distances.max()), 4),
                             colorChangedPct=round(100 * (changed & overlap).sum() / overlap.sum(), 4),
                             maxBindDistanceToWristMm=round(radius, 3),
                             outsidePatchSilhouetteDiffPx=int(((a ^ b) & ~local).sum()),
                             outsidePatchColorDiffPx=int((changed & ~local).sum())))
    table.parent.mkdir(parents=True, exist_ok=True)
    with table.open("w", newline="", encoding="utf-8") as stream:
        writer = csv.DictWriter(stream, rows[0])
        writer.writeheader()
        writer.writerows(rows)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    render = commands.add_parser("capture")
    render.add_argument("mode", choices=("layers", "r2"))
    render.add_argument("--url", default="http://127.0.0.1:8943/")
    report = commands.add_parser("compare")
    report.add_argument("--table", required=True, type=Path)
    report.add_argument("--approved-dump", required=True, type=Path)
    report.add_argument("--r2-dump", required=True, type=Path)
    for command in (render, report):
        command.add_argument("--frames", required=True, type=Path)
    args = parser.parse_args()
    if args.command == "capture":
        capture(args.url, args.frames, args.mode)
    else:
        compare(args.frames, args.table, args.approved_dump, args.r2_dump)
