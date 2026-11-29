"""Blind kinematic holdout from frozen r2-v34 catalog, poses and old exposure IDs."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys

import numpy as np

HERE = Path(__file__).resolve().parent
BASE = HERE.parent
sys.path.insert(0, str(BASE))
import motion

HIP = ("straddle", "split", "hip-abduct", "butterfly", "frog", "9090", "hip-ir", "hip-er", "sumo")
FIT = ("squat", "press", "row", "pushup", "curl", "plank", "lunge", "rdl", "pull", "calf", "chair-dip")
SIDE = ("left", "right")


def bilateral(names):
    return [s + "." + n for n in names for s in SIDE]


HIPS = bilateral(["hipAbduction", "hipFlex", "hipInternalTwist"])
LIFTS = bilateral(["kneeFlex", "shoulderElevation", "elbowFlex", "wristExtension", "hipFlex", "shoulderExtension"])
GENERAL = bilateral(["wristExtension", "forearmTwist", "shoulderExtension", "shoulderElevation", "hipFlex",
                     "hipAbduction", "hipInternalTwist", "kneeFlex", "elbowFlex"]) + ["spine.axialTwist"]
AF_METRICS = bilateral(["hipAbduction", "wristExtension", "shoulderElevation", "forearmTwist",
                        "hipFlex", "hipInternalTwist", "elbowFlex", "kneeFlex"])
FLARE_METRICS = bilateral(["hipAbduction", "wristExtension", "shoulderElevation", "forearmTwist"])


def read(p):
    return json.loads(p.read_bytes())


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def rotation_signature(frame):
    """Ignore global placement and rotation, joint quaternion signs, and sub-quantization noise."""
    q = np.asarray([frame["q"][b] for b in motion.PARENT if b != "pelvis"])
    q = q / np.linalg.norm(q, axis=1)[:, None]
    pivot = q[np.arange(len(q)), abs(q).argmax(axis=1)]
    return np.rint(q * np.sign(pivot[:, None]) * 100000).astype("<i4").tobytes()


def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n",
                    encoding="utf-8", newline="\n")


def select(args):
    catalog_path = args.catalog
    catalog = read(catalog_path)
    if sha(catalog_path) != motion.CATALOG_HASH or len(catalog["actions"]) != 300:
        raise ValueError("Requires the frozen r2-v34 catalog of 300 actions")
    actions = {a["id"]: a for a in catalog["actions"]}
    inventory_path = BASE / "motion-inventory.json"
    inventory = read(inventory_path)
    sources, peaks = inventory["sources"], inventory["perActionPeaks"]
    history_path = HERE / "holdout-exclusions.json"
    history = read(history_path)
    if (sha(inventory_path) != "ca00406685ad4b28cc5603aa4b3d03eda276bf353f6225cf64927f676a8355bb" or
            sha(history_path) != "67613524150ba272cd50a461af6862e3fd109f36ad83151408fd2a003393eccc"):
        raise ValueError("The frozen pose inventory or historical exclusions have changed")
    old = read(BASE / "motion-samples.json")
    assert sha(BASE / "motion-samples.json") == history["reviewSha256"]
    assert set(actions) == sources.keys() == peaks.keys()
    for aid, source in sources.items():
        if sha(args.runs / source["path"]) != source["sha256"]:
            raise ValueError("Catalog pose archive changed: " + aid)
    forbidden_actions = {s["actionId"] for s in history["previousReview"]} | set(history["calibrationFrames"])
    seen = {rotation_signature(s) for s in old["samples"]}
    rest = motion.pivots(BASE / "model/coach-v3r3.glb")
    selected, selected_actions = [], set()
    raw_spines, track_ids = {}, {}
    verify_sources = {}
    def add(action, idx, frame, layer, metric, degrees, **details):
        pose = motion.normalize_pose(frame)
        if not np.isfinite(pose["p"]).all() or len(pose["p"]) != 3:
            raise ValueError(f"Corrupt root in {action} f{idx}")
        norms = np.linalg.norm(list(pose["q"].values()), axis=1)
        # The Flare source stores components rounded to four decimals.
        # Its unit-length error bound is sqrt(4) * 0.00005.
        if not np.isfinite(norms).all() or np.max(abs(norms - 1)) > 0.000100001:
            raise ValueError(f"Corrupt rotation in {action} f{idx}")
        if any(np.shape(v) != (3,) or not np.isfinite(v).all() for v in pose["offsets"].values()):
            raise ValueError(f"Corrupt translation in {action} f{idx}")
        selected.append(dict(actionId=action, frame=idx, **pose, reasons=[layer + ": " + metric],
                             selection=dict(layer=layer, metric=metric, degrees=round(float(degrees), 5), **details)))
        raw_spines[(action, idx)] = frame.get("spine", {})
        selected_actions.add(action)
        seen.add(rotation_signature(frame))

    track = sources[motion.AF]["originalTrack"]
    af_bytes = args.af_track.read_bytes() if args.af_track else subprocess.check_output(
        ["git", "-C", str(motion.ROOT), "show", track["commit"] + ":" + track["path"]])
    flare_bytes = (motion.ROOT / old["supplementaryFlare"]["path"]).read_bytes()
    external = {}
    for aid, data in ((motion.AF, af_bytes), (motion.FLARE, flare_bytes)):
        frames, info = motion.external_track(data)
        expected = track if aid == motion.AF else old["supplementaryFlare"]
        if info["sha256"] != expected["sha256"]:
            raise ValueError("Changed original track: " + aid)
        external[aid] = frames
        verify_sources[aid] = info["sha256"]

    # Reject all possible input frames on the r1 sampling grid, even those
    # rejected by calibration's review-neighbourhood filter or deduplication.
    for aid, step in ((motion.AF, 5), (motion.FLARE, 7), ("h-squat", 25), ("h-db-press", 27)):
        if aid in external:
            original = external[aid]
        else:
            original = read(args.runs / sources[aid]["path"])["frames"]
        grid = set(range(1, len(original) - 1, step))
        assert set(history["calibrationFrames"][aid]) <= grid
        for i in grid:
            seen.add(rotation_signature(original[i]))
        if aid in external:
            blocked = grid | set(history["diagnosticFrames"][aid])
            radius = 6 if aid == motion.AF else 3
            for s in history["previousReview"]:
                if s["actionId"] == aid:
                    blocked.update(range(max(0, s["frame"]-radius), min(len(original), s["frame"]+radius+1)))
            blocked.update((0, len(original)-1))
            track_ids[aid] = sorted(blocked)
            seen.update(rotation_signature(original[i]) for i in blocked)

    # 72 unique ordinary actions. Look up every action's global time maximum
    # on the immutable joint-only inventory, then verify it on the selected raw track.
    for layer, slots, pool in (("hip-opening", HIPS*2, HIP), ("strength", LIFTS, FIT),
                               ("catalog-joint", (GENERAL*3)[:48], ())):
        for metric in slots:
            eligible = [a for a in actions if a not in selected_actions and a not in forbidden_actions
                        and metric in peaks[a] and (not pool or any(k in a for k in pool))]
            for aid in sorted(eligible, key=lambda a: (-peaks[a][metric][1], a)):
                idx, angle = peaks[aid][metric]
                frames, src = motion.archive(actions[aid], args.runs)
                if sources[aid]["sha256"] != src["sha256"]:
                    raise ValueError("Archive changed: " + aid)
                f = frames[idx]
                if rotation_signature(f) in seen:
                    continue
                series = motion.scores(frames, rest, aid)[0][metric]
                if np.nanargmax(series) != idx or abs(series[idx] - angle) > 0.000051:
                    raise ValueError(f"Frozen inventory peak does not replay: {aid} {metric}")
                add(aid, idx, f, layer, metric, series[idx], withinActionPeak=True)
                verify_sources[aid] = src["sha256"]
                break
            else:
                raise ValueError("Exhausted eligible unique actions for " + metric)
    assert len(selected_actions) == len(selected) == 72

    for aid, metrics in ((motion.AF, AF_METRICS), (motion.FLARE, FLARE_METRICS)):
        frames = external[aid]
        scores = motion.scores(frames, rest, aid)[0]
        bins = np.array_split(np.arange(len(frames)), len(metrics))
        for k, (interval, metric) in enumerate(zip(bins, metrics, strict=True)):
            ids = [int(i) for i in interval if i not in track_ids[aid] and rotation_signature(frames[i]) not in seen]
            idx = min(ids, key=lambda i: (-float(scores[metric][i]), i))
            add(aid, idx, frames[idx], "shared-track-phase", metric, scores[metric][idx],
                bin=k, interval=[int(interval[0]), int(interval[-1])], eligible=len(ids),
                handLocks=frames[idx]["lock"])

    assert len(selected) == 96
    offsets = motion.restore_spine(selected, actions, sources, args.runs, rest)
    evidence = {(r["actionId"], r["frame"]): r for r in offsets}
    for sample in selected:
        key = sample["actionId"], sample["frame"]
        sp = raw_spines[key]
        if sample["unresolvedSpineStretchM"] != 0:
            raise ValueError(f"Unverified spine {key}")
        if sp.get("stretch", 0) > 0:
            restored = evidence[key]
            if abs(restored["appliedStretchM"] - sp["stretch"]) > 0.000006:
                raise ValueError(f"Spine stretch does not match archived scalar {key}")
        elif key in evidence or any(n in sample["offsets"] for n in ("spineUpper", "torso")):
            raise ValueError(f"Unexpected spine offset {key}")
    provenance = dict(catalogSha256=sha(catalog_path), inventorySha256=sha(inventory_path),
                      historySha256=sha(history_path), verifiedSourceSha256=verify_sources)
    out = args.out
    out.mkdir(parents=True, exist_ok=True)
    samples = dict(format="body-deform-holdout@1", units=old["units"], samples=selected, **provenance)
    write(out / "holdout-samples.json", samples)
    write(out / "holdout-verification.json", dict(samplesSha256=sha(out/"holdout-samples.json"),
          sampleCount=len(selected), screenedCatalogActions=len(actions), actionDisjointCount=72,
          sharedTrackCount=24, blockedRawFrames=track_ids, ordinaryActionDenylist=sorted(forbidden_actions),
          nonzeroSpine=offsets))
    print(len(selected), "samples;", len(offsets), "reconstructed spines;", sha(out/"holdout-samples.json"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--catalog", type=Path, required=True)
    parser.add_argument("--runs", type=Path, required=True)
    parser.add_argument("--af-track", type=Path)
    parser.add_argument("--out", type=Path, default=HERE)
    select(parser.parse_args())
