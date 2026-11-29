"""Measure the added offline asset payload at raw and ZIP-deflated sizes."""
import argparse
import hashlib
import io
import json
import subprocess
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE = HERE.parent
REPO = BASE.parents[1]
AF = "1d689bdc08c0a25b7baa1d9f4e918485f5351269:tools/v5/breaking/release/breaking-airflare-r9f.json"

def measure(files):
    sink = io.BytesIO()
    with zipfile.ZipFile(sink, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as out:
        for path, data in sorted(files.items()):
            out.writestr(path, data)
    return {"raw": sum(map(len, files.values())), "zip": len(sink.getvalue()),
            "files": {p: len(data) for p,data in sorted(files.items())}}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", required=True, type=Path)
    args = parser.parse_args()
    defs = json.loads(subprocess.check_output(["node", "--input-type=module", "-e",
        "import {variants} from './variants.mjs'; console.log(JSON.stringify(variants))"],cwd=BASE))
    track = subprocess.check_output(["git","show",AF],cwd=REPO)
    assert hashlib.sha256(track).hexdigest() == "5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351"
    shared = ["af-player.html","viewer.css","import-map.js","round3/player-page.mjs","round3/playback.mjs",
        "variants.mjs","rig.mjs","model/hair-v3r5.glb","reference/toon-r5.js",
        "reference/crotchfix.js","reference/crotchfix-v31.js"]
    common = {f:(BASE/f).read_bytes() for f in shared}
    common["round3/af-r9f.json"] = track
    for file in ("build/three.module.js", "examples/jsm/controls/OrbitControls.js",
                 "examples/jsm/loaders/GLTFLoader.js", "examples/jsm/utils/BufferGeometryUtils.js",
                 "examples/jsm/libs/meshopt_decoder.module.js"):
        name = "node_modules/three/" + file
        common[name] = (REPO/name).read_bytes()
    result = {"archive":"ZIP Deflate level 9, no APK signing or page alignment","modes":{}}
    for mode in ("layers","r2","r3"):
        if mode not in defs:
            continue
        variant = defs[mode]
        only = {variant[k]:(BASE/variant[k]).read_bytes() for k in ("model","runtime","rules","outline") if k in variant}
        if "outline" in variant:
            only["r2/toon-outline.mjs"] = (BASE/"r2/toon-outline.mjs").read_bytes()
        result["modes"][mode] = {"modelAndDriver": measure(only), "wholeDemo": measure(common|only)}
    base = result["modes"]["layers"]["modelAndDriver"]
    for values in result["modes"].values():
        values["existingSceneDelta"] = {k:values["modelAndDriver"][k]-base[k] for k in ("raw","zip")}
    args.out.parent.mkdir(parents=True,exist_ok=True)
    args.out.write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")

if __name__ == "__main__":
    main()
