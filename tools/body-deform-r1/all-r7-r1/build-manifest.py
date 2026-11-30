"""Freeze the R7 development routing profile against the published action inventory."""

import argparse
from hashlib import sha256
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[2]
R7 = ROOT.relative_to(REPO).as_posix()
BODY = ROOT.parent.relative_to(REPO).as_posix()
R6 = f"{BODY}/all-r6-r1"
AF = f"{BODY}/af-dev-r6-r2"
SHARED = f"{R6}/media/_shared/r2-v40/r6"
V5_MODEL = "tools/v5/runtime/model/coach-v3r3-wristfix.glb"
V5_SHA = "06fb4e73e82a7f47ccc9b42cb16a736feb110f2ff64aa4126f89aedf06372899"
SURFACE_SHA = "935e9708892fbf8c4d95328cf41d9a31333649102b009cce9bc235a47f8abdce"
CATALOG_SHA = "9623cbfb7a639c65654f340b1011c88ae73670c234859f4247ac5cf6a77715be"
SOURCE_SHA = "734ec3db2bbd2f75379c29e777b16964c5167b59dd72f0bc3110e20e01ff1be2"
SPLIT_SHA = "e4dbff58acd84ba8c5e86f6c7aa9a17055763c7b0e5b95dd799fc2cf24cda85e"
AF_SHA = "38ca3ba89bd494108eef797a80064fba8740a93dcdebddd9046e94bd7dae6254"


def record(path, expected=None):
    data = (REPO / path).read_bytes()
    digest = sha256(data).hexdigest()
    if expected is not None and digest != expected:
        raise ValueError(f"Pinned source differs: {path}")
    return dict(path=path, bytes=len(data), sha256=digest)


def read(ref):
    return json.loads((REPO / ref["path"]).read_bytes())


def build():
    index_ref = record(f"{R6}/source-index.json", SOURCE_SHA)
    split_ref = record(f"{R7}/qa/validation-split.json", SPLIT_SHA)
    af_manifest = record(f"{AF}/manifest.json", AF_SHA)
    surface = record(f"{SHARED}/assets/af-r6-surface.zst", SURFACE_SHA)
    model = record(V5_MODEL, V5_SHA)
    runtime = record(f"{R7}/runtime/v5-appearance.mjs")
    dependencies = [record(f"{SHARED}/runtime/{name}") for name in (
        "resources.mjs", "appearance/surface-layout.mjs", "appearance/surface-shader.mjs", "vendor/zstddec.module.js")]
    source = read(index_ref)
    split = read(split_ref)
    tuning, holdout = set(split["tune"]), set(split["holdout"])
    if (source["catalog"]["sha256"] != CATALOG_SHA or split["catalogSha256"] != CATALOG_SHA or
            split["sourceIndexSha256"] != SOURCE_SHA or len(tuning) != 180 or len(holdout) != 120 or tuning & holdout):
        raise ValueError("R7 requires the frozen catalog and split")

    files = [index_ref, split_ref, af_manifest, surface, model, runtime, *dependencies]
    af = read(af_manifest)
    if af["id"] != "af-dev-r6-r2":
        raise ValueError("Unexpected AF version")
    for ref in af["files"]:
        files.append(record(f"{AF}/{ref['path']}", ref["sha256"]))
    patches = {}
    actions = []
    for item in source["sources"]:
        action = item["id"]
        full = item["full"]
        candidate = dict(id=action, validationSet="tune" if action in tuning else "holdout", frames=full["frames"], fps=full["fps"])
        if action == "breaking-airflare":
            candidate.update(profile="af-r6-passthrough", pants="af-r7+v3.1", loopFrames=item["loop"]["frames"])
        else:
            baseline = full["baseline"]
            if baseline["rendererSha256"].get(V5_MODEL) != V5_SHA:
                raise ValueError(f"V5 model identity differs for {action}")
            patch = baseline.get("crotchFix") or {}
            patch_path = patch.get("patch")
            if patch_path:
                if patch_path not in patches:
                    patches[patch_path] = record(patch_path, patch["patchSha256"])
                if patches[patch_path]["sha256"] != patch["patchSha256"]:
                    raise ValueError(f"Conflicting archived V5 cloth patch for {action}")
            candidate.update(profile="v5-native-r6-surface", afPants="off",
                             v5PantsPatch=patches.get(patch_path), legacyPantsRecorded=baseline.get("crotchFix") is not None,
                             v5HostEntry=baseline["entry"], renderCommit=full["renderCommit"],
                             archivedScene=full["archive"]["layerManifest"], archivedRecipe=full["archive"]["recipe"],
                             handController="the original V5 host for this archived recipe")
        actions.append(candidate)
    if len(actions) != 300 or {a["id"] for a in actions} != tuning | holdout:
        raise ValueError("R7 routes must cover the complete frozen split")
    files.extend(patches.values())
    return dict(format="posehub.r7-render-candidate/1", id="all-r7-r1", status="development-candidate",
                baseCommit="fc190836495cc2f002650eb4a996ebe641067c82", catalog=source["catalog"],
                pathBase="repositoryRoot", scope="six still comparisons and development QA",
                validation=dict(split=split_ref, tuningActions=180, holdoutActions=120),
                profiles={"v5-native-r6-surface": dict(model=model, runtime=runtime, appearance=surface,
                          geometry="native pinned V5 production pipeline; keep old pose, props, hand rigs and per-action pants weight patch",
                          afPants="off"),
                          "af-r6-passthrough": dict(manifest=af_manifest, geometry="byte-identical af-dev-r6-r2 runtime and assets")},
                actions=actions, files=sorted(files, key=lambda ref: ref["path"]))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    data = (json.dumps(build(), ensure_ascii=False, indent=2) + "\n").encode()
    manifest = ROOT / "manifest.json"
    if args.write:
        manifest.write_bytes(data)
    elif manifest.read_bytes() != data:
        raise ValueError("R7 manifest differs from frozen sources")
    print(f"300 profile routes verified, manifest SHA-256 {sha256(data).hexdigest()}")


if __name__ == "__main__":
    main()
