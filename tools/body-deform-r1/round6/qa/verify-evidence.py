"""Check that the model, visual, geometry and Redmi receipts describe the same bytes."""
import csv
import hashlib
import json
from pathlib import Path

BASE = Path(__file__).resolve().parents[2]
R6 = BASE / "round6"


def read(path):
    return json.loads(path.read_bytes())


def check_file(item):
    data = (BASE / item["path"]).read_bytes()
    assert len(data) == item["bytes"] and hashlib.sha256(data).hexdigest() == item["sha256"], item["path"]


def main():
    model = read(R6 / "model/candidate-r6.json")
    gates = read(R6 / "qa/evidence-gates/summary.json")
    visual = read(R6 / "visual/evidence/capture-evidence.json")
    phone = read(R6 / "evidence/redmi-presentation.json")
    preview = read(R6 / "evidence/local-preview.json")
    for item in model["shared"] + model["additionalRuntimeFiles"]:
        check_file(item)
    for item in model["additionalRuntimeFiles"]:
        key = item["path"]
        assert gates["candidateSources"][key] == visual["r6Assets"]["/"+key] == phone["candidate"]["assets"]["/"+key]["sha256"] == item["sha256"], key
    assert visual["pngPairs"] == len(visual["frames"]) == 17 and visual["exactlyReproducedPngs"] == 34
    with (R6 / "visual/evidence/visual-pixels.csv").open(encoding="utf-8") as f:
        assert len(list(csv.DictReader(f))) == 17
    assert gates["passed"] and gates["gateCount"] == 15456 and gates["failedGates"] == 0
    assert gates["capturedPoints"] == 18648768 and gates["trackVerification"]["fullFrames"] == 661
    assert gates["trackVerification"]["loopFrames"] == 248
    tri = gates["triangles"]["visibleTriangles"]
    assert tri["increasePct"] <= 30 and preview["drawTriangles"] == [tri["r5"], tri["r6"]]
    assert preview["directCandidateLink"] and preview["cameraRoundTrip"] and preview["loopAcrossEnd"]
    assert len(phone["runs"]) == 8 and phone["candidate"]["width"] == phone["candidate"]["height"] == 640
    assert [r["model"] for r in phone["runs"]] == [model for pair in phone["orders"] for model in pair]
    for key in ("compact", "r6"):
        assert sum(r["n"] for r in phone["runs"] if r["model"] == key) == phone["pooled"][key]["displayIntervals"]
    assert phone["pass"] == (phone["pooled"]["r6"]["p95Ns"] <= phone["pooled"]["compact"]["p95Ns"])
    print(f'{visual["pngPairs"]} image pairs, {gates["gateCount"]} geometry gates, 8 phone traces, '
          f'phone P95 gate: {phone["pass"]}')


if __name__ == "__main__":
    main()
