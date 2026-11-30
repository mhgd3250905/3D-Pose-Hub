"""Derive all-r6-r1 pose sources from the frozen r2-v39 objects and V5 masters."""

import argparse
from collections import Counter
from hashlib import sha256
import json
import math
from pathlib import Path
import re
import runpy
import subprocess


CATALOG_SHA = "9623cbfb7a639c65654f340b1011c88ae73670c234859f4247ac5cf6a77715be"
CATALOG_BYTES = 6320519
AF_COMMIT = "98a97b50a9d7adef74fabad79be85beff3f44766"
AF_ID = "breaking-airflare"
AF_FILES = {"full": "breaking-airflare-r9g-r5.source.json", "loop": "breaking-airflare-r9g-loop-r1-r5.source.json"}
SPINE_BONES = ("pelvis", "spineLower", "spineUpper", "torso")
FACE_HAND_DIAGNOSTICS = ("v5r2Head", "v5r2Hands", "headFlexDeg")


def digest(data):
    return sha256(data).hexdigest()


def receipt(name, data):
    return {"path": name, "bytes": len(data), "sha256": digest(data)}


def encode(data, *, pretty=False):
    formatting = {"indent": 2} if pretty else {"separators": (",", ":")}
    return (json.dumps(data, ensure_ascii=False, allow_nan=False, **formatting) + "\n").encode("utf-8")


def write_verified(path, data):
    if path.exists():
        require(path.read_bytes() == data, f"Existing file differs: {path}")
    else:
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("xb") as stream:
            stream.write(data)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def load_af(action, repo, out):
    full = action["motionTrack"]
    rows = {}
    for kind, file in AF_FILES.items():
        catalog = full if kind == "full" else full["loop"]
        repo_file = f"tools/body-deform-r1/af-dev-r6-r2/assets/{file}"
        data = subprocess.check_output(["git", "show", f"{AF_COMMIT}:{repo_file}"], cwd=repo)
        track = json.loads(data)
        size = 661 if kind == "full" else 248
        require(len(data) == catalog["bytes"] and digest(data) == catalog["sha256"], f"AF {kind} r2-v39 raw SHA mismatch")
        require(track["id"] == AF_ID and track["count"] == len(track["frames"]) == size and track["fps"] == 120,
                f"AF {kind} r2-v39 frame contract mismatch")
        require(all(len(frame["lock"]) == 2 and all(type(v) is bool for v in frame["lock"])
                    for frame in track["frames"]), f"AF {kind} lock flags missing")
        if kind == "loop":
            require(track["loop"]["srcSha256"] == full["sha256"] and track["loop"]["srcRange"] == [246, 493],
                    "AF loop's source changed")
        leaf = f"tracks/{AF_ID}{'.loop' if kind == 'loop' else ''}.source.json"
        write_verified(out / leaf, data)
        rows[kind] = {"track": receipt(leaf, data), "kind": "r2-v39-external", "frames": size, "fps": 120,
                      "lockFlags": True, "revision": catalog["revision"], "catalogPath": catalog["path"],
                      "downloadUrl": catalog["downloadUrl"], "gitSource": {"commit": AF_COMMIT, "path": repo_file}}
    return {"id": AF_ID, **rows}


def archive_inputs(action, motion, runs):
    action_id = action["id"]
    frames, archived = motion["archive"](action, runs)
    folder = (runs / archived["path"]).parent
    recipe_path, layer_path, bundle_path = (folder / name for name in
        ("recipe.snapshot.json", "layer-manifest.json", "source-manifest.json"))
    recipe_bytes, layer_bytes, bundle_bytes = (p.read_bytes() for p in (recipe_path, layer_path, bundle_path))
    recipe, layer, bundle = (json.loads(data) for data in (recipe_bytes, layer_bytes, bundle_bytes))
    require(recipe["id"] == layer["actionId"] == action_id and layer["complete"] is True and layer["fps"] == archived["fps"] and
            layer["loopFrames"] == archived["playbackFrames"], f"{action_id}: production layer differs from pose archive")
    require(layer["sourceSha256"] == bundle["sha256"], f"{action_id}: source bundle identity mismatch")
    timing = layer["frames"]
    require(len(timing) == len(frames) + 1 and timing[-1]["endpoint"] and all(
        t["frame"] == i and not t["endpoint"] and abs(t["time"] - i / archived["fps"]) < 1e-10
        for i, t in enumerate(timing[:-1])), f"{action_id}: archived sequence timing not canonical")
    references = {"poseArchive": {"path": archived["path"], "sha256": archived["sha256"],
                                  "bytes": (runs / archived["path"]).stat().st_size},
                  "recipe": receipt(recipe_path.relative_to(runs).as_posix(), recipe_bytes),
                  "layerManifest": receipt(layer_path.relative_to(runs).as_posix(), layer_bytes),
                  "sourceBundle": {**receipt(bundle_path.relative_to(runs).as_posix(), bundle_bytes),
                                   "bundleSha256": bundle["sha256"]}}
    setup = layer["v5"].get("setup") or {}
    baseline = {"entry": layer["v5"]["entry"], "look": layer["v5"].get("look"),
                "modelPath": layer["v5"].get("model"), "model": layer["productionModel"],
                "rendererSha256": layer["rendererSha256"], "sourceFingerprint": layer.get("sourceSha256"),
                "camera": {k: recipe[k] for k in ("camera", "cameraScale") if k in recipe},
                "output": {"size": layer["size"], "aspect": recipe.get("output", {}).get("aspect"),
                           "profile": layer["profile"], "skins": layer["skins"], "coverFrame": action["rhythm"].get("coverFrame"),
                           "durationSeconds": layer["durationSeconds"]},
                "hands": recipe.get("hands"), "handSelection": layer.get("handSelection"),
                "crotchFix": layer["v5"].get("crotchFix"), "actualSetup": {
                    k: v for k, v in setup.items() if any(key in k.lower() for key in (
                        "grip", "hand", "crotch", "outfit", "mattop", "shadowplaney", "hair", "outline"))}}
    rows = [{"frame": i, "time": timing[i]["time"], "rotations": [frame["q"][b] for b in SPINE_BONES],
             "archiveERot": frame["spine"]["eRot"]} for i, frame in enumerate(frames)
            if frame.get("spine", {}).get("stretch", 0) > 0]
    return frames, archived, references, baseline, rows


def vector_ok(v, n):
    return len(v) == n and all(math.isfinite(x) for x in v)


def expanded_head(q, change, rotation):
    """The production V5r2 extension applies its extra neck/head pose after capture."""
    flex, lateral, roll = (math.radians(v) for v in change)
    result = dict(q)
    for name, fraction in (("neck", 0.45), ("head", 0.55)):
        transform = (rotation.from_rotvec([0, roll * fraction, 0]) *
                     rotation.from_rotvec([0, 0, lateral * fraction]) *
                     rotation.from_rotvec([flex * fraction, 0, 0]))
        result[name] = (rotation.from_quat(q[name]) * transform).as_quat().tolist()
    return result


def write_track(action, item, reconstruction, motion, out):
    aid = action["id"]
    frames, archived, references, baseline, requests = item
    restores = reconstruction.get("offsets", {})
    require(len(restores) == len(requests), f"{aid}: incomplete spine restoration")
    order = tuple(motion["PARENT"])
    normalized = []
    diagnostics = Counter()
    controls = []
    scapula_frames = 0
    for i, frame in enumerate(frames):
        require(vector_ok(frame["p"], 3) and set(frame["q"]) == set(order) and
                all(vector_ok(value, 4) and abs(sum(x * x for x in value) - 1) < 2e-5
                    for value in frame["q"].values()), f"{aid}: invalid pose at f{i}")
        value = {"p": frame["p"], "q": {name: frame["q"][name] for name in order}}
        if "v5r2Head" in frame:
            require(vector_ok(frame["v5r2Head"], 3), f"{aid}: invalid V5r2 head at f{i}")
            value["q"] = expanded_head(value["q"], frame["v5r2Head"], motion["Rotation"])
        if "lock" in frame:
            value["lock"] = frame["lock"]
        offsets = {**frame.get("scapulaShift", {}), **restores.get(str(i), {})}
        if offsets:
            require(all(name in order and vector_ok(v, 3) for name, v in offsets.items()), f"{aid}: invalid offsets f{i}")
            value["offsets"] = offsets
        if "scapulaShift" in frame:
            scapula_frames += 1
        for key in FACE_HAND_DIAGNOSTICS:
            if key in frame:
                diagnostics[key] += 1
        overlay = {k: frame[k] for k in FACE_HAND_DIAGNOSTICS if k in frame}
        if overlay:
            require(all(side in ("left", "right") and vector_ok(values, 19)
                        for side, values in overlay.get("v5r2Hands", {}).items()), f"{aid}: invalid V5r2 hand controls f{i}")
            controls.append({"frame": i, **overlay})
        normalized.append(value)

    source = action["source"]
    doc = {"format": "posehub.v5-archive-track/1", "id": aid, "fps": archived["fps"], "count": len(normalized),
           "source": {"mediaSet": source["mediaSet"], "renderCommit": source["renderCommit"],
                      "spec": source["spec"], "archiveSha256": references["poseArchive"]["sha256"],
                      "frameMap": {"mode": "identity", "sourceRangeInclusive": [0, len(normalized) - 1],
                                   "qaEndpointExcluded": len(normalized)}},
           "frames": normalized}
    data = encode(doc)
    leaf = f"tracks/{aid}.source.json"
    write_verified(out / leaf, data)
    overlay = None
    if controls:
        overlay_path = f"controls/{aid}.v5-controls.json"
        overlay_bytes = encode({"format": "posehub.v5-archive-controls/1", "id": aid, "fps": archived["fps"],
            "count": len(normalized), "archivedPoseSha256": references["poseArchive"]["sha256"],
            "headRotationAppliedInTrack": True, "frames": controls})
        write_verified(out / overlay_path, overlay_bytes)
        overlay = receipt(overlay_path, overlay_bytes)
    return {"id": aid, "full": {"track": receipt(leaf, data), "kind": "r2-v39-v5-master", "frames": len(normalized),
            "fps": archived["fps"], "lockFlags": all("lock" in frame for frame in normalized), "revision": source["mediaSet"],
            "spec": source["spec"], "renderCommit": source["renderCommit"], "archive": references, "baseline": baseline,
            "offsets": {"scapulaFrames": scapula_frames, "spine": reconstruction.get("evidence", {"frames": 0})},
            "sceneControls": overlay, "sceneControlFrameCounts": dict(diagnostics)}}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", required=True, type=lambda value: Path(value).resolve())
    parser.add_argument("--catalog", required=True, type=Path)
    parser.add_argument("--runs", required=True, type=lambda value: Path(value).resolve())
    parser.add_argument("--out", required=True, type=Path)
    args = parser.parse_args()
    data = args.catalog.read_bytes()
    require(len(data) == CATALOG_BYTES and digest(data) == CATALOG_SHA, "Expected the released r2-v39 catalog")
    catalog = json.loads(data)
    actions = catalog["actions"]
    require(catalog["pack"] == "r2-v39" and len(actions) == len({a["id"] for a in actions}) == 300 and
            all(re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]*", a["id"]) for a in actions) and
            [a["id"] for a in actions if a.get("motionTrack")] == [AF_ID], "Unexpected r2-v39 action and track inventory")
    tooling = args.repo / "tools/body-deform-r1"
    motion = runpy.run_path(str(tooling / "motion.py"))
    inventory = json.loads((tooling / "motion-inventory.json").read_bytes())["sources"]
    rest = motion["pivots"](tooling / "model/coach-v3r3.glb")
    archives, requests, failures = {}, [], {}
    sources = {}
    for action in actions:
        aid = action["id"]
        try:
            if aid == AF_ID:
                sources[aid] = load_af(action, args.repo, args.out)
                continue
            item = archive_inputs(action, motion, args.runs)
            require(item[1]["sha256"] == inventory[aid]["sha256"], f"{aid}: production archive changed after frozen inventory")
            archives[aid] = item
            if item[-1]:
                requests.append({"actionId": aid, "spec": action["source"]["spec"], "renderCommit": action["source"]["renderCommit"],
                                 "rows": item[-1]})
        except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError) as error:
            failures[aid] = str(error)
    resolver = Path(__file__).with_name("restore-catalog-spine.mjs")
    print(f"V5 archives pinned: {len(archives)}, archived stretch frames: {sum(len(req['rows']) for req in requests)}", flush=True)
    reconstruction = json.loads(subprocess.check_output(["node", str(resolver)], input=encode({
        "repo": str(args.repo), "rest": {k: v.tolist() for k, v in rest.items()}, "requests": requests,
    }), cwd=args.repo))
    for action in actions:
        aid = action["id"]
        if aid not in archives:
            continue
        try:
            derived = reconstruction.get(aid, {})
            require("error" not in derived, derived.get("error"))
            sources[aid] = write_track(action, archives[aid], derived, motion, args.out)
        except (OSError, KeyError, TypeError, ValueError) as error:
            failures[aid] = str(error)
    report = {"format": "posehub.all-r6-source-index/1", "catalog": {
        **receipt("pack/r2-v39/catalog.json", data), "pack": "r2-v39",
        "url": "https://media.uuugk.win/pack/r2-v39/catalog.json", "actionCount": len(actions), "externalMotionCount": 1},
        "sources": [sources[a["id"]] for a in actions if a["id"] in sources], "failures": failures,
        "summary": {"actions": len(sources), "tracks": sum(1 + ("loop" in s) for s in sources.values()),
                    "frames": sum(s["full"]["frames"] + s.get("loop", {}).get("frames", 0) for s in sources.values()),
                    "restoredSpineActions": sum(bool(s["full"].get("offsets", {}).get("spine", {}).get("frames")) for s in sources.values()),
                    "restoredSpineFrames": sum(s["full"].get("offsets", {}).get("spine", {}).get("frames", 0) for s in sources.values()),
                    "scapulaFrames": sum(s["full"].get("offsets", {}).get("scapulaFrames", 0) for s in sources.values()),
                    "perFrameSceneControlActions": sum(bool(s["full"].get("sceneControls")) for s in sources.values())}}
    name = "sources.json" if not failures else "sources.partial.json"
    write_verified(args.out / name, encode(report, pretty=True))
    print(json.dumps({**report["summary"], "failedActions": len(failures), "failures": failures}, ensure_ascii=False))
    return bool(failures)


if __name__ == "__main__":
    raise SystemExit(main())
