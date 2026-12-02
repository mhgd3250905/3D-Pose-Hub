"""Verify the AF r9g delivery ZIP with the frozen Chrome joint and mesh probes."""

import argparse
import json
from pathlib import Path, PurePosixPath
import sys
from urllib.parse import urlsplit
from zipfile import ZipFile

QA = Path(__file__).resolve().parent
R1 = QA.parents[1]
sys.path.insert(0, str(R1 / "round5/audit"))
from browser import browser, save, sha


PACKAGE_DIRECTORY = "r9g-zip"
SOURCE_SHA256 = "2d2a4011ce3766860af98edf652ffd0cbaa0b496e5624d4a3afc7951bb75939a"
SOURCE_BYTES = 687330
R9F = R1 / "af-dev-r6-r1/assets/breaking-airflare-r9f-r5.source.json"
R9F_SHA256 = "5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351"
WINDOWS = [(270, 314), (394, 438), (518, 562)]
ROTATIONS = {"pelvis", *(side + joint for side in ("left", "right") for joint in ("UpperArm", "Forearm", "Hand"))}
MIME = {".mjs": "text/javascript", ".js": "text/javascript", ".json": "application/json"}


def insist(condition, message):
    if not condition:
        raise ValueError(message)


def unpack_zip(archive_path, output, package_id):
    with ZipFile(archive_path) as archive:
        names = archive.namelist()
        insist(len(names) == len(set(names)) and len(names) == len(set(n.casefold() for n in names)),
               "Duplicate ZIP members")
        for name in names:
            rel = PurePosixPath(name)
            insist(not rel.is_absolute() and "\\" not in name and ":" not in name and name == rel.as_posix()
                   and ".." not in rel.parts and not name.endswith("/"), "Unsafe ZIP member: " + name)
            target = output.joinpath(*rel.parts)
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open("xb") as handle:
                handle.write(archive.read(name))
    manifest = json.loads((output / "manifest.json").read_bytes())
    checksums = {}
    for line in (output / "SHA256SUMS").read_text(encoding="utf-8").splitlines():
        digest, name = line.split("  ", 1)
        insist(name not in checksums, "Duplicate checksum: " + name)
        checksums[name] = digest
    payload = {entry["path"]: entry for entry in manifest["files"]}
    insist(manifest["id"] == package_id and len(payload) == len(manifest["files"])
           and set(names) == {*payload, "manifest.json", "SHA256SUMS"}
           and set(checksums) == {*payload, "manifest.json"}, "Incomplete package inventory")
    hashes = {name: sha(output / name) for name in names}
    for name, expected in checksums.items():
        insist(hashes[name] == expected, "ZIP checksum differs: " + name)
    for name, entry in payload.items():
        insist(hashes[name] == entry["sha256"] and (output / name).stat().st_size == entry["bytes"],
               "Manifest file reference differs: " + name)
    return hashes, manifest


def verify_input(folder, manifest):
    descriptor = json.loads((folder / manifest["deformation"]["path"]).read_bytes())
    full = folder / descriptor["full"]["source"]["path"]
    loop = folder / descriptor["loop"]["source"]["path"]
    insist(sha(full) == SOURCE_SHA256 and full.stat().st_size == SOURCE_BYTES, "ZIP source differs from confirmed r9g")
    insist(sha(R9F) == R9F_SHA256, "Frozen r9f source has changed")
    track = json.loads(full.read_bytes())
    previous = json.loads(R9F.read_bytes())
    closed = json.loads(loop.read_bytes())
    insist(track["count"] == len(track["frames"]) == previous["count"] == len(previous["frames"]) == 661
           and track["fps"] == previous["fps"] == closed["fps"] == 120, "Unexpected source frame count or rate")
    metadata = set(track) | set(previous)
    insist(all(track.get(key) == previous.get(key) for key in metadata - {"name", "source", "frames"}),
           "Unexpected full-track metadata change")
    expected = [frame for start, end in WINDOWS for frame in range(start, end + 1)]
    changed = []
    rotations = {}
    root = 0
    for index, (new, old) in enumerate(zip(track["frames"], previous["frames"], strict=True)):
        insist(new["lock"] == old["lock"], f"Lock differs at f{index}")
        insist(set(new) == set(old) and set(new["q"]) == set(old["q"]), f"Pose layout differs at f{index}")
        if new != old:
            changed.append(index)
            insist(all(new[key] == old[key] for key in set(new) - {"p", "q"}), f"Unexpected pose field at f{index}")
        root += new["p"] != old["p"]
        for joint, rotation in new["q"].items():
            if rotation != old["q"][joint]:
                insist(joint in ROTATIONS, f"Unexpected rotation at f{index}: {joint}")
                rotations[joint] = rotations.get(joint, 0) + 1
    insist(changed == expected, "Unexpected full-track changed frames")
    info = closed["loop"]
    insist(closed["count"] == len(closed["frames"]) == info["period"] == 248
           and info["srcRange"] == [246, 493] and info["srcSha256"] == SOURCE_SHA256
           and info["seamSrcFrames"] == [493, 246], "Unexpected loop source binding")
    for i, frame in enumerate(closed["frames"]):
        insist(frame["lock"] == track["frames"][i+246]["lock"], f"Loop lock differs at f{i}")
    for i in (246, 493):
        insist(track["frames"][i] == previous["frames"][i], f"Loop's source endpoint f{i} changed")
    return {"r9gSha256": SOURCE_SHA256, "r9fSha256": R9F_SHA256, "sourceBytes": SOURCE_BYTES,
            "changedFrames": len(changed), "windows": WINDOWS, "changedRootPositions": root,
            "changedRotationsByJoint": rotations, "unchangedSourceEndpoints": [246, 493],
            "lockFlagsUnchanged": True, "loopSha256": sha(loop), "loopSourceRange": info["srcRange"]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--zip", required=True, type=Path)
    parser.add_argument("--work", required=True, type=Path, help="New directory for the unpacked delivery and report.")
    parser.add_argument("--frozen-r9f", action="store_true", help="Reproduce the same playback schedule on af-dev-r6-r1.")
    args = parser.parse_args()
    args.work.mkdir(parents=True)
    unpacked = args.work / PACKAGE_DIRECTORY
    package_id = "af-dev-r6-r1" if args.frozen_r9f else "af-dev-r6-r2"
    files, manifest = unpack_zip(args.zip, unpacked, package_id)
    descriptor = json.loads((unpacked / manifest["deformation"]["path"]).read_bytes())
    if args.frozen_r9f:
        frozen = unpacked / descriptor["full"]["source"]["path"]
        insist(sha(frozen) == R9F_SHA256, "Unexpected r9f source in frozen package")
        inputs = {"r9fSha256": R9F_SHA256}
    else:
        inputs = verify_input(unpacked, manifest)
    requested = set()
    with browser() as (page, base, version):
        origin = urlsplit(base).netloc

        def handle(route):
            url = urlsplit(route.request.url)
            if url.scheme != "http" or url.netloc != origin:
                route.abort()
                raise ValueError("Unexpected external browser request: " + url.geturl())
            prefix = f"/{PACKAGE_DIRECTORY}/"
            if not url.path.startswith(prefix):
                route.continue_()
                return
            name = url.path.removeprefix(prefix)
            insist(name in files, "Unmatched ZIP member request: " + name)
            requested.add(name)
            path = unpacked / name
            route.fulfill(path=str(path), content_type=MIME.get(path.suffix, "application/octet-stream"))

        page.route("**/*", handle)
        module = f"/{QA.parent.name}/qa/r9g-playback.mjs"
        result = page.evaluate("async ([path, baseline]) => (await import(path)).run({baseline})", [module, args.frozen_r9f])
    required = {manifest["deformation"]["path"], descriptor["entrypoint"]["path"], descriptor["model"]["path"],
                descriptor["appearance"]["surface"]["path"],
                *(descriptor[clip][field]["path"] for clip in ("full", "loop")
                  for field in ("source", "helperTrack", "helperData"))}
    insist(required.issubset(requested), "Browser skipped package resources: " + str(required - requested))
    result.update(browser=version, inputs=inputs,
                  zip={"bytes": args.zip.stat().st_size, "sha256": sha(args.zip), "members": len(files),
                       "manifestSha256": files["manifest.json"], "requests": {name: files[name] for name in sorted(requested)}},
                  referenceFiles={name: sha(R1 / name) for name in (
                      "round3/playback.mjs", "variants.mjs", "rig.mjs", "round3/r3/assets/coach-v4-candidate-r3.glb",
                      "round3/r3/assets/coach-v4-candidate-r3.rules.json", "round4/palm/runtime.mjs",
                      "round4/audit/vertex-check.mjs", "reference/toon-r5.js", "reference/crotchfix.js",
                      "reference/crotchfix-v31.js", "model/coach-v3r3.glb", "motion-contact.mjs")},
                  probeSha256=sha(QA / "r9g-playback.mjs"))
    report = args.work / "playback-report.json"
    save(report, result)
    compact = {clip: {k: group[k] for k in ("frames", "limits", "peakAuxiliaryTranslationMm", "pantsWorst", "pantsOutlineWorst", "loadedPalm")}
               for clip, group in result["groups"].items()}
    print(json.dumps({"passed": result["passed"], "report": str(report), "results": compact}, ensure_ascii=False))
    if not result["passed"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
