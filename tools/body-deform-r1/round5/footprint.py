"""Count verified helper tracks, the shared solver, and optional first-install dependencies."""
from hashlib import sha256
import json
from pathlib import Path


root = Path(__file__).resolve().parent
body = root.parent
catalog = json.loads((root / "catalog-size.json").read_bytes())
runtime = [
    root / f for f in (
        "compact-track.mjs", "compact.mjs", "v31/runtime.mjs", "v31/shader.mjs", "v31/history.mjs", "v31/precision.mjs",
        "r7/runtime.mjs", "r7/solver.wasm", "r7/topology.bin", "r7/topology.json",
    )
]
decoder = body.parents[1] / "node_modules/three/examples/jsm/libs/zstddec.module.js"
model = body / "round3/r3/assets/coach-v4-candidate-r3.glb"
outline = body / "round3/r3/assets/toon-r5-outline.bin"
reference = body / "reference/crotchfix-v31.js"


def item(path):
    data = path.read_bytes()
    return {"file": path.relative_to(body.parents[1]).as_posix(), "bytes": len(data),
            "sha256": sha256(data).hexdigest()}


if __name__ == "__main__":
    bundle = [item(f) for f in runtime]
    extras = [item(f) for f in (model, outline, reference, decoder)]
    shared = sum(f["bytes"] for f in bundle)
    total = catalog["totalBytes"]
    report = {
        "actionCount": catalog["actions"], "actionFilesBytes": total,
        "sharedRound5": bundle, "sharedRound5Bytes": shared,
        "optionalFirstInstall": extras,
        "ifRound4ModelAndDependenciesAreCached": total + shared,
        "ifModelOutlineV31AndDecoderAreAdditional": total + shared + sum(f["bytes"] for f in extras),
        "basis": "Uncompressed asset/source bytes. Shared Three.js, common character scene, hair, and original motion tracks already in host.",
    }
    (root / "footprint.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf8", newline="\n")
    for key, value in report.items():
        if isinstance(value, int):
            print(key, value)
