"""Keep source readback, archival measurements and live pilot evidence separate."""

import argparse
from hashlib import sha256
import json
from pathlib import Path

QA = Path(__file__).resolve().parent
ROOT = QA.parent


def read(path):
    return json.loads(path.read_bytes())


def index(rows):
    result = {row["id"]: row for row in rows}
    if len(result) != len(rows):
        raise ValueError("Duplicate action rows")
    return result


def build():
    readback = read(QA / "native-route-readback.json")
    frozen = (ROOT / "manifest.json").read_bytes()
    digest = sha256(frozen).hexdigest()
    if readback["r7ManifestSha256"] != digest:
        raise ValueError("Source readback is for a different R7 candidate")
    manifest = json.loads(frozen)
    route = index(readback["rows"])
    wrist = index(read(QA / "archived-v5-wrist-baseline.json")["rows"])
    alternate = index(read(QA / "adapter-source-audit.json")["actions"])
    experiment = ROOT / "experiments/wrist-weight-hybrid"
    hybrid = index(read(experiment / "tuning-parity.json")["result"])
    historical_wrist = read(experiment / "tabletop-wrist.json")
    pilot_path = QA / "pilot-render.json"
    pilots = index(read(pilot_path)["pilots"]) if pilot_path.is_file() else {}
    if not pilots.keys() <= {action["id"] for action in manifest["actions"]}:
        raise ValueError("Unknown action in pilot evidence")
    rows = []
    for action in manifest["actions"]:
        aid = action["id"]
        slot = action["validationSet"]
        if aid in hybrid and slot != "tune":
            raise ValueError(f"A hybrid tuning sample leaked into holdout: {aid}")
        base = route[aid]
        if base["subset"] != slot or not base["sourceReadbackPassed"]:
            raise ValueError(f"Unverified baseline route for {aid}")
        row = dict(id=aid, subset=slot, profile=action["profile"], sourceRouteVerified=True,
                   allCandidateGatesMeasured=False)
        if action["profile"] == "af-r6-passthrough":
            row["sameAfR6RuntimeAndAssetBytes"] = True
        if aid in wrist:
            raw = wrist[aid]
            row["archivedV5Wrist"] = dict(result="inherited-fail" if raw["failures"] else "archive-sample-pass",
                                          frames=raw["frames"], failures=raw["failures"])
        if aid in alternate:
            if alternate[aid]["failures"]:
                raise ValueError(f"Unverified V5 hand assets for {aid}")
            row["alternateHandSourcesVerified"] = True
        if aid in hybrid:
            row["hybridExperimentPants"] = dict(frames=[s["frame"] for s in hybrid[aid]["samples"]],
                                                maxDeltaMm=max(s["v5VsHybridPantsMaxMm"] for s in hybrid[aid]["samples"]))
        if aid == historical_wrist["action"]:
            if slot != "tune":
                raise ValueError("Historical wrist check must remain in the tuning set")
            regions = historical_wrist["regions"]
            row["hybridHistoricalWrist"] = dict(frame=historical_wrist["frame"],
                                                heelMatchesR6=regions["rightPalmHeel"]["hybridDoesNotRegressR6"],
                                                wholeWristMatchesR6=regions["rightWrist"]["hybridDoesNotRegressR6"],
                                                receipt="experiments/wrist-weight-hybrid/tabletop-wrist.json")
        if aid in pilots:
            row["nativePilotStill"] = pilots[aid]
        rows.append(row)
    groups = {}
    for group in ("tune", "holdout"):
        part = [r for r in rows if r["subset"] == group]
        groups[group] = dict(actions=len(part), sourceRouteVerified=len(part),
                             archivedWristActions=sum("archivedV5Wrist" in r for r in part),
                             inheritedWristFailureIds=[r["id"] for r in part if r.get("archivedV5Wrist", {}).get("result") == "inherited-fail"],
                             alternateHandSourcesVerified=sum(r.get("alternateHandSourcesVerified", False) for r in part),
                             hybridPantsExperimentActions=sum("hybridExperimentPants" in r for r in part),
                             pilotReplays=sum("nativePilotStill" in r for r in part),
                             samePoseAndMeshPilotStills=sum(r.get("nativePilotStill", {}).get("samePose") is True and
                                                            r["nativePilotStill"].get("geometryUnchanged") is True for r in part),
                             allCandidateGatesMeasured=0)
    return dict(format="posehub.r7-per-action-qa/1", manifestSha256=digest, validation=groups,
                scope="Route readback validates exact archive inputs. Archive wrist and limited live stills have the stated scopes. No row is a new all-frame candidate pass.",
                phonePerformance="unverified; no authorized Android device connected", actions=rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    result = build()
    expected = (json.dumps(result, ensure_ascii=False, indent=2) + "\n").encode()
    path = QA / "action-qa-summary.json"
    if args.write:
        path.write_bytes(expected)
    elif path.read_bytes() != expected:
        raise ValueError("Per-action QA summary differs from its receipts")
    print(json.dumps(result["validation"], ensure_ascii=False))


if __name__ == "__main__":
    main()
