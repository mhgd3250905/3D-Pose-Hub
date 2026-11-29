"""Verify or rebuild the AF r6-r2 package from its two tracks and pinned r6-r1 assets."""

import argparse
import json
from pathlib import Path
import runpy
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT.with_name("af-dev-r6-r1")
BASE_COMMIT = "be1f8fa4660c8c44156dbbe66f711f6bf7ab14b6"
BASE_MANIFEST = "eb0b0e4ca3cd2acea73cb6959c74b7289ddd6bf767440b4b47ed4e57fe77c8b1"
PREFIX = "pack/r2-v1/media/breaking-airflare/r2-v39/af-dev-r6-r2/"
DESCRIPTOR = "af-r6-deformation.json"
RESOURCE_PATH = "runtime/resources.mjs"
TRACK_PATHS = ("source", "helperTrack", "helperData")
REVISIONS = {"full": ("r9g", "-r5"), "loop": ("r9g-loop-r1", "-loop-r1-r5")}

shared = runpy.run_path(str(BASE / "qa/build-package.py"))
digest, encode, record = (shared[key] for key in ("digest", "encode", "record"))


def build():
    base_manifest = (BASE / "manifest.json").read_bytes()
    if digest(base_manifest) != BASE_MANIFEST:
        raise ValueError("Frozen r6-r1 base manifest changed")
    manifest = json.loads(base_manifest)
    prior_files = {}
    for item in manifest["files"]:
        path = item["path"]
        data = (BASE / path).read_bytes()
        if item != record(path, data):
            raise ValueError(f"Frozen r6-r1 file changed: {path}")
        prior_files[path] = data
    desc = json.loads(prior_files[DESCRIPTOR])
    diff = manifest["differencesFromR5"]
    r5_bytes = (BASE.with_name("af-dev-r5-r1") / diff["descriptorPath"]).read_bytes()
    if digest(r5_bytes) != diff["descriptorSha256"]:
        raise ValueError("Frozen r5 descriptor changed")
    r5_desc = json.loads(r5_bytes)
    old_tracks = {desc[kind][key]["path"] for kind in REVISIONS for key in TRACK_PATHS}
    reused = sorted(set(prior_files) - old_tracks - {DESCRIPTOR, RESOURCE_PATH, "integration.md"})
    payload = {path: prior_files[path] for path in reused}
    payload["integration.md"] = (ROOT / "integration.md").read_bytes()
    resources = prior_files[RESOURCE_PATH]
    if resources.count(b"breaking-airflare-r9f-r5.") != 2:
        raise ValueError("Unexpected default source references")
    payload[RESOURCE_PATH] = resources.replace(b"breaking-airflare-r9f-r5.", b"breaking-airflare-r9g-r5.")

    desc["version"] = ROOT.name
    for kind, (revision, suffix) in REVISIONS.items():
        section = desc[kind]
        section["revision"] = revision
        stem = "assets/breaking-airflare-r9g" + suffix
        for key, extension in zip(TRACK_PATHS, ("source.json", "helper.json", "helper.bin"), strict=True):
            path = f"{stem}.{extension}"
            payload[path] = (ROOT / path).read_bytes()
            section[key] = record(path, payload[path])
        helper = json.loads(payload[section["helperTrack"]["path"]])
        if (helper["sourceSha256"] != section["source"]["sha256"] or helper["frames"] != section["frames"] or
                helper["fps"] != section["fps"] or helper["modelSha256"] != desc["model"]["sha256"] or
                helper["orderSha256"] != desc["skeleton"]["helperOrderSha256"] or
                any(helper["file"][k] != section["helperData"][k] for k in ("path", "bytes", "sha256"))):
            raise ValueError(f"Source/helper mismatch: {kind}")
    desc["runtimeModules"] = [record(ref["path"], payload[ref["path"]]) for ref in desc["runtimeModules"]]
    payload[DESCRIPTOR] = encode(desc)
    descriptor = record(DESCRIPTOR, payload[DESCRIPTOR])
    refs = [descriptor] + [record(path, data) for path, data in sorted(payload.items()) if path != DESCRIPTOR]
    r5_modules = {r["path"]: r for r in r5_desc["runtimeModules"]}
    r6_modules = {r["path"]: r for r in desc["runtimeModules"]}
    del diff["helperTrackReuse"]
    diff.update(versionTo=ROOT.name,
                unchangedTopLevelFields=sorted(k for k, value in r5_desc.items() if desc.get(k) == value),
                changedTopLevelFields=sorted(k for k, value in r5_desc.items() if desc.get(k) != value),
                updatedRuntimeModules=sorted(k for k in r5_modules.keys() & r6_modules.keys() if r5_modules[k] != r6_modules[k]),
                reusedBaseAssets=[k for k in diff["reusedBaseAssets"] if k in reused],
                rebakedHelperTracks={k: {n: desc[k][n]["sha256"] for n in TRACK_PATHS} for k in REVISIONS})
    manifest.update(id=ROOT.name, deformation=descriptor, files=refs, payloadBytes=sum(x["bytes"] for x in refs),
                    differencesFromR6R1=dict(base=BASE.name, commit=BASE_COMMIT, manifestSha256=BASE_MANIFEST,
                                           reusedPayloadPaths=reused, changedRuntimeModules=[RESOURCE_PATH]))
    manifest["catalogSource"]["role"] = "Inherited r6-r1 catalog-format reference"
    manifest["reader"]["includedReader"] = ROOT.name
    manifest["publication"].update(proposedObjectKeyPrefix=PREFIX, baseUrlAfterUpload="https://media.uuugk.win/"+PREFIX)
    manifest["catalogExample"].update(
        usage="For later verified deployment, replace the full and closed-loop sources with the exact bytes in this descriptor together with motionTrack.deformation. Preserve segments and frameMap.",
        addition=dict(motionTrack=dict(deformation=dict(descriptor,
            path=PREFIX.removeprefix("pack/r2-v1/")+DESCRIPTOR,
            downloadUrl="https://media.uuugk.win/"+PREFIX+DESCRIPTOR, status="ready"))))
    manifest["selection"]["measurement"] = "Inherited r6 appearance baseline. r9g AF WebView performance has not been measured."
    payload["manifest.json"] = encode(manifest)
    payload["SHA256SUMS"] = "".join(f"{digest(data)}  {path}\n" for path, data in sorted(payload.items())).encode("utf-8")
    return payload


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    parser.add_argument("--zip", type=Path)
    parser.add_argument("--receipt", type=Path)
    args = parser.parse_args()
    if args.receipt and not args.zip:
        parser.error("--receipt requires --zip")
    payload = build()
    for name, expected in payload.items():
        path = ROOT / name
        if args.write and (not path.is_file() or path.read_bytes() != expected):
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(expected)
        elif path.read_bytes() != expected:
            raise ValueError(f"Package file drifted: {name}")
    actual = {p.relative_to(ROOT).as_posix() for folder in ("assets", "runtime") for p in (ROOT / folder).rglob("*") if p.is_file()}
    if actual != {k for k in payload if k.startswith(("assets/", "runtime/"))}:
        raise ValueError("Unexpected assets or runtime files")
    if not args.zip:
        print(f"{len(payload)} delivery files verified")
        return
    with ZipFile(args.zip, "x", compression=ZIP_DEFLATED, compresslevel=9) as archive:
        for name, data in sorted(payload.items()):
            info = ZipInfo(name, (2026, 11, 30, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(args.zip) as archive:
        if archive.namelist() != sorted(payload) or any(archive.read(name) != data for name, data in payload.items()):
            raise ValueError("ZIP readback differs")
    data = args.zip.read_bytes()
    receipt = dict(file=args.zip.name, bytes=len(data), sha256=digest(data), files=len(payload),
                   manifestSha256=digest(payload["manifest.json"]), hashListSha256=digest(payload["SHA256SUMS"]))
    if args.receipt:
        args.receipt.write_bytes(encode(receipt))
    print(json.dumps(receipt))


if __name__ == "__main__":
    main()
