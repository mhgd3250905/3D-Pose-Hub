"""Rebuild and check the AF r9g home loop with the pinned published r9f recipe."""

import argparse
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

RECIPE = "8dc6163f066e731e367713e5991b62a9ee1a8425"
MOCKUP = "758cacf7"
TOOL_DIR = "tools/airflare-loop"
R9F_SHA = "5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351"
R9F_LOOP_SHA = "a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1"
R9G_SHA = "2d2a4011ce3766860af98edf652ffd0cbaa0b496e5624d4a3afc7951bb75939a"
SOURCE_PATH = "tools/v5/breaking/release/breaking-airflare-r9f.json"
MODEL_PATH = "tools/airflare-r2-v34/page/model/coach-v3r3.glb"
LOOP_NAME = "breaking-airflare-r9g-loop-r1-r5.source.json"
REPORT_NAME = "loop-audit.json"
WINDOWS = ((270, 314), (394, 438), (518, 562))
ARMS = {side + name for side in ("left", "right")
        for name in ("Scapula", "UpperArm", "Forearm", "Hand")}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def blob(repo, rev, path):
    return subprocess.check_output(["git", "show", f"{rev}:{path}"], cwd=repo)


def write_new(path, data):
    if path.exists():
        require(path.read_bytes() == data, f"Different bytes already at {path}")
    else:
        with path.open("xb") as f:
            f.write(data)


def verify_source(old, new):
    immutable = ("cams", "id", "model", "fps", "count", "phases", "segments")
    require(all(old.get(key) == new.get(key) for key in immutable), "Source metadata drifted")
    require(new["id"] == "breaking-airflare" and new["fps"] == 120 and new["count"] == 661,
            "Unexpected AF source identity")
    require(len(new["frames"]) == 661, "Incomplete AF source")
    changed = []
    changes_by_joint = {}
    for i, (a, b) in enumerate(zip(old["frames"], new["frames"], strict=True)):
        require(a.keys() == b.keys() and a["q"].keys() == b["q"].keys() and a["lock"] == b["lock"],
                f"Frame format or locks changed at {i}")
        if a != b:
            require(any(start <= i <= end for start, end in WINDOWS), f"Unexpected edited frame {i}")
            changed.append(i)
        if a["p"] != b["p"]:
            changes_by_joint["root"] = changes_by_joint.get("root", 0) + 1
        for joint in a["q"]:
            if a["q"][joint] != b["q"][joint]:
                require(joint in {"pelvis"} | ARMS, f"Unexpected edited joint {joint} at {i}")
                changes_by_joint[joint] = changes_by_joint.get(joint, 0) + 1
    require(all(any(start <= i <= end for i in changed) for start, end in WINDOWS), "Empty edit window")
    return dict(changedFrameCount=len(changed), editWindows=[
        dict(start=start, end=end, changedFrames=[i for i in changed if start <= i <= end])
        for start, end in WINDOWS], changedValues=changes_by_joint, lockEqual=True, phasesEqual=True,
        segmentsInSource="segments" in new, sourceSeamFramesEqual=all(
            old["frames"][i] == new["frames"][i] for i in (246, 493, 494)))


def run_numerical_tests(tool, source_bytes, output):
    spec = importlib.util.spec_from_file_location("pinned_loop_tests", tool / "test_loop.py")
    original = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(original)
    original.SRC = json.loads(source_bytes)
    original.D = json.loads(output)
    original.ML.SRC_SHA = R9G_SHA
    tests = sorted(k for k in dir(original.LoopTrack) if k.startswith(tuple(f"test_0{i}_" for i in range(2, 8))))
    rows = {}
    for name in tests:
        log = io.StringIO()
        result = unittest.TextTestRunner(stream=log).run(unittest.TestSuite([original.LoopTrack(name)]))
        rows[name] = {"passed": result.wasSuccessful()}
        if not result.wasSuccessful():
            rows[name]["detail"] = (result.failures + result.errors)[0][1].splitlines()[-1]
    offsets = original.OFF
    source_frames = original.SRC["frames"][original.S:original.S + original.P]
    new_frames = original.D["frames"]
    source_drifts = original.plant_slide(source_frames, offsets)
    loop_drifts = original.plant_slide(new_frames, offsets)
    return rows, dict(source=source_drifts, loop=loop_drifts,
                      maxSourceMm=round(1000 * max(row["maxDrift"] for row in source_drifts), 4),
                      maxLoopMm=round(1000 * max(row["maxDrift"] for row in loop_drifts), 4))


def make_one(tool, source, output):
    return subprocess.check_output(
        ["python", "-B", str(tool / "make_loop.py"), "--src", str(source), "--out", str(output)])


def build(repo, source, out):
    source_bytes = source.read_bytes()
    require(len(source_bytes) == 687330 and sha(source_bytes) == R9G_SHA, "Unexpected r9g file")
    old_bytes = blob(repo, "1d689bdc08c0a25b7baa1d9f4e918485f5351269", SOURCE_PATH)
    previous = blob(repo, RECIPE, f"{TOOL_DIR}/breaking-airflare-r9f-loop.json")
    require(sha(old_bytes) == R9F_SHA and sha(previous) == R9F_LOOP_SHA, "Original path fingerprints drifted")
    source_report = verify_source(json.loads(old_bytes), json.loads(source_bytes))
    require(source_report["sourceSeamFramesEqual"], "Source seam spans changed frames")
    with tempfile.TemporaryDirectory(prefix="pinned-", dir=out) as tmp:
        staging = Path(tmp)
        tool = staging / TOOL_DIR
        tool.mkdir(parents=True)
        model = staging / MODEL_PATH
        model.parent.mkdir(parents=True)
        model.write_bytes(blob(repo, MOCKUP, MODEL_PATH))
        old_source = staging / SOURCE_PATH
        old_source.parent.mkdir(parents=True)
        old_source.write_bytes(old_bytes)
        old_loop = tool / "breaking-airflare-r9f-loop.json"
        old_loop.write_bytes(previous)
        for name in ("make_loop.py", "afloop_math.py", "test_loop.py"):
            (tool / name).write_bytes(blob(repo, RECIPE, f"{TOOL_DIR}/{name}"))
        old_rebuilt = staging / "old-loop.json"
        make_one(tool, old_source, old_rebuilt)
        require(old_rebuilt.read_bytes() == previous, "Pinned recipe failed byte-for-byte r9f reproduction")

        recipe = (tool / "make_loop.py").read_text(encoding="utf-8")
        new_output = staging / LOOP_NAME
        # Only input identity and the serialized provenance labels change. Keep
        # the numerical recipe unmodified, including the original fit model.
        recipe = recipe.replace(R9F_SHA, R9G_SHA).replace("r9f", "r9g")
        recipe = recipe.replace("airflare-loop-sample-r1", "airflare-r9g-loop-r1")
        recipe = recipe.replace(
            "'srcPath': 'tools/v5/breaking/release/breaking-airflare-r9g.json'",
            "'srcPath': 'assets/breaking-airflare-r9g-r5.source.json'")
        (tool / "make_loop.py").write_bytes(recipe.encode("utf-8"))
        make_one(tool, source, new_output)
        output = new_output.read_bytes()
        make_one(tool, source, new_output)
        require(new_output.read_bytes() == output, "r9g loop is not deterministic")

        # The tests initialize their old-source fixtures on import, then their
        # full schema/continuity checks run against the new source and result.
        (tool / "make_loop.py").write_bytes(blob(repo, RECIPE, f"{TOOL_DIR}/make_loop.py"))
        checks, drift = run_numerical_tests(tool, source_bytes, output)
        fit_model_sha = sha(model.read_bytes())

    doc, old_doc = json.loads(output), json.loads(previous)
    report = dict(passed=all(v["passed"] for v in checks.values()), recipeCommit=RECIPE,
                  fitModelCommit=MOCKUP, fitModelSha256=fit_model_sha,
                  originalR9fLoop=dict(sha256=R9F_LOOP_SHA, byteIdenticalReproduction=True),
                  source=dict(path=source.name, bytes=len(source_bytes), sha256=R9G_SHA, **source_report),
                  output=dict(path=LOOP_NAME, bytes=len(output), sha256=sha(output), frames=doc["count"],
                              fps=doc["fps"], seam=doc["loop"]["seamSrcFrames"],
                              sourceRange=doc["loop"]["srcRange"], deterministic=True,
                              seamFramesUnchangedFromR9f=all(doc["frames"][i] == old_doc["frames"][i] for i in (0, 247))),
                  checks=checks, seamQuality=doc["loop"]["seamQuality"], supportDrift=drift,
                  priorSeamQuality=old_doc["loop"]["seamQuality"])
    write_new(out / LOOP_NAME, output)
    write_new(out / REPORT_NAME, (json.dumps(report, indent=2, ensure_ascii=False) + "\n").encode("utf-8"))
    print(json.dumps(dict(passed=report["passed"], output=report["output"], checks=checks,
                          supportDriftMm=drift["maxLoopMm"], seamQuality=doc["loop"]["seamQuality"]["loop"])))
    return report["passed"]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, required=True)
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    raise SystemExit(0 if build(args.repo, args.source, args.out) else 1)
