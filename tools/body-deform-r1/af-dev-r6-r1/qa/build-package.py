"""Rebuild the AF dev r6 descriptors, checksum list and deterministic delivery ZIP.

Run in the PoseHub source checkout. The ZIP itself has no dependency on this builder.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
R5 = ROOT.with_name("af-dev-r5-r1")
ROUND6 = ROOT.with_name("round6")
SOURCE = "8fe59d660404e5eff05f1ab649bdb7fc4ba0dbad"
AF_SOURCE = "8835a6197a07ee4daceea259b6b15ef6b18438da"
PREFIX = "pack/r2-v1/media/breaking-airflare/r2-v37/af-dev-r6-r1/"
DESC = "af-r6-deformation.json"
R5_MANIFEST_HASH = "dba7590aeea9ad112f3c899d28f54e655328a7fc946d39fa1f758dafbba9e9cf"
MIME = {".json": "application/json", ".md": "text/markdown", ".txt": "text/plain",
        ".bin": "application/octet-stream", ".wasm": "application/wasm", ".glb": "model/gltf-binary",
        ".zst": "application/zstd", ".mjs": "text/javascript", ".js": "text/javascript"}


def digest(data):
    return sha256(data).hexdigest()


def encode(value):
    return (json.dumps(value, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def record(path, data):
    name = Path(path).name
    media_type = MIME.get(Path(name).suffix.lower())
    if media_type is None:
        if "license" not in name.lower():
            raise ValueError("Missing content type for " + path)
        media_type = "text/plain"
    return dict(path=path, bytes=len(data), sha256=digest(data), assetName=name, contentType=media_type)


def build():
    previous_bytes = (R5/"manifest.json").read_bytes()
    if digest(previous_bytes) != R5_MANIFEST_HASH:
        raise ValueError("Unexpected R5 base manifest")
    previous = json.loads(previous_bytes)
    previous_descriptor_bytes = (R5/previous["deformation"]["path"]).read_bytes()
    if digest(previous_descriptor_bytes) != previous["deformation"]["sha256"]:
        raise ValueError("Unexpected R5 base descriptor")
    previous_descriptor = json.loads(previous_descriptor_bytes)
    files = [ROOT/"integration.md"]
    for folder in ("assets", "runtime"):
        files.extend(sorted(p for p in (ROOT/folder).rglob("*") if p.is_file()))
    payload = {p.relative_to(ROOT).as_posix(): p.read_bytes() for p in files}
    refs = {name: record(name, data) for name, data in payload.items()}
    for item in previous["files"]:
        if item["path"].startswith("assets/") and item != refs.get(item["path"]):
            raise ValueError("R5 asset has changed: " + item["path"])
    modules = [r for k,r in refs.items() if k.startswith("runtime/") and k.endswith((".js",".mjs"))]
    appearance = dict(format="posehub.optional-appearance/1", id="candidate-r6", installExport="installR6",
                      surface=refs["assets/af-r6-surface.zst"], layout=refs["runtime/appearance/surface-layout.mjs"],
                      shader=refs["runtime/appearance/surface-shader.mjs"], installer=refs["runtime/appearance/install.mjs"],
                      decoder=refs["runtime/vendor/zstddec.module.js"])
    frozen = json.loads((ROUND6/"model/candidate-r6.json").read_bytes())
    pinned = {Path(x["path"]).name: x["sha256"] for x in frozen["additionalRuntimeFiles"]}
    for key, source in (("surface","candidate-r6.surface.zst"), ("layout","surface-layout.mjs"), ("shader","surface-shader.mjs")):
        if appearance[key]["sha256"] != pinned[source]:
            raise ValueError("Appearance differs from frozen candidate: "+key)
    if appearance["decoder"]["sha256"] != frozen["existingLibraryImport"]["sha256"]:
        raise ValueError("Wrong R6 decoder")
    entry = refs["runtime/index.mjs"]
    desc = dict(previous_descriptor, version=ROOT.name, entrypoint=entry, runtimeModules=modules, appearance=appearance)
    payload[DESC] = encode(desc)
    descriptor = record(DESC,payload[DESC])
    all_refs = [descriptor, *refs.values()]
    old_modules = {r["path"]:r for r in previous_descriptor["runtimeModules"]}
    new_modules = {r["path"]:r for r in modules}
    catalog_ref = dict(descriptor, path=PREFIX.removeprefix("pack/r2-v1/")+DESC,
                       downloadUrl="https://media.uuugk.win/"+PREFIX+DESC, status="ready")
    m = dict(previous)
    m.update(id=ROOT.name, sourceCommit=SOURCE,
             reader=dict(previous["reader"], includedReader=ROOT.name, appearanceCapability=appearance["format"],
                         afIntegrationBase=AF_SOURCE),
             publication=dict(previous["publication"], proposedObjectKeyPrefix=PREFIX, baseUrlAfterUpload="https://media.uuugk.win/"+PREFIX),
             catalogExample=dict(actionId=previous["actionId"],
                 usage="For a future verified AF dev pack, merge only motionTrack.deformation. Preserve the full and closed-loop source, segments and frameMap.",
                 addition=dict(motionTrack=dict(deformation=catalog_ref))), deformation=descriptor,
             differencesFromR5=dict(base=previous["id"], descriptorPath=previous["deformation"]["path"],
                 descriptorSha256=previous["deformation"]["sha256"], formatUnchanged=desc["format"],
                 versionFrom=previous_descriptor["version"], versionTo=desc["version"],
                 unchangedTopLevelFields=sorted(k for k,v in previous_descriptor.items() if desc.get(k)==v),
                 changedTopLevelFields=sorted(k for k,v in previous_descriptor.items() if desc.get(k)!=v),
                 addedTopLevelFields=sorted(desc.keys()-previous_descriptor.keys()),
                 addedRuntimeModules=sorted(new_modules.keys()-old_modules.keys()),
                 updatedRuntimeModules=sorted(k for k in new_modules.keys()&old_modules.keys() if new_modules[k]!=old_modules[k]),
                 removedRuntimeModules=sorted(old_modules.keys()-new_modules.keys()),
                 reusedBaseAssets=sorted(k for k in refs if k.startswith("assets/") and k!=appearance["surface"]["path"]),
                 helperTrackReuse={k:{n:desc[k][n]["sha256"] for n in ("source","helperTrack","helperData")} for k in ("full","loop")},
                 appearanceInstallation="createAFPlayback applies candidate-r6 automatically. The R5 AF app at the integration base uses a locally bundled adapter; see integration.md.",
                 guide="integration.md"),
             selection=dict(scope="AF dev package handoff", sourceCandidate="candidate-r6",
                 strictRedmiP95Passed=False, r5P95Ns=16760384, r6P95Ns=16761846,
                 measurement="Source candidate, matched Redmi Chrome test at sourceCommit. AF WebView requires its own acceptance."),
             files=all_refs, payloadBytes=sum(r["bytes"] for r in all_refs),
             checksums="SHA256SUMS covers every listed payload plus manifest.json. The checksum file is not self-hashed.")
    payload["manifest.json"] = encode(m)
    payload["SHA256SUMS"] = "".join(f"{digest(data)}  {path}\n" for path,data in sorted(payload.items())).encode("utf-8")
    return payload


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Write the three generated package metadata files")
    parser.add_argument("--zip", type=Path, help="Write a new ZIP in an existing output directory")
    parser.add_argument("--receipt", type=Path, help="Output a ZIP receipt for the source checkout")
    args=parser.parse_args()
    if args.receipt and not args.zip:
        parser.error("--receipt requires --zip")
    payload=build()
    for name in (DESC, "manifest.json", "SHA256SUMS"):
        path=ROOT/name
        if args.write:
            path.write_bytes(payload[name])
        elif path.read_bytes()!=payload[name]:
            raise ValueError("Package metadata has drifted: "+name)
    if args.zip:
        with ZipFile(args.zip,"x",compression=ZIP_DEFLATED,compresslevel=9) as archive:
            for name,data in sorted(payload.items()):
                info=ZipInfo(name,(2026,11,29,0,0,0))
                info.create_system=3
                info.external_attr=0o100644<<16
                archive.writestr(info,data,compress_type=ZIP_DEFLATED,compresslevel=9)
        with ZipFile(args.zip) as archive:
            if archive.namelist()!=sorted(payload) or any(archive.read(k)!=v for k,v in payload.items()):
                raise ValueError("ZIP readback differs")
        data=args.zip.read_bytes()
        receipt=dict(file=args.zip.name,bytes=len(data),sha256=digest(data),files=len(payload),
                     manifestSha256=digest(payload["manifest.json"]),hashListSha256=digest(payload["SHA256SUMS"]))
        if args.receipt:
            args.receipt.write_bytes(encode(receipt))
        print(json.dumps(receipt))
    else:
        print(f"{len(payload)} delivery files verified")


if __name__=="__main__":
    main()
