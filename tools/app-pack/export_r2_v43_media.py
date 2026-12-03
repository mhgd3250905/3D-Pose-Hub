#!/usr/bin/env python3
"""Stage r2-v43 media from the two approved r3 rendered deliveries."""

import argparse
from dataclasses import dataclass
from hashlib import file_digest, sha256
from io import BytesIO
import json
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import sys

from PIL import Image, ImageChops, ImageStat

TOOLS = Path(__file__).resolve().parents[1]
REPO = TOOLS.parent
sys.path.insert(0, str(TOOLS / "action-completion-v3"))
from postprocess import probe_video, WINDOWS_HIDDEN

PACK = "r2-v43"
MODEL_PATH = "tools/v5/runtime/model/coach-v3r3-wristfix.glb"
MODEL_SHA256 = "06fb4e73e82a7f47ccc9b42cb16a736feb110f2ff64aa4126f89aedf06372899"
APPROVED_PACKAGES = {
    "full-body-gaps-r3-c0164245": {
        "commit": "c016424565978c04a887270401a31f94e921ede8",
        "manifestSha256": "0986d64a0a94cfaf101206e2255b32e8b952705fc274cc263ebc80d4fb1aebc7",
        "family": "full-body-gaps-r3",
        "ids": {
            "h-seated-band-ankle-eversion", "h-stair-single-leg-full-range-calf-raise",
            "h-seated-band-hip-external-rotation", "h-doorway-bar-foot-assisted-full-pull-up",
            "h-doorway-bar-full-chin-up", "h-supported-dumbbell-wrist-ulnar-deviation",
            "h-wall-forearm-slide-lift-off", "h-prone-hand-behind-back-lift-off",
            "n-seated-straddle-active-fold", "t-standing-neck-isometric",
        },
    },
    "full-body-gaps-r3-anti-c9866416": {
        "commit": "c98664163dd0236106871de5816e940627f177c2",
        "manifestSha256": "015dc03c3f4568bccbe19dfea3761b852853bc7c7cf7fa68eff34c1a222fb807",
        "family": "full-body-gaps-r3-anti",
        "ids": {"h-quadruped-palm-lift", "h-wall-half-kneeling-thoracic-sweep"},
    },
}
WAIVER_PIXELS = {
    "h-doorway-bar-foot-assisted-full-pull-up": 46,
    "h-doorway-bar-full-chin-up": 19,
    "n-seated-straddle-active-fold": 136,
    "h-quadruped-palm-lift": 693,
}


@dataclass
class ApprovedSource:
    root: Path
    action: dict
    layer: Path
    frames: list
    recipe: str
    definition: str
    model: str
    package_sha: str
    final_sums_sha: str


def require(condition, message):
    if not condition:
        raise ValueError(message)


def load(path):
    return json.loads(path.read_bytes())


def digest(path):
    with path.open("rb") as handle:
        return file_digest(handle, "sha256").hexdigest()


def receipt(path):
    return {"bytes": path.stat().st_size, "sha256": digest(path)}


def sha_bytes(raw):
    return sha256(raw).hexdigest()


def normalized(raw):
    return raw.replace(b"\r\n", b"\n")


def exact_path(root, relative):
    path = PurePosixPath(relative)
    require(not path.is_absolute() and "\\" not in relative and ".." not in path.parts,
            f"Unexpected artifact path in {root.name}: {relative}")
    result = root.joinpath(*path.parts).resolve()
    require(result.is_relative_to(root.resolve()), f"Artifact escapes {root.name}: {relative}")
    return result


def read_sums(root, filename):
    records = {}
    for line in (root / filename).read_text(encoding="utf-8-sig").splitlines():
        match = re.fullmatch(r"([0-9a-f]{64}) [ *](.+)", line)
        require(match, f"Malformed {filename} in {root.name}")
        expected, relative = match.groups()
        require(relative not in records, f"Duplicate {filename}: {relative}")
        require(digest(exact_path(root, relative)) == expected,
                f"{filename} digest mismatch: {root.name}/{relative}")
        records[relative] = expected
    return records


def git_blob(commit, relative):
    call = subprocess.run(["git", "show", f"{commit}:{relative}"], cwd=REPO,
                          capture_output=True, check=True, creationflags=WINDOWS_HIDDEN)
    return call.stdout


def verify_package(root, approved):
    final = read_sums(root, "SHA256SUMS")
    require(final.get("manifest.json") == approved["manifestSha256"], f"Wrong approved manifest: {root.name}")
    partial = root / "SHA256SUMS.partial"
    if partial.exists():
        previous = read_sums(root, partial.name)
        require(previous == {p: h for p, h in final.items() if p != "manifest.json"},
                f"Historical partial inventory differs: {root.name}")
    batch = load(root / "manifest.json")
    actions = batch["actions"]
    require(batch["sourceCommit"] == approved["commit"], f"Wrong source commit: {root.name}")
    require({a["id"] for a in actions} == approved["ids"] and len(actions) == len(approved["ids"]),
            f"Wrong approved action set: {root.name}")
    paths = {"manifest.json"}
    for action in actions:
        require(set(action["files"]) == {"video", "cover"}, f"Wrong input media set: {action['id']}")
        for entry in action["files"].values():
            relative = entry["path"]
            require(relative not in paths and final.get(relative) == entry["sha256"],
                    f"Wrong source object digest: {relative}")
            require(exact_path(root, relative).stat().st_size == entry["bytes"], f"Source byte count changed: {relative}")
            paths.add(relative)
    require(paths == final.keys(), f"Unexpected final SHA inventory: {root.name}")
    check = {
        "package": root.name,
        "sourceCommit": approved["commit"],
        "manifestSha256": final["manifest.json"],
        "sha256sumsSha256": digest(root / "SHA256SUMS"),
        "sha256sumsRecordsVerified": len(final),
        "sha256sumsPartial": {"recordsVerified": len(previous), "role": "historical subset, excludes the manifest"}
        if partial.exists() else None,
    }
    return actions, check


def verify_source(root, approved, action, package):
    aid = action["id"]
    require(action["sourceCommit"] == approved["commit"], f"Per-action commit differs: {aid}")
    require(action["modelSha256"] == MODEL_SHA256, f"Per-action model differs: {aid}")
    require(not action["warnings"] and action["geometry"]["reviewedContactExceedsThreshold"] is False,
            f"Source warnings or contact failure: {aid}")
    end = action["masterEndpoint"]
    require(end["pixelsDeltaAbove4"] == WAIVER_PIXELS.get(aid, 0),
            f"Approved master seam record differs: {aid}")
    if aid not in WAIVER_PIXELS:
        require(end["maxPremultipliedDelta"] == 0 and end["maxBoneDeltaDegrees"] == 0,
                f"Unexpected master endpoint delta: {aid}")
    source_dir = root / "masters" / aid
    layer_path = source_dir / "layer-manifest.json"
    layer = load(layer_path)
    require(layer["actionId"] == aid and layer["complete"] and layer["alphaMode"] == "straight"
            and layer["size"] == 1080 and layer["fps"] == 30 and not layer["pageErrors"],
            f"Incomplete pinned layer or unexpected render settings: {aid}")
    require(layer["rendererSha256"].get(MODEL_PATH) == MODEL_SHA256,
            f"Layer model fingerprint differs: {aid}")
    expected_recipe = f"catalog/production/{approved['family']}/recipes/{aid}.json"
    require(layer["recipe"] == {"path": expected_recipe, "sha256": action["recipeSha256"]},
            f"Layer recipe binding differs: {aid}")
    recipe_snapshot = source_dir / "recipe.snapshot.json"
    require(digest(recipe_snapshot) == action["recipeSha256"], f"Rendered recipe snapshot differs: {aid}")
    candidate = load(recipe_snapshot)
    from_commit = git_blob(approved["commit"], expected_recipe)
    require(json.loads(from_commit) == candidate, f"Recipe commit differs from rendered snapshot: {aid}")
    require(load(REPO / expected_recipe) == candidate, f"Integrated recipe differs from rendered snapshot: {aid}")
    require(candidate["specSha256Lf"] == action["specSha256Lf"], f"Manifest spec digest differs: {aid}")
    require(sha_bytes(normalized(git_blob(approved["commit"], candidate["spec"]))) == action["specSha256Lf"]
            and sha_bytes(normalized((REPO / candidate["spec"]).read_bytes())) == action["specSha256Lf"],
            f"Pinned and integrated spec bytes differ: {aid}")
    require(0 <= action["coverFrame"] < layer["loopFrames"], f"Cover frame outside playback: {aid}")
    require(layer["loopFrames"] == action["playback"]["frames"]
            and layer["qaEndpointFrame"] == layer["loopFrames"], f"Incorrect playback boundary: {aid}")
    frames = layer["frames"]
    require([row["frame"] for row in frames] == list(range(layer["loopFrames"] + 1))
            and sum(bool(row["endpoint"]) for row in frames) == 1 and frames[-1]["endpoint"],
            f"Frame manifest indexing or closed endpoint differs: {aid}")
    for row in frames:
        item = row["files"]["v5-toon/body"]
        loc = exact_path(root, item["path"])
        require(loc.is_relative_to(source_dir.resolve()), f"Frame from another action: {aid}/{row['frame']}")
        require(receipt(loc) == {"bytes": item["bytes"], "sha256": item["sha256"]},
                f"Pinned master frame bytes differ: {aid}/{row['frame']}")
    definition = f"catalog/production/v3-text/{aid}.json"
    require((REPO / definition).is_file(), f"Missing integrated coaching definition: {aid}")
    return ApprovedSource(root, action, layer_path, frames, expected_recipe, definition,
                          MODEL_SHA256, package["manifestSha256"], package["sha256sumsSha256"])


def open_master(source, frame):
    file = source.frames[frame]["files"]["v5-toon/body"]
    image = Image.open(exact_path(source.root, file["path"]))
    require(image.mode == "RGBA" and image.size == (1080, 1080), f"Invalid RGBA master frame: {file['path']}")
    return image


def check_alpha(path, size):
    with Image.open(path) as image:
        require(image.size == (size, size) and image.mode == "RGBA", f"Invalid App RGBA image: {path}")
        low, high = image.getchannel("A").getextrema()
        require(low == 0 and high >= 245, f"Missing transparency or opaque foreground: {path}")
        image.load()


def read_playback(video, source):
    action = source.action
    play = action["playback"]
    dimensions = probe_video(video, {
        "fps": 30, "frameCount": play["frames"], "durationSeconds": play["frames"] / 30,
    })
    require(dimensions == play, f"App playback metadata differs: {action['id']}")
    picks = sorted({0, action["coverFrame"], play["frames"] - 1})
    select = "+".join(f"eq(n\\,{frame})" for frame in picks)
    process = subprocess.run([
        "ffmpeg", "-v", "error", "-nostdin", "-threads", "2", "-i", str(video),
        "-an", "-filter_threads", "1", "-vf", f"select={select},scale=in_color_matrix=bt709:in_range=tv:out_range=full",
        "-vsync", "0", "-pix_fmt", "rgb24", "-f", "rawvideo", "-",
    ], capture_output=True, check=True, creationflags=WINDOWS_HIDDEN)
    stride = 720 * 1440 * 3
    require(len(process.stdout) == stride * len(picks), f"Playback samples could not be fully decoded: {action['id']}")
    result = []
    for index, frame in enumerate(picks):
        start = index * stride
        with Image.frombytes("RGB", (720, 1440), process.stdout[start:start + stride]) as packed:
            with packed.crop((0, 720, 720, 1440)) as alpha_panel:
                expected = (
                    open_master(source, frame)
                )
                with expected, expected.getchannel("A").resize((720, 720), Image.Resampling.LANCZOS) as reference:
                    red, green, blue = alpha_panel.split()
                    lo, hi = red.getextrema()
                    require(lo <= 5 and hi >= 245 and red.point(lambda x: 255 if x > 32 else 0).getbbox(),
                            f"Decoded alpha does not contain background and foreground: {action['id']}/{frame}")
                    alpha_difference = ImageStat.Stat(ImageChops.difference(red, reference)).mean[0]
                    chroma_difference = max(ImageStat.Stat(ImageChops.difference(red, plane)).mean[0]
                                            for plane in (green, blue))
                    require(alpha_difference <= 5 and chroma_difference <= 1,
                            f"Decoded lower plane does not match the pinned alpha: {action['id']}/{frame}")
                    result.append({
                        "frame": frame, "alphaExtrema": [lo, hi],
                        "alphaMeanAbsErrorFromMaster": round(alpha_difference, 4),
                        "alphaMeanChannelDifference": round(chroma_difference, 4),
                    })
    return dimensions, result


def write_identical(path, data):
    if path.exists():
        require(path.read_bytes() == data, f"Refusing to replace staged bytes: {path}")
        return
    with path.open("xb") as handle:
        handle.write(data)


def write_json(path, value):
    write_identical(path, (json.dumps(value, ensure_ascii=False, indent=2) + "\n").encode())


def export_source(out, source):
    aid = source.action["id"]
    render = source.action
    source_video = exact_path(source.root, render["files"]["video"]["path"])
    source_cover = exact_path(source.root, render["files"]["cover"]["path"])
    playback, decode = read_playback(source_video, source)
    check_alpha(source_cover, 640)
    dest = out / "media" / aid / PACK
    dest.mkdir(parents=True, exist_ok=True)
    objects = {}
    for kind, source_file in (("video", source_video), ("cover", source_cover)):
        accepted = render["files"][kind]
        data = source_file.read_bytes()
        require({"bytes": len(data), "sha256": sha_bytes(data)} ==
                {"bytes": accepted["bytes"], "sha256": accepted["sha256"]},
                f"Approved media changed before copy: {aid}/{kind}")
        target = dest / source_file.name
        write_identical(target, data)
        objects[kind] = {"path": target.relative_to(out).as_posix(), **receipt(target)}
    thumbnail = dest / f"{aid}.thumbnail.alpha.webp"
    with open_master(source, render["coverFrame"]) as image, image.convert("RGBa") as associated:
        with associated.resize((192, 192), Image.Resampling.LANCZOS).convert("RGBA") as resized:
            out_bytes = BytesIO()
            resized.save(out_bytes, format="WEBP", quality=80, method=6)
            write_identical(thumbnail, out_bytes.getvalue())
    check_alpha(thumbnail, 192)
    objects["thumbnail"] = {"path": thumbnail.relative_to(out).as_posix(), **receipt(thumbnail)}
    waiver = aid in WAIVER_PIXELS
    definition = REPO / source.definition
    record = {
        "id": aid,
        "manifest": (source.root / "manifest.json").as_posix(),
        "manifestSha256": source.package_sha,
        "sha256sumsSha256": source.final_sums_sha,
        "layerManifestSha256": digest(source.layer),
        "sourceCommit": render["sourceCommit"],
        "sourceStatus": "qa-issue" if waiver else "pass",
        "waiver": waiver,
        "seam": {"waiver": waiver, "approval": "as-rendered loop seam" if waiver else None, **render["masterEndpoint"]},
        "recipe": source.recipe, "recipeSha256": render["recipeSha256"],
        "specSha256Lf": render["specSha256Lf"], "modelSha256": source.model,
        "definition": definition.as_posix(), "definitionSha256": sha_bytes(normalized(definition.read_bytes())),
        "coverFrame": render["coverFrame"], "frames": playback["frames"], "fps": 30,
        "playbackVerification": playback, "decodedSamples": decode,
        "objects": objects,
    }
    write_json(dest / "source-receipt.json", record)
    return record


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--inventory-only", action="store_true")
    args = parser.parse_args()
    locations = {}
    for name, approved in APPROVED_PACKAGES.items():
        root = (args.source / name).resolve()
        actions, verified = verify_package(root, approved)
        locations[name] = (root, approved, actions, verified)
        print(f"{name}: SHA256SUMS {verified['sha256sumsRecordsVerified']} records verified", flush=True)
    records = []
    for root, approved, actions, verified in locations.values():
        for action in actions:
            checked = verify_source(root, approved, action, verified)
            print(f"{action['id']}: {len(checked.frames)} pinned PNG hashes verified", flush=True)
            if not args.inventory_only:
                records.append(export_source(args.out.resolve(), checked))
    if not args.inventory_only:
        require(len(records) == 12 and sum(len(row["objects"]) for row in records) == 36, "Wrong output object count")
        require(sum(row["waiver"] for row in records) == 4, "Wrong output waiver count")
        write_json(args.out.resolve() / "media-export-summary.json", {
            "pack": PACK, "sources": [record[-1] for record in locations.values()],
            "approvedObjectBytesPreserved": True, "exports": records,
        })
        print("12 ready actions, 36 App media objects, 4 recorded seam waivers", flush=True)


if __name__ == "__main__":
    main()
