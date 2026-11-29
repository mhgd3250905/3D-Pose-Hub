"""Select reproducible deformation test frames from the r2-v34 production poses.

Requires NumPy and scipy.spatial.transform.Rotation. Coordinates are glTF Y-up,
+Z forward, model-left +X. Distances are metres, local quaternions are XYZW.
"""

import argparse
import hashlib
import json
import struct
import subprocess
from pathlib import Path

import numpy as np
from scipy.spatial.transform import Rotation


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CATALOG_HASH = "2d3a2b2aabb3bf8b7258f276a6d17c25888a40dba52178ed91c917a3cd38608a"
MODEL_HASH = "ce9b7f1fcde5a780a1ef48af93ab558ef71a135ff582009f51d905b548a54e52"
AF = "breaking-airflare"
FLARE = "flare-arm8legs"
PARENT = {"pelvis": None, "spineLower": "pelvis", "spineUpper": "spineLower",
          "torso": "spineUpper", "neck": "torso", "head": "neck"}
SIDES = {"left": 1, "right": -1}
for side in SIDES:
    for child, parent in (("Scapula", "torso"), ("UpperArm", "Scapula"),
                          ("Forearm", "UpperArm"), ("Hand", "Forearm"),
                          ("Thigh", "pelvis"), ("Shin", "Thigh"), ("Foot", "Shin")):
        PARENT[side + child] = parent if parent[0].islower() else side + parent

FITNESS = {"h-squat": "kneeFlex", "h-kneeling-pushup": "elbowFlex", "h-db-press": "shoulderElevation"}
STD_ROTATIONS = {
    "hip-flex": {"leftThigh": ([-1, 0, 0], 120), "leftShin": ([1, 0, 0], 110)},
    "straddle": {"leftThigh": ([0, 0, 1], 85), "rightThigh": ([0, 0, -1], 85)},
    "hip-internal-rotation": {"leftThigh": ([0, -1, 0], 45), "rightThigh": ([0, 1, 0], 45)},
    "overhead": {"leftUpperArm": ([0, 0, 1], 85), "rightUpperArm": ([0, 0, -1], 85)},
    "shoulder-extension": {"leftUpperArm": ([0, 1, -1], 95), "rightUpperArm": ([0, -1, 1], 95)},
    "elbow-flex": {"leftForearm": ([0, -1, 0], 140), "rightForearm": ([0, 1, 0], 140)},
    "knee-flex": {"leftShin": ([1, 0, 0], 140), "rightShin": ([1, 0, 0], 140)},
    "wrist-extension": {"leftHand": ([0, 0, 1], 75), "rightHand": ([0, 0, -1], 75)},
    "forearm-twist": {"leftHand": ([1, 0, 0], 80), "rightHand": ([-1, 0, 0], 80)},
    "spine-twist": {"spineLower": ([0, 1, 0], 15), "spineUpper": ([0, 1, 0], 15),
                    "torso": ([0, 1, 0], 15)},
}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def unit(vector):
    return vector / np.linalg.norm(vector)


def pivots(model):
    data = model.read_bytes()
    if digest(data) != MODEL_HASH:
        raise ValueError("rest pivots require the reference coach-v3r3.glb")
    length = struct.unpack_from("<I", data, 12)[0]
    nodes = json.loads(data[20:20 + length])["nodes"]
    return {n["name"]: np.array(n["translation"]) for n in nodes if n["name"] in PARENT}


def normalize_pose(frame):
    return {
        "p": frame["p"], "q": {n: frame["q"][n] for n in PARENT},
        "offsets": frame.get("scapulaShift", {}),
        "unresolvedSpineStretchM": frame.get("spine", {}).get("stretch", 0),
    }


def archive(action, runs):
    action_id = action["id"]
    directory = runs / action["source"]["mediaSet"]
    relative = Path("masters") / action_id / "v5-pose.json"
    path = directory / relative
    if not path.is_file() and (directory / "adopted.json").is_file():
        adopted = json.loads((directory / "adopted.json").read_bytes())
        attempt = adopted["actions"][action_id]["attempt"].replace("\\", "/")
        source_run = adopted["sourceRun"].replace("\\", "/")
        subdir = Path(attempt).relative_to(source_run)
        path = runs / Path(source_run).name / subdir / relative
    data = path.read_bytes()
    doc = json.loads(data)
    spec = action["source"].get("spec")
    if spec:
        recipe = json.loads(path.with_name("recipe.snapshot.json").read_bytes())
        if (recipe["spec"], recipe["specSha256Lf"]) != (spec["path"], spec["sha256"]):
            raise ValueError(f"{action_id}: catalog/recipe mismatch")
    frames = doc["frames"]
    count = action["rhythm"]["frames"]
    if (doc["actionId"] != action_id or doc["fps"] != action["rhythm"]["fps"] or
            [f["frame"] for f in frames] != list(range(count + 1))):
        raise ValueError(f"{action_id}: incomplete production frame sequence")
    return frames[:-1], {"path": path.relative_to(runs).as_posix(), "sha256": digest(data),
                         "playbackFrames": count, "fps": doc["fps"], "spec": spec}


def twist_degrees(rot, axis):
    # Swing-twist projection. At a 180-degree perpendicular swing, twist is indeterminate.
    q = rot.as_quat()
    along = q[:, :3] @ unit(np.array(axis))
    result = np.degrees(2 * np.arctan2(along, q[:, 3]))
    return np.where(np.hypot(along, q[:, 3]) > 1e-7, (result + 180) % 360 - 180, np.nan)


def separation(a, b):
    return np.degrees(np.arccos(np.clip(np.sum(a * b, axis=-1), -1, 1)))


def components(direction):
    # Swing away from the downward vertical, resolved into sagittal and lateral components.
    h = np.hypot(direction[:, 0], direction[:, 2])
    scale = np.degrees(np.arctan2(h, -direction[:, 1])) / np.maximum(h, 1e-9)
    return direction[:, 2] * scale, direction[:, 0] * scale


def scores(frames, rest, action_id):
    local = {n: Rotation.from_quat(np.array([f["q"][n] for f in frames])) for n in PARENT}
    world, xyz = {}, {}
    for bone, parent in PARENT.items():
        if parent is None:
            world[bone] = local[bone]
            xyz[bone] = np.array([f["p"] for f in frames])
            continue
        shift = np.array([f.get("scapulaShift", {}).get(bone, [0, 0, 0]) for f in frames])
        world[bone] = world[parent] * local[bone]
        xyz[bone] = xyz[parent] + world[parent].apply(rest[bone] - rest[parent] + shift)
    values, support_upper_bounds = {}, {}
    # Unarchived stretch is only a translation. It cannot change angles or palm
    # orientation. Bound each side's ground-gated wrist winner by also admitting
    # every pose that *could* pass when translated by the recorded stretch.
    margin = np.array([f.get("spine", {}).get("stretch", 0) for f in frames])
    margin = np.where(margin > 0, margin + 0.000005, 0)
    # Magnitude in either direction; left/right hip and forearm twist are reported separately.
    values["spine.axialTwist"] = abs(twist_degrees(world["pelvis"].inv() * world["torso"], [0, 1, 0]))
    for side, sign in SIDES.items():
        def bone(suffix):
            return side + suffix

        def segment(a, b):
            return unit(rest[bone(b)] - rest[bone(a)])

        thigh_axis = segment("Thigh", "Shin")
        shin_axis = segment("Shin", "Foot")
        arm_axis = segment("UpperArm", "Forearm")
        forearm_axis = segment("Forearm", "Hand")
        hip_dir = local[bone("Thigh")].apply(thigh_axis)
        arm_dir = (world["torso"].inv() * world[bone("UpperArm")]).apply(arm_axis)
        hip_flex, _ = components(hip_dir)
        # Direction out of the sagittal / coronal plane is bounded at 90 degrees.
        # This avoids reporting slight posterior drift at full overhead as a
        # 175-degree shoulder extension, or a nearly vertical leg as a straddle.
        hip_abduct = np.degrees(np.arcsin(np.clip(hip_dir[:, 0] * sign, -1, 1)))
        shoulder_extension = np.degrees(np.arcsin(np.clip(-arm_dir[:, 2], -1, 1)))
        # The open hand points outward at bind and is palm-down. Removing the
        # axial twist first keeps supination from being scored as wrist extension.
        hand = local[bone("Hand")]
        palm_dir = hand.apply([sign, 0, 0])
        hand_yz = np.hypot(palm_dir[:, 1], palm_dir[:, 2])
        wrist_extension = (np.degrees(np.arctan2(hand_yz, sign * palm_dir[:, 0])) *
                           palm_dir[:, 1] / np.maximum(hand_yz, 1e-9))
        hand_world = world[bone("Hand")]
        wrist = xyz[bone("Hand")]
        hand_tip = wrist + hand_world.apply([sign * 0.15, 0, 0])
        palm_height = wrist[:, 1] + hand_world.apply([sign * 0.07, -0.012, 0])[:, 1]
        # A low hand in a curl or prone stretch does not establish weight-bearing.
        # Include explicit track contact, or a floor-support exercise whose open
        # palm faces down and both wrist and distal hand lie near the floor.
        locked = np.array([bool(f.get("lock", [0, 0])[0 if side == "left" else 1]) for f in frames])
        near_floor = ((abs(palm_height) < 0.065) & (abs(hand_tip[:, 1]) < 0.09) &
                      (abs(wrist[:, 1]) < 0.12) & (hand_world.apply([0, -1, 0])[:, 1] < -0.45))
        support_exercise = any(k in action_id for k in ("pushup", "plank", "quadruped",
                                  "handstand", "bear-", "catcow", "bird-dog", "wrist-shift"))
        support = locked | (near_floor & support_exercise)
        possible = (locked | (support_exercise & (abs(palm_height) < 0.065 + margin) &
                    (abs(hand_tip[:, 1]) < 0.09 + margin) & (abs(wrist[:, 1]) < 0.12 + margin) &
                    (hand_world.apply([0, -1, 0])[:, 1] < -0.45)))
        if np.any(possible):
            indices = np.flatnonzero(possible)
            i = indices[np.argmax(wrist_extension[indices])]
            support_upper_bounds[side] = (float(wrist_extension[i]), action_id, int(i))
        side_scores = {
            "hipFlex": hip_flex, "hipAbduction": hip_abduct,
            "hipInternalTwist": twist_degrees(local[bone("Thigh")], thigh_axis) * sign,
            "shoulderElevation": np.degrees(np.arccos(np.clip(-arm_dir[:, 1], -1, 1))),
            "shoulderExtension": shoulder_extension,
            "elbowFlex": separation(arm_axis, local[bone("Forearm")].apply(forearm_axis)),
            "kneeFlex": separation(thigh_axis, local[bone("Shin")].apply(shin_axis)),
            "wristExtension": wrist_extension,
            "supportedWristExtension": np.where(support, wrist_extension, np.nan),
            "forearmTwist": abs(twist_degrees(hand, forearm_axis)),
        }
        values.update({f"{side}.{name}": value for name, value in side_scores.items()})
    return values, support_upper_bounds


def candidates(values):
    for key, series in values.items():
        if np.any(np.isfinite(series)):
            i = int(np.nanargmax(series))
            yield key, i, float(series[i])


def external_track(data):
    d = json.loads(data)
    if len(d["frames"]) != d["count"]:
        raise ValueError("incomplete original track")
    return d["frames"], {"path": d["id"], "sha256": digest(data),
                         "sourceFrames": d["count"], "sourceFps": d["fps"]}


def restore_spine(samples, actions, sources, runs, rest):
    """Recover both local translation offsets using the exact published descriptor."""
    requests, world_rot, raw_spines = [], [], []
    selected = [s for s in samples if s["unresolvedSpineStretchM"] > 0]
    if not selected:
        return []
    for s in selected:
        aid, i = s["actionId"], s["frame"]
        action = actions[aid]["source"]
        archived = json.loads((runs / sources[aid]["path"]).read_bytes())["frames"][i]
        world = {}
        for n in ("pelvis", "spineLower", "spineUpper", "torso"):
            local = Rotation.from_quat(s["q"][n])
            world[n] = world[PARENT[n]] * local if PARENT[n] else local
        world_rot.append(world)
        raw_spines.append(archived["spine"])
        requests.append({"actionId": aid, "frame": i, "fps": sources[aid]["fps"],
                         "spec": action["spec"], "renderCommit": action["renderCommit"],
                         "pelvisQ": world["pelvis"].as_quat().tolist(),
                         "torsoQ": world["torso"].as_quat().tolist()})
    payload = {"requests": requests, "rest": {k: v.tolist() for k, v in rest.items()}}
    derived = json.loads(subprocess.check_output(
        ["node", str(HERE / "motion-spine.mjs")], input=json.dumps(payload).encode()))
    evidence = []
    for s, req, world, archive_spine, body in zip(selected, requests, world_rot, raw_spines, derived, strict=True):
        if (s["actionId"], s["frame"]) != (body["actionId"], body["frame"]):
            raise ValueError("descriptor response mismatch")
        axis = rest["torso"] - rest["pelvis"]
        # coach-motion.js upperOffset: 30% of the trunk follows body rotation,
        # 70% follows the upper torso. fitSpine targets this hub pivot.
        target = Rotation.from_quat(body["bodyQ"]).apply(0.30 * axis) + world["torso"].apply(0.70 * axis)
        fk = sum(world[PARENT[n]].apply(rest[n] - rest[PARENT[n]]) for n in ("spineLower", "spineUpper", "torso"))
        residual = target - fk
        distance = np.linalg.norm(residual)
        error = abs(distance - archive_spine["eRot"])
        if error > 0.000001:
            raise ValueError(f"{s['actionId']} f{s['frame']}: spine residual differs by {error:g} metres")
        half_delta = unit(residual) * min(distance, 0.03) / 2
        for n in ("spineUpper", "torso"):
            s["offsets"][n] = world[PARENT[n]].inv().apply(half_delta).tolist()
        s["unresolvedSpineStretchM"] = 0
        evidence.append({
            "actionId": s["actionId"], "frame": s["frame"], "renderCommit": req["renderCommit"],
            "spec": req["spec"], "archiveERotM": archive_spine["eRot"], "derivedERotM": distance,
            "differenceM": error, "upperQResidualRad": body["upperQResidualRad"],
            "appliedStretchM": min(distance, 0.03),
            "offsets": {n: s["offsets"][n] for n in ("spineUpper", "torso")},
        })
    return evidence


def select(args):
    raw = args.catalog.read_bytes()
    catalog = json.loads(raw)
    if (digest(raw) != CATALOG_HASH or catalog.get("pack") != "r2-v34" or
            len({a["id"] for a in catalog["actions"]}) != 300):
        raise ValueError("expected the r2-v34 production catalog")
    rest = pivots(args.model)
    sources, samples, winners, per_action = {}, {}, {}, {}
    frame_count = 0
    wrist_bounds = {}
    def pick(action_id, frames, index, reason):
        key = (action_id, index)
        sample = samples.setdefault(key, {"actionId": action_id, "frame": index,
                                           **normalize_pose(frames[index]), "reasons": []})
        if reason not in sample["reasons"]:
            sample["reasons"].append(reason)
        return key

    for action in catalog["actions"]:
        aid = action["id"]
        frames, info = archive(action, args.runs)
        if aid == AF:
            track = action["source"]["track"]
            data = (args.af_track.read_bytes() if args.af_track else subprocess.check_output(
                ["git", "-C", str(ROOT), "show", f"{track['commit']}:{track['path']}"]))
            if digest(data) != track["sha256"]:
                raise ValueError("AF original track differs from catalog")
            originals, original_info = external_track(data)
            for record in frames:
                paired = originals[record["anim"]]
                if (not np.allclose(record["p"], paired["p"], atol=1e-5, rtol=0) or
                        any(abs(np.dot(unit(np.array(v)), unit(np.array(paired["q"][n])))) < 0.99999
                            for n, v in record["q"].items())):
                    raise ValueError("AF archive differs from source pose")
            info["originalTrack"] = {**original_info, "path": track["path"], "commit": track["commit"]}
            frames = originals
            for index in (122, 178, 348, 368, 426):
                pick(aid, frames, index, "AF requested original-track frame")
        sources[aid] = info
        frame_count += len(frames)
        values, support_bounds = scores(frames, rest, aid)
        for side, item in support_bounds.items():
            if side not in wrist_bounds or item[0] > wrist_bounds[side][0]:
                wrist_bounds[side] = item
        extremes = {}
        for metric, index, degree in candidates(values):
            extremes[metric] = [index, round(degree, 4)]
            if metric not in winners or degree > winners[metric][0]:
                winners[metric] = (degree, aid, index, normalize_pose(frames[index]))
        per_action[aid] = extremes
        if aid in FITNESS:
            metric = FITNESS[aid]
            eligible = [(deg, i) for name, i, deg in candidates(values) if name.endswith("." + metric)]
            _, index = max(eligible)
            pick(aid, frames, index, f"fitness comparison: peak {metric}")
    flare_data = (ROOT / "tools/v5/runtime/anim/flare-arm8legs-v3r3.json").read_bytes()
    flares, info = external_track(flare_data)
    info["path"] = "tools/v5/runtime/anim/flare-arm8legs-v3r3.json"
    for index in (0, 41, 62, 81, 121, 161):
        pick(FLARE, flares, index, "Flare reference phase")
    for metric, (_, aid, index, pose) in winners.items():
        sample = samples.setdefault((aid, index), {"actionId": aid, "frame": index, **pose, "reasons": []})
        sample["reasons"].append(f"catalog maximum: {metric}")
    for name, rotations in STD_ROTATIONS.items():
        q = {n: [0, 0, 0, 1] for n in PARENT}
        for n, (axis, deg) in rotations.items():
            q[n] = Rotation.from_rotvec(unit(np.array(axis)) * np.deg2rad(deg)).as_quat().tolist()
        pick(f"standard-{name}", [{"p": rest["pelvis"].tolist(), "q": q}], 0, "synthetic stress pose")

    ordered = list(samples.values())
    spine = restore_spine(ordered, {a["id"]: a for a in catalog["actions"]}, sources, args.runs, rest)
    shortlist = [{"actionId": s["actionId"], "frame": s["frame"]} for s in ordered
                 if any(r.startswith(("fitness comparison", "Flare reference", "AF requested")) for r in s["reasons"])]
    return {
        "format": "body-deform-motion@1", "catalogSha256": CATALOG_HASH,
        "catalogActions": len(sources), "scoredFrames": frame_count, "supplementaryFlare": info,
        "units": "metres, degrees, normalized local XYZW; offsets are local deltas from rest",
        "shortlist": shortlist, "samples": ordered,
        "extremes": {metric: {"actionId": aid, "frame": index, "degrees": round(deg, 4)}
                     for metric, (deg, aid, index, _) in winners.items()},
    }, {"sources": sources, "perActionPeaks": per_action,
        "supportWristStretchSensitivity": {side: {"upperBoundDegrees": round(v[0], 4),
            "actionId": v[1], "frame": v[2]} for side, v in wrist_bounds.items()}}, spine


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--catalog", type=Path, required=True)
    parser.add_argument("--runs", type=Path, required=True)
    parser.add_argument("--model", type=Path, default=HERE / "model/coach-v3r3.glb")
    parser.add_argument("--af-track", type=Path, help="catalog-pinned raw AF track, or read from local git")
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    samples, inventory, offsets = select(args)
    args.out.mkdir(parents=True, exist_ok=True)
    for name, contents in (("motion-samples.json", samples), ("motion-inventory.json", inventory),
                           ("motion-offsets.json", offsets)):
        (args.out / name).write_text(json.dumps(contents, ensure_ascii=False, separators=(",", ":")) + "\n",
                                     encoding="utf-8")
    print(f"{samples['catalogActions']} actions, {samples['scoredFrames']} frames, {len(samples['samples'])} samples")


if __name__ == "__main__":
    main()
