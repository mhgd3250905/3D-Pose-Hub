"""Freeze old review, calibration and named full-track diagnostic witnesses."""
import argparse
from collections import defaultdict
import hashlib
import json
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
BASE = HERE.parent
TRACKS = {"AF-r9f": "breaking-airflare", "Flare": "flare-arm8legs"}


def named_frames(node):
    if isinstance(node, dict):
        if isinstance(node.get("frame"), int):
            yield node["frame"]
        for value in node.values():
            yield from named_frames(value)
    elif isinstance(node, list):
        for value in node:
            yield from named_frames(value)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--calibration", type=Path, required=True)
    parser.add_argument("--trials", type=Path, required=True)
    parser.add_argument("--out", type=Path, default=HERE / "holdout-exclusions.json")
    args = parser.parse_args()
    ref = BASE / "motion-samples.json"
    old = json.loads(ref.read_bytes())["samples"]
    calibration = json.loads(args.calibration.read_bytes())["examples"]
    rules_path = BASE / "assets/coach-v4-candidate.rules.json"
    centres = json.loads(rules_path.read_bytes())["poseSpace"]["centres"]
    assert len(centres) == len(calibration) == 215
    assert np.allclose(centres, [s["descriptor"] for s in calibration], rtol=0, atol=6e-10)
    source_paths = {"r1/motion-contact.json": BASE / "motion-contact.json",
                    "r2/evidence/motion-contact.json": BASE / "r2/evidence/motion-contact.json"}
    for file in sorted(args.trials.rglob("*contact*.json")):
        source_paths["trials/" + file.relative_to(args.trials).as_posix()] = file
    diagnostics = defaultdict(set)
    provenance = {}
    sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
    for label, file in source_paths.items():
        data = json.loads(file.read_bytes())
        for name, aid in TRACKS.items():
            diagnostics[aid].update(named_frames(data["tracks"][name]))
        provenance[label] = sha(file)
    training = defaultdict(list)
    for row in calibration:
        training[row["source"]].append(row["frame"])
    result = dict(previousReview=[dict(actionId=s["actionId"], frame=s["frame"]) for s in old],
                  calibrationFrames=training, diagnosticFrames={k: sorted(v) for k, v in diagnostics.items()},
                  reviewSha256=sha(ref), calibrationManifestSha256=sha(args.calibration),
                  calibrationRulesSha256=sha(rules_path), diagnosticReportSha256=provenance)
    args.out.write_text(json.dumps(result, indent=2) + "\n", encoding="utf8", newline="\n")


if __name__ == "__main__":
    main()
