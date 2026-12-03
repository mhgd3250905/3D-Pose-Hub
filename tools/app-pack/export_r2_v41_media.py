#!/usr/bin/env python3
"""Encode r2-v41 App media from approved, hash-pinned transparent captures."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys

from PIL import Image

TOOLS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(TOOLS / "action-completion-v3"))
from postprocess import encoder_command, pack_frame, probe_video, WINDOWS_HIDDEN

PRODUCTION = TOOLS.parent / "catalog" / "production"
PROVENANCE_FIELDS = (
    "id", "specSha256Lf", "model", "hands", "camera", "cameraScale",
    "output", "jointCorrections",
)
WAIVERS = {
    "t-lsit-tuck-planche-switch": {
        "package": "full-body-gaps-r2-batch4-lsit-df026007",
        "sha256": "ceefda5dc048a166192361cceaeac563115a090c0d034860a28daca26f295646",
        "recipeFamily": "flare-drills-r2",
    },
    "t-wall-handstand-straddle-lower": {
        "package": "full-body-gaps-r2-batch4-wallhs-0c300b6f",
        "sha256": "9492cef147c1f0ff0254f18a41c664eaa8abbf329cb2f811d470da7b8e90c6f6",
        "recipeFamily": "flare-drills-r1",
    },
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def load(path):
    return json.loads(path.read_bytes())


def receipt(path):
    raw = path.read_bytes()
    return {"bytes": len(raw), "sha256": sha256(raw).hexdigest()}


def inside(root, path):
    path = Path(path)
    path = (root / path).resolve()
    require(path.is_relative_to(root.resolve()), f"Unexpected source path {path}")
    return path


def collect_sources(root):
    picked = {}
    for directory in sorted(root.glob("full-body-gaps-r2-*")):
        for manifest in sorted(directory.rglob("manifest.json")):
            batch = load(manifest)
            for action in batch.get("actions", []):
                if action.get("status") not in {"pass", "qa-issue"}:
                    continue
                aid = action["id"]
                waiver = WAIVERS.get(aid)
                if waiver:
                    if manifest.parent != root / waiver["package"]:
                        continue
                    require(receipt(manifest)["sha256"] == waiver["sha256"], f"Waiver manifest changed: {aid}")
                    recipes = [PRODUCTION / waiver["recipeFamily"] / "recipes" / f"{aid}.json"]
                else:
                    if action["status"] != "pass":
                        continue
                    recipes = list(PRODUCTION.glob(f"full-body-gaps-r2*/recipes/{aid}.json"))
                snapshot_path = manifest.parent / "masters" / aid / "recipe.snapshot.json"
                if not snapshot_path.is_file():
                    continue
                snapshot = load(snapshot_path)
                for recipe in recipes:
                    current = load(recipe)
                    if not all(snapshot.get(key) == current.get(key) for key in PROVENANCE_FIELDS):
                        continue
                    require(aid not in picked, f"Ambiguous approved source: {aid}")
                    picked[aid] = (manifest, batch, action, recipe)
    require(len(picked) == 28 and WAIVERS.keys() <= picked.keys(), f"Expected 28 approved sources, got {list(picked)}")
    return picked


def capture(manifest, action):
    root = manifest.parent
    aid = action["id"]
    layer = action["masters"]
    layer_path = inside(root, layer["path"])
    measured = receipt(layer_path)
    require(measured["sha256"] == layer["sha256"] and measured["bytes"] == layer["bytes"], f"Changed layer manifest: {aid}")
    data = load(layer_path)
    require(data["complete"] and data["alphaMode"] == "straight", f"Incomplete RGBA capture: {aid}")
    frame_count = action["playbackFrames"]
    require(data["loopFrames"] == frame_count and data["fps"] == action["fps"], f"Frame manifest differs: {aid}")
    package = load(inside(root, action["package"]["path"]))
    peak = package["keyframes"]["peak"]
    require(0 <= peak < frame_count, f"Invalid cover frame: {aid}")
    frames = [frame for frame in data["frames"] if not frame["endpoint"]]
    require([frame["frame"] for frame in frames] == list(range(frame_count)), f"Missing playback frame: {aid}")
    return frames, peak, measured


def verified_image(root, frame):
    source = frame["files"]["v5-toon/body"]
    path = inside(root, source["path"])
    check = receipt(path)
    require(check["sha256"] == source["sha256"], f"Frame changed: {path}")
    if "bytes" in source:
        require(check["bytes"] == source["bytes"], f"Frame size changed: {path}")
    image = Image.open(path)
    require(image.mode == "RGBA" and image.width == image.height, f"Unexpected transparent image: {path}")
    return image


def resize(image, size):
    with image.convert("RGBa") as associated:
        return associated.resize((size, size), Image.Resampling.LANCZOS).convert("RGBA")


def export(output, aid, manifest, batch, action, recipe):
    frames, peak, layer = capture(manifest, action)
    root = manifest.parent
    media = output / "media" / aid / "r2-v41"
    media.mkdir(parents=True, exist_ok=False)
    video = media / f"{aid}.rgb-alpha.mp4"
    command = encoder_command(video, action["fps"], crf=27, preset="slow")
    command[command.index("-threads") + 1] = "4"
    with subprocess.Popen(command, stdin=subprocess.PIPE, creationflags=WINDOWS_HIDDEN) as encoder:
        try:
            for frame in frames:
                with verified_image(root, frame) as image:
                    encoder.stdin.write(pack_frame(resize(image, 720)).tobytes())
        finally:
            encoder.stdin.close()
        require(encoder.wait() == 0, f"ffmpeg failed: {aid}")
    probe_video(video, {
        "fps": action["fps"], "frameCount": len(frames),
        "durationSeconds": len(frames) / action["fps"],
    })
    objects = {"video": {"path": video.relative_to(output).as_posix(), **receipt(video)}}
    with verified_image(root, frames[peak]) as image:
        for kind, size in [("cover", 640), ("thumbnail", 192)]:
            still = media / f"{aid}.{kind}.alpha.webp"
            resize(image, size).save(still, format="WEBP", quality=80, method=6)
            with Image.open(still) as decoded:
                require(decoded.mode == "RGBA" and decoded.size == (size, size), f"Broken alpha still: {still}")
            objects[kind] = {"path": still.relative_to(output).as_posix(), **receipt(still)}
    result = {
        "id": aid, "manifest": manifest.as_posix(), "manifestSha256": receipt(manifest)["sha256"],
        "layerManifestSha256": layer["sha256"], "sourceCommit": batch["sourceCommit"],
        "sourceStatus": action["status"], "waiver": aid in WAIVERS,
        "recipe": recipe.relative_to(TOOLS.parent).as_posix(),
        "definition": inside(root, action["definition"]["path"]).as_posix(),
        "coverFrame": peak, "frames": len(frames), "fps": action["fps"], "objects": objects,
    }
    with (media / "source-receipt.json").open("x", encoding="utf-8") as file:
        json.dump(result, file, ensure_ascii=False, indent=2)
        file.write("\n")
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--inventory-only", action="store_true")
    args = parser.parse_args()
    sources = collect_sources(args.source.resolve())
    if args.inventory_only:
        for aid, (manifest, batch, action, recipe) in sources.items():
            frames, peak, _ = capture(manifest, action)
            print(aid, len(frames), peak, action["status"], batch["sourceCommit"], recipe.name, flush=True)
        return
    args.out.mkdir(parents=True, exist_ok=False)
    for number, (aid, source) in enumerate(sources.items(), start=1):
        result = export(args.out, aid, *source)
        print(f"{number:2d}/28 {aid}: {sum(obj['bytes'] for obj in result['objects'].values())} bytes", flush=True)


if __name__ == "__main__":
    main()
