"""Score a frozen set of poses using the second-round geometry definitions."""
import argparse
import csv
import json
from pathlib import Path
import sys

import numpy as np

R1 = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(R1 / "r2/audit"))
from compare import (AF, TARGETS, WRIST_LIMITS, digest, emit_tables,
                     joint_extremes, matrix_gate, read, read_metrics, samples, write_csv)
from geometry import triangle_normals
from measure import sampling_regions

FROZEN = {
    "modelSha256": "91d4526a03bbacaa92bf8cce38959692125c5517549d2067fe385a7997e88a0c",
    "rulesSha256": "0d076f9e75e1b4dd16395bcc4cfa5e46baf8cfd0cec2d24e8693c486cc76f4f4",
    "runtimeSha256": "65e9e8745449afe7ed5317f10960a5b8e5e68ff7840fa900ea4d7df871b6e99f",
}
EXCLUSIONS = R1 / "round3/holdout-exclusions.json"
HOLDOUT_SHA256 = "6aa7df77c3aa35f23b4760c699339fe165a03cca1473446d3485a7832e61df48"


def write_failures(path, rows):
    fields = ["topology", "action", "frame", "joint", "metric", "operator", "limit", "approved", "candidate"]
    with path.open("w", newline="", encoding="utf-8") as stream:
        writer = csv.DictWriter(stream, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


def sample_keys(motion, suite):
    source = read(motion)
    keys = samples(source["samples"]).keys()
    original = samples(read(R1 / "motion-samples.json")["samples"]).keys()
    if suite == "holdout" and (len(keys) < 60 or keys & original):
        raise ValueError("Holdout requires at least 60 distinct poses and no overlap with the original 42.")
    if suite == "holdout":
        if digest(motion) != HOLDOUT_SHA256 or source["historySha256"] != digest(EXCLUSIONS):
            raise ValueError("Holdout poses or their source exclusion history changed after selection.")
        history = read(EXCLUSIONS)
        used = set(samples(history["previousReview"]))
        for section in ("calibrationFrames", "diagnosticFrames"):
            used.update((action, frame) for action, frames in history[section].items()
                        for frame in frames if isinstance(frame, int))
        if keys & used:
            raise ValueError(f"Holdout overlaps with previous review/calibration/contact frames: {keys & used}")
    if suite == "original" and list(keys) != list(original):
        raise ValueError("Original samples or order changed.")
    return keys


def check_metrics(approved, tested, keys, topology):
    modes = {"approved": read_metrics(approved, keys), "candidate": read_metrics(tested, keys)}
    joint_rows, gates = emit_tables(modes, keys)
    for row in joint_rows:
        region = modes["approved"][row["action"], row["frame"]]["regions"][row["joint"]]
        row.update(topology=topology, triangleCount=region["triangleCount"])
    passed = sum(row["candidate_pass"] for row in gates)
    gate_groups = {}
    for row in gates:
        group = row["joint"] if row["joint"].endswith("_wrist") else "protectedNonWrist"
        total = gate_groups.setdefault(group, {}).setdefault(row["metric"], {"passed": 0, "total": 0})
        total["passed"] += int(row["candidate_pass"])
        total["total"] += 1
    failures = [
        {k: row[k] for k in ("action", "frame", "joint", "metric", "operator", "limit", "approved", "candidate")}
        for row in gates if not row["candidate_pass"]
    ]
    raw = {}
    for metric in ("intersectingPairs", "newIntersectingPairs"):
        checks = [row for row in joint_rows if row["joint"] in TARGETS]
        inc = [row for row in checks if row["candidate_" + metric] > row["approved_" + metric]]
        raw[metric] = dict(passed=len(checks) - len(inc), total=len(checks))
        for row in inc:
            failures.append(dict(action=row["action"], frame=row["frame"], joint=row["joint"], metric=metric,
                                 operator="<=", limit=row["approved_" + metric], approved=row["approved_" + metric],
                                 candidate=row["candidate_" + metric]))
    for row in failures:
        row["topology"] = topology
    worst = joint_extremes(modes)
    wrists = [row for row in worst if row["joint"].endswith("_wrist")
              and row["metric"] in {m for m, _, _ in WRIST_LIMITS}]
    for row in worst:
        row["topology"] = topology
    return joint_rows, worst, failures, dict(
        regional=dict(passed=passed, total=len(gates)), regionalByMetric=gate_groups, nonWristPairs=raw,
        wrists=wrists, passed=not failures,
        metricsSha256={"approved": digest(approved), "candidate": digest(tested)})


def positions(folder, name):
    return np.fromfile(folder / name, "<f4").reshape(-1, 3)


def af_drift(approved, candidate, suite):
    a, b = [read(d / "manifest.json") for d in (approved, candidate)]
    keys = list(samples(a["samples"]))
    if keys != list(samples(b["samples"])):
        raise ValueError("Layer and candidate exports use different sample orders.")
    rest = positions(approved, "rest.f32")
    ids = []
    for old, new in zip(a["meshes"], b["meshes"], strict=True):
        if old["material"] != new["material"] or old["size"] > new["size"]:
            raise ValueError("Different bound material point layouts.")
        ids.extend(range(new["offset"], new["offset"] + old["size"]))
    ids = np.asarray(ids)
    if np.linalg.norm(rest - positions(candidate, "rest.f32")[ids], axis=1).max() > 2e-6:
        raise ValueError("Could not map candidate to the original material points.")
    roi = sampling_regions(rest, a)["crotch"]
    faces = np.fromfile(approved / "faces.i32", "<i4").reshape(-1, 3)
    rows = []
    for i, (action, frame) in enumerate(keys):
        if action != "breaking-airflare" or (suite == "original" and frame not in AF):
            continue
        x = positions(approved, f"{i}.f32")
        y = positions(candidate, f"{i}.f32")[ids[roi]]
        delta = 1000 * (y.astype(np.float64) - x[roi])
        distances = np.linalg.norm(delta, axis=1)
        signed = np.zeros(len(roi))
        if np.any(delta):
            fn = triangle_normals(x, faces)
            vn = np.zeros(x.shape, float)
            for corner in range(3):
                np.add.at(vn, faces[:, corner], fn)
            lengths = np.linalg.norm(vn[roi], axis=1)
            valid = lengths > 1e-12
            signed = (delta[valid] * vn[roi][valid]).sum(axis=1) / lengths[valid]
        p95 = float(np.percentile(distances, 95))
        rows.append(dict(action=action, frame=frame, vertices=len(roi), p95mm=p95, maxMm=float(distances.max()),
                         inwardP05mm=float(np.percentile(signed, 5)), outwardP95mm=float(np.percentile(signed, 95)),
                         passed=p95 <= 5.0))
    if not rows or (suite == "original" and len(rows) != len(AF)):
        raise ValueError("AF review poses missing.")
    return rows


def make_report(args):
    keys = sample_keys(args.samples, args.suite)
    exported = read(args.candidate_dump / "manifest.json")["sources"]
    if args.variant == "r2" and any(exported[k] != v for k, v in FROZEN.items()):
        raise ValueError("R2 must be measured exactly as frozen at fc7de58b.")
    sources = dict(modelSha256=args.model, rulesSha256=args.rules, runtimeSha256=args.runtime,
                   inputsSha256=args.samples, r7Sha256=R1 / "reference/crotchfix.js",
                   v31Sha256=R1 / "reference/crotchfix-v31.js")
    if {k: digest(v) for k, v in sources.items()} != exported:
        raise ValueError("The export and live source fingerprints do not match.")
    args.out.mkdir(parents=True, exist_ok=True)
    topologies, all_rows, extremes, failed = {}, [], [], []
    for topology in ("common", "native"):
        rows, worst, failures, stats = check_metrics(
            args.metrics / ("approved-" + topology) / "metrics.json",
            args.metrics / (args.variant + "-" + topology) / "metrics.json", keys, topology)
        topologies[topology] = stats
        all_rows.extend(rows)
        extremes.extend(worst)
        failed.extend(failures)
    af = af_drift(args.layers, args.candidate_dump, args.suite)
    matrices, bone_summary = matrix_gate(args.candidate_dump / "main-bone-matrices.json",
                                          args.samples, keys, args.model, exported)
    failed_poses = {(r["action"], r["frame"]) for r in failed}
    failed_poses.update((r["action"], r["frame"]) for r in af if not r["passed"])
    failed_poses.update((r["action"], r["frame"]) for r in matrices if not r["identical"])
    result = dict(suite=args.suite, variant=args.variant, poses=len(keys), source=exported,
                  measurementSha256={name: digest(R1 / name) for name in
                                     ("geometry.py", "measure.py", "r2/audit/compare.py", "export-geometry.mjs")},
                  topologies=topologies, failedRegionalAndPairRows=len(failed),
                  failedPoses=[dict(action=action, frame=frame) for action, frame in sorted(failed_poses)],
                  af=af, bones=bone_summary,
                  passed=not failed and all(r["passed"] for r in af) and bone_summary["identical"])
    if args.suite == "holdout":
        result["excludedHistorySha256"] = digest(EXCLUSIONS)
    write_csv(args.out / "joint-frames.csv", all_rows)
    write_csv(args.out / "hotspots.csv", extremes)
    write_failures(args.out / "failures.csv", failed)
    write_csv(args.out / "af-crotch.csv", af)
    write_csv(args.out / "bone-matrices.csv", matrices)
    (args.out / "summary.json").write_text(json.dumps(result, indent=2, allow_nan=False) + "\n", encoding="utf-8")
    return result


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    for name in ("samples", "layers", "candidate-dump", "model", "rules", "runtime", "metrics", "out"):
        p.add_argument("--" + name, type=Path, required=True)
    p.add_argument("--suite", choices=("holdout", "original"), required=True)
    p.add_argument("--variant", choices=("r2", "r3"), required=True)
    result = make_report(p.parse_args())
    print(f"{result['variant']} {result['suite']}: {result['poses']} poses, {len(result['failedPoses'])} failed poses, overall pass {result['passed']}")
