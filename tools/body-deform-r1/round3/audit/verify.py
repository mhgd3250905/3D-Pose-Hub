"""Independently recompute the pass counts from the checked-in CSV evidence."""
import argparse
import csv
from pathlib import Path

from report import AF, FROZEN, R1, TARGETS, WRIST_LIMITS, digest, read, sample_keys


def csv_rows(path):
    with path.open(newline="", encoding="utf-8") as stream:
        return list(csv.DictReader(stream))


def verify(directory):
    d = read(directory / "summary.json")
    suite = d["suite"]
    motion = R1 / ("motion-samples.json" if suite == "original" else "round3/holdout-samples.json")
    keys = set(sample_keys(motion, suite))
    if d["source"]["inputsSha256"] != digest(motion) or d["poses"] != len(keys):
        raise ValueError("Wrong pose input or pose count.")
    if d["variant"] == "r2" and any(d["source"][k] != v for k,v in FROZEN.items()):
        raise ValueError("Different frozen R2 source.")
    rows = csv_rows(directory / "joint-frames.csv")
    all_failures = set()
    failures = csv_rows(directory / "failures.csv")
    observed_failures = set()
    for topo in ("native", "common"):
        counts = {m:[0,0] for m in ("regional","intersectingPairs","newIntersectingPairs")}
        seen = set()
        for r in (r for r in rows if r["topology"] == topo):
            key = (r["action"],int(r["frame"]),r["joint"])
            if key in seen or key[:2] not in keys:
                raise ValueError("Unexpected or duplicate joint/frame.")
            seen.add(key)
            if r["joint"] in TARGETS:
                limits = [(m, "<=", float(r["approved_"+m])) for m in
                          ("volumeLossPct", "newIntersectingFacePct", "flippedPct", "intersectingPairs","newIntersectingPairs")]
            elif r["joint"].endswith("_wrist"):
                limits = WRIST_LIMITS
            else:
                continue
            for m,operator,limit in limits:
                value = float(r["candidate_"+m])
                group = counts[m if m in ("intersectingPairs","newIntersectingPairs") else "regional"]
                ok = value <= limit if operator == "<=" else value >= limit
                group[0] += ok
                group[1] += 1
                if not ok:
                    observed_failures.add((topo, *key, m, operator, limit, float(r["approved_"+m]),value))
                    all_failures.add(key[:2])
        s = d["topologies"][topo]
        if counts["regional"] != [s["regional"]["passed"], 36*len(keys)] or s["regional"]["total"] != 36*len(keys):
            raise ValueError("Regional check count differs from data.")
        for field,v in s["nonWristPairs"].items():
            if counts[field] != [v["passed"], 10*len(keys)] or v["total"] != 10*len(keys):
                raise ValueError("Raw pair check count differs from data.")
    reported = {(r["topology"],r["action"],int(r["frame"]),r["joint"],r["metric"],r["operator"],
                 float(r["limit"]),float(r["approved"]),float(r["candidate"])) for r in failures}
    if observed_failures != reported or len(failures) != len(reported):
        raise ValueError("One or more failure rows differ from the joint evidence.")
    af = csv_rows(directory / "af-crotch.csv")
    expected_af = {k for k in keys if k[0] == "breaking-airflare" and (suite == "holdout" or k[1] in AF)}
    if {(r["action"], int(r["frame"])) for r in af} != expected_af or any(int(r["vertices"])!=4159 for r in af):
        raise ValueError("AF coverage mismatch.")
    all_failures.update((r["action"],int(r["frame"])) for r in af if float(r["p95mm"])>5.)
    matrices = csv_rows(directory / "bone-matrices.csv")
    if len(matrices) != 22*(len(keys)+1) or d["bones"]["elementsCompared"] != len(matrices)*16:
        raise ValueError("Bone matrix coverage mismatch.")
    all_failures.update((r["action"],int(r["frame"])) for r in matrices if float(r["maxAbsoluteDifference"])!=0)
    if all_failures != {(r["action"],r["frame"]) for r in d["failedPoses"]} or d["passed"] != (not all_failures):
        raise ValueError("Overall result disagrees with individual checks.")
    print(f"Verified {d['variant']} {suite}: {len(keys)} poses, {len(all_failures)} failed poses.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, nargs="+")
    for directory in parser.parse_args().directory:
        verify(directory)
