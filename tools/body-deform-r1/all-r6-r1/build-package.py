"""Assemble all-r6-r1 using the per-action baked receipts and the pinned AF R6 files."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import runpy
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

TOOLS = Path(__file__).resolve().parent
BASE = TOOLS.with_name("af-dev-r6-r2")
BASE_MANIFEST = "38ca3ba89bd494108eef797a80064fba8740a93dcdebddd9046e94bd7dae6254"
BASE_COMMIT = "98a97b50a9d7adef74fabad79be85beff3f44766"
CATALOG_SHA = "9623cbfb7a639c65654f340b1011c88ae73670c234859f4247ac5cf6a77715be"
PACKAGE = "all-r6-r1"
AF = "breaking-airflare"
SHARED = "media/_shared/r2-v40/r6/"
ADAPTER = SHARED + "runtime/all-r6.mjs"
PREFIX = "pack/r2-v1/"
TRACK_FILES = {"source": "source.json", "helperTrack": "helper.json", "helperData": "helper.bin"}
record = runpy.run_path(str(BASE.with_name("af-dev-r6-r1") / "qa/build-package.py"))["record"]


def read(path):
    return json.loads(path.read_bytes())


def encode(obj):
    return (json.dumps(obj, ensure_ascii=False, indent=2) + "\n").encode()


def write_stable(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        if path.read_bytes() != data:
            raise ValueError(f"Existing file differs: {path}")
    else:
        with path.open("xb") as handle:
            handle.write(data)


def support_v5_outline(data):
    frozen = b"    changed(changed(shader,'vW = toonW;', ''),', olW);', ', olW*'+pressure+');');"
    compatible = b"""    changed(changed(shader,'vW = toonW;', ''),
      shader.includes('float width = olW;') ? ', width);' : ', olW);',
      shader.includes('float width = olW;') ? ', width*'+pressure+');' : ', olW*'+pressure+');');"""
    if data.count(frozen) != 1:
        raise ValueError("Pinned AF outline shader template differs")
    return data.replace(frozen, compatible)


def preserve_v5_outline_hook(data):
    frozen = b"    undo.push(()=>{mesh.material = original; owned.dispose();});"
    compatible = b"""    const beforeRender=mesh.onBeforeRender;
    const kneeInk=Object.hasOwn(original.defines ?? {}, 'TORSO_KNEE_INK');
    if (kneeInk) {
      mesh.onBeforeRender = function (...args) {
        beforeRender.apply(this, args);
        owned.uniformsNeedUpdate = true;
      };
    }
    undo.push(()=>{
      if (kneeInk) mesh.onBeforeRender=beforeRender;
      mesh.material=original;
      owned.dispose();
    });"""
    if data.count(frozen) != 1:
        raise ValueError("Pinned AF appearance installer template differs")
    return data.replace(frozen, compatible)


def shared_files(package):
    raw = (BASE / "manifest.json").read_bytes()
    if sha256(raw).hexdigest() != BASE_MANIFEST:
        raise ValueError("AF manifest differs from the approved delivery")
    base = json.loads(raw)
    descriptor = read(BASE / base["deformation"]["path"])
    omit = {descriptor[clip][key]["path"] for clip in ("full", "loop") for key in TRACK_FILES}
    refs = {}
    for old in base["files"]:
        path = old["path"]
        if path in omit or not path.startswith(("assets/", "runtime/")):
            continue
        data = (BASE / path).read_bytes()
        if record(path, data) != old:
            raise ValueError(f"AF base asset differs: {path}")
        if path == "runtime/appearance/surface-shader.mjs":
            data = support_v5_outline(data)
        if path == "runtime/appearance/install.mjs":
            data = preserve_v5_outline_hook(data)
        refs[path] = record(SHARED + path, data)
        write_stable(package / refs[path]["path"], data)
    data = (TOOLS / "all-r6.mjs").read_bytes()
    refs["runtime/all-r6.mjs"] = record(ADAPTER, data)
    write_stable(package / ADAPTER, data)
    return base, descriptor, refs


def remap(value, shared):
    if isinstance(value, dict):
        if {"path", "bytes", "sha256"} <= value.keys():
            return shared[value["path"]]
        return {key: remap(item, shared) for key, item in value.items()}
    if isinstance(value, list):
        return [remap(item, shared) for item in value]
    return value


def track_section(package, prefix, row, source_revision, model, order):
    stem = row["stem"]
    paths = {key: f"{prefix}{stem}.{suffix}" for key, suffix in TRACK_FILES.items()}
    refs = {key: record(path, (package / path).read_bytes()) for key, path in paths.items()}
    helper = read(package / paths["helperTrack"])
    source = read(package / paths["source"])
    if (refs["source"]["sha256"] != row["sourceSha256"] or refs["helperData"]["sha256"] != row["helperSha256"] or
            helper["sourceSha256"] != refs["source"]["sha256"] or helper["modelSha256"] != model["sha256"] or
            helper["orderSha256"] != order or helper["file"]["decodedSha256"] != row["decodedSha256"] or
            source["fps"] != row["fps"] or source["count"] != row["frames"] or source["id"] != row["id"] or
            any(helper["file"][key] != refs["helperData"][key] for key in ("path", "bytes", "sha256"))):
        raise ValueError(f"Inconsistent track receipt: {row['id']} {stem}")
    return dict(revision=source_revision, fps=row["fps"], frames=row["frames"],
                durationSeconds=round(row["frames"] / row["fps"], 4), **refs)


def assemble(catalog_path, source_index_path, package):
    raw = catalog_path.read_bytes()
    if sha256(raw).hexdigest() != CATALOG_SHA:
        raise ValueError("Expected the verified r2-v39 catalog")
    catalog = json.loads(raw)
    source_index = read(source_index_path)
    if source_index["catalog"]["sha256"] != CATALOG_SHA:
        raise ValueError("Source index/catalog mismatch")
    provenance = {item["id"]: item for item in source_index["sources"]}
    if len(provenance) != len(source_index["sources"]):
        raise ValueError("Duplicate source provenance")
    receipt = read(package / "bake-receipt.json")
    baked = {(row["id"], row["stem"]): row for row in receipt["baked"]}
    if len(baked) != len(receipt["baked"]):
        raise ValueError("Duplicate helper receipts")
    issues = {row["id"]: row["reason"] for row in receipt["exceptions"]}
    base, template, shared = shared_files(package)
    common = {key: remap(template[key], shared) for key in (
        "three", "skeleton", "model", "hair", "outline", "runtimeModules", "appearance")}
    common["entrypoint"] = shared["runtime/all-r6.mjs"]
    common["runtimeModules"] = [*common["runtimeModules"], common["entrypoint"]]
    refs = list(shared.values())
    actions = []
    for action in catalog["actions"]:
        action_id = action["id"]
        prefix = f"media/{action_id}/r2-v40/r6/"
        published = action.get("motionTrack") or {}
        source_info = provenance.get(action_id)
        revision = published.get("revision") or action.get("sourceRevision") or action["revision"]
        row = dict(id=action_id, sourceRevision=revision, mediaRevision=action.get("mediaRevision"),
                   proposedObjectKeyPrefix=PREFIX + prefix)
        actions.append(row)
        if (action_id, "track") not in baked:
            row.update(status="blocked", reason=source_index["failures"].get(action_id, issues.get(action_id, "Source pose unavailable")))
            continue
        if not source_info:
            raise ValueError(f"Missing provenance for {action_id}")
        layers = "af-r7+v3.1" if action_id == AF else "off"
        descriptor = dict(format=template["format"], version=PACKAGE, actionId=action_id,
                          scope="offline render candidate", pathBase="packageRoot", pantsLayers=layers, **common)
        descriptor["full"] = track_section(package, prefix, baked.pop((action_id, "track")), revision,
                                           descriptor["model"], common["skeleton"]["helperOrderSha256"])
        if descriptor["full"]["source"]["sha256"] != source_info["full"]["track"]["sha256"]:
            raise ValueError(f"Normalized source receipt differs for {action_id}")
        source_info["full"]["track"] = descriptor["full"]["source"]
        refs.extend(descriptor["full"][key] for key in TRACK_FILES)
        controls = source_info["full"].get("sceneControls")
        if controls:
            original_path = f"controls/{action_id}.v5-controls.json"
            if controls["path"] != original_path:
                raise ValueError(f"Unexpected per-frame controls path for {action_id}")
            data = (source_index_path.parent / original_path).read_bytes()
            parsed = json.loads(data)
            if (len(data) != controls["bytes"] or sha256(data).hexdigest() != controls["sha256"] or
                    parsed["id"] != action_id or parsed["count"] != descriptor["full"]["frames"] or
                    parsed["fps"] != descriptor["full"]["fps"]):
                raise ValueError(f"Unexpected per-frame controls for {action_id}")
            control_path = prefix + "track.v5-controls.json"
            descriptor["full"]["sceneControls"] = record(control_path, data)
            source_info["full"]["sceneControls"] = descriptor["full"]["sceneControls"]
            refs.append(descriptor["full"]["sceneControls"])
            write_stable(package / control_path, data)
        if action_id == AF:
            for key in ("topology", "solver"):
                descriptor[key] = remap(template[key], shared)
            descriptor["full"]["laps"] = template["full"]["laps"]
            loop = dict(template["loop"], **track_section(package, prefix, baked.pop((action_id, "loop")),
                        published["loop"]["revision"], descriptor["model"], common["skeleton"]["helperOrderSha256"]))
            descriptor["loop"] = loop
            if loop["source"]["sha256"] != source_info["loop"]["track"]["sha256"]:
                raise ValueError("Normalized AF loop receipt differs")
            source_info["loop"]["track"] = loop["source"]
            refs.extend(loop[key] for key in TRACK_FILES)
            for key in ("full", "loop"):
                expected = published if key == "full" else published["loop"]
                if descriptor[key]["source"]["sha256"] != expected["sha256"]:
                    raise ValueError(f"AF {key} differs from r2-v39")
        path = prefix + "deformation.json"
        data = encode(descriptor)
        ref = record(path, data)
        row.update(status="baked", frames=descriptor["full"]["frames"], fps=descriptor["full"]["fps"],
                   pantsLayers=layers, deformation=ref, source=descriptor["full"]["source"],
                   sourceKind=source_info["full"]["kind"])
        if action_id in issues:
            row["reason"] = issues[action_id]
        refs.append(ref)
        write_stable(package / path, data)
    if baked:
        raise ValueError("Helper receipt includes tracks outside r2-v39")

    source_data = encode(source_index)
    source_index_ref = record("source-index.json", source_data)
    write_stable(package / source_index_ref["path"], source_data)
    refs.append(source_index_ref)
    refs.sort(key=lambda ref: ref["path"])
    if len({ref["path"] for ref in refs}) != len(refs):
        raise ValueError("Duplicate payload path")
    manifest = dict(format=base["format"], id=PACKAGE, scope="offline render candidate", sourceCommit=BASE_COMMIT,
                    catalogSource=dict(pack="r2-v39", sha256=CATALOG_SHA, bytes=len(raw),
                                       url="https://media.uuugk.win/pack/r2-v39/catalog.json"),
                    reader=dict(includedReader=PACKAGE, capability=template["format"], three="0.170.0",
                                appearanceCapability=template["appearance"]["format"], entrypoint=common["entrypoint"]),
                    publication=dict(state="proposal-only", objectKeyBase=PREFIX,
                                     proposedObjectKeyPrefix=PREFIX + "media/<id>/r2-v40/r6/",
                                     sharedObjectKeyPrefix=PREFIX + SHARED),
                    expectedActions=len(actions), bakedActions=sum(row["status"] == "baked" for row in actions),
                    actions=actions, sourceIndex=source_index_ref, files=refs, payloadBytes=sum(ref["bytes"] for ref in refs),
                    checksums="SHA256SUMS covers every listed payload plus manifest.json. The checksum file is not self-hashed.")
    data = encode(manifest)
    write_stable(package / "manifest.json", data)
    checksum_rows = {ref["path"]: ref["sha256"] for ref in refs}
    checksum_rows["manifest.json"] = sha256(data).hexdigest()
    write_stable(package / "SHA256SUMS", "".join(f"{sha}  {path}\n" for path, sha in sorted(checksum_rows.items())).encode())
    return manifest, sorted([*checksum_rows, "SHA256SUMS"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--catalog", type=Path, required=True)
    parser.add_argument("--sources", type=Path, required=True)
    parser.add_argument("--package", type=Path, required=True)
    parser.add_argument("--zip", type=Path)
    args = parser.parse_args()
    manifest, paths = assemble(args.catalog, args.sources, args.package)
    if args.zip:
        with ZipFile(args.zip, "x", compression=ZIP_DEFLATED, compresslevel=9) as archive:
            for path in paths:
                info = ZipInfo(path, (2026, 11, 30, 0, 0, 0))
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                archive.writestr(info, (args.package / path).read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
        with ZipFile(args.zip) as archive:
            if archive.namelist() != paths or any(archive.read(path) != (args.package / path).read_bytes() for path in paths):
                raise ValueError("ZIP readback differs")
    print(f"{manifest['bakedActions']}/{manifest['expectedActions']} actions, {len(paths)} package files")


if __name__ == "__main__":
    main()
