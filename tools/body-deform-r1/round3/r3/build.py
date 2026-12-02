"""Build the paired wrist helpers from the frozen, losslessly decoded V3R3 GLB."""
import argparse
import hashlib
import json
import runpy
import struct
import sys
from pathlib import Path

import numpy as np


HERE = Path(__file__).resolve().parent
# R2 owns the GLB accessor reader/writer and the layout-preserving compactor.
r2 = runpy.run_path(str(HERE.parents[1] / "r2" / "build.py"))
shared = r2["shared"]
compact = r2["compact"]
DECODED = "f06037411184b833b0cd579b04408f61a89a4793f8f21820f9dbce48d2a97344"
START, END, STEPS = -.046, .050, 16
STEM = "coach-v4-candidate-r3"


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write_json(path, obj):
    path.write_text(json.dumps(obj, indent=2) + "\n", encoding="utf8", newline="\n")


def add_chain(doc, skin, original_nodes, names, bind, inverse, expanded_inverse, side):
    forearm, hand = (names.index(side + part) for part in ("Forearm", "Hand"))
    offset = bind[hand] - bind[forearm]
    axis = offset / np.linalg.norm(offset)
    stations = np.empty((STEPS + 1, 2), dtype=int)
    helpers = []
    for station in range(STEPS + 1):
        for source in (0, 1):
            if station == 0 and source == 0:
                stations[station, source] = forearm
                continue
            if station == STEPS and source == 1:
                stations[station, source] = hand
                continue
            name = f"{side}WristR3_{station:02d}_{source}"
            node = len(doc["nodes"])
            doc["nodes"].append(dict(name=name, translation=offset.tolist()))
            doc["nodes"][original_nodes[forearm]].setdefault("children", []).append(node)
            stations[station, source] = len(skin["joints"])
            skin["joints"].append(node)
            expanded_inverse.append(inverse[hand].copy())
            helpers.append(dict(name=name, station=station/STEPS, legacyHand=bool(source)))
    rule = dict(source=side+"Forearm", target=side+"Hand", axis=axis.tolist(),
                intervalM=[START, END], helpers=helpers)
    return (forearm, hand, axis, stations), rule


def weight_primitive(mesh, attrs, chains, bind, scale, shift):
    old_joints = mesh.read(attrs["JOINTS_0"])
    old_weights = mesh.read(attrs["WEIGHTS_0"])
    pos = np.maximum(-1, mesh.read(attrs["POSITION"]).astype("f8")/32767) * scale + shift
    joints, weights = old_joints.copy(), old_weights.copy()
    affected = np.zeros(len(pos), dtype=bool)
    for forearm, hand, axis, stations in chains:
        meters = (pos - bind[hand]) @ axis
        forearm_weight = np.where(old_joints == forearm, old_weights, 0).sum(axis=1)
        hand_weight = np.where(old_joints == hand, old_weights, 0).sum(axis=1)
        pure = forearm_weight + hand_weight == 255
        ids = np.flatnonzero((meters > START) & (meters < END) & pure)
        station = np.clip((meters[ids] - START)/(END - START), 0, 1) * STEPS
        low = np.minimum(np.floor(station).astype(int), STEPS - 1)
        high_weight = np.rint(255 * (station - low)).astype(int)
        original_hand = hand_weight[ids].astype(int)
        # Preserve both integer sums exactly: the upper spatial station and
        # the artist's original hand influence. Four cells suffice for both.
        high_hand = np.rint(high_weight * original_hand / 255).astype(int)
        low_hand = original_hand - high_hand
        weights[ids] = np.column_stack((255-high_weight-low_hand, low_hand, high_weight-high_hand, high_hand))
        joints[ids] = np.column_stack((stations[low, 0], stations[low, 1],
                                       stations[low+1, 0], stations[low+1, 1]))
        joints[ids] = np.where(weights[ids] > 0, joints[ids], 0)
        affected[ids] = True
    if affected.any():
        attrs["JOINTS_0"] = mesh.attribute(joints, "VEC4", 5121, 34962)
        attrs["WEIGHTS_0"] = mesh.attribute(weights, "VEC4", 5121, 34962)
        mesh.accessors[attrs["WEIGHTS_0"]]["normalized"] = True
    return int(affected.sum()), int(np.any((joints != old_joints) | (weights != old_weights), axis=1).sum())


def build(decoded, output_dir):
    output_dir.mkdir(parents=True, exist_ok=True)
    model = output_dir / (STEM + ".glb")
    rules_path = output_dir / (STEM + ".rules.json")
    receipt = output_dir / (STEM + ".build.json")
    if any(path.exists() for path in (model, rules_path, receipt)):
        raise FileExistsError("Use an empty output directory")
    if digest(decoded) != DECODED:
        raise ValueError("Unexpected decoded model fingerprint")
    mesh = shared.MeshFile(decoded)
    doc = mesh.doc
    if doc["asset"]["extras"]["sourceSha256"] != shared.SOURCE:
        raise ValueError("Unexpected source fingerprint")
    mesh.views = doc["bufferViews"].copy()
    mesh.accessors = doc["accessors"].copy()
    mesh.out = bytearray(mesh.source)
    skin = doc["skins"][0]
    original_nodes = skin["joints"].copy()
    names = [doc["nodes"][i]["name"] for i in original_nodes]
    bind = np.array([doc["nodes"][i]["translation"] for i in original_nodes])
    inverse = mesh.read(skin["inverseBindMatrices"]).reshape(-1, 4, 4).transpose(0, 2, 1)
    expanded_inverse = list(inverse)
    scale = inverse[0, 0, 0]
    shift = inverse[0, :3, 3] + bind[0]
    root = len(doc["nodes"])
    doc["nodes"].append(dict(name="CoachRigRoot", children=original_nodes.copy()))
    roots = doc["scenes"][0]["nodes"]
    doc["scenes"][0]["nodes"] = [root] + [i for i in roots if i not in original_nodes]
    skin["skeleton"] = root

    rules = dict(schema="posehub.wrist-strip/3", sourceSha256=shared.SOURCE,
                 volume=dict(gain=.018, twistDegrees=[30, 100]),
                 proximal=dict(baseM=-.034, twistDegrees=[95, 145], swingDegrees=[30, 65]),
                 palm=dict(endM=.020, twistDegrees=[30, 85]),
                 gentle=dict(twistDegrees=[30, 85], swingDegrees=[40, 70]), chains=[])
    chains = []
    for side in ("left", "right"):
        chain, rule = add_chain(doc, skin, original_nodes, names, bind, inverse, expanded_inverse, side)
        chains.append(chain)
        rules["chains"].append(rule)
    changed, selected = {}, {}
    for i, prim in enumerate(doc["meshes"][0]["primitives"]):
        selected[i], changed[i] = weight_primitive(mesh, prim["attributes"], chains, bind, scale, shift)

    matrices = np.array(expanded_inverse).transpose(0, 2, 1).reshape(-1, 16)
    skin["inverseBindMatrices"] = mesh.attribute(matrices, "MAT4", 5126)
    doc.update(bufferViews=mesh.views, accessors=mesh.accessors, buffers=[dict(byteLength=len(mesh.out))])
    binary = compact(doc, mesh.out)
    raw = shared.pad(json.dumps(doc, separators=(",", ":")).encode(), b" ")
    with model.open("xb") as out:
        out.write(struct.pack("<4sIIII", b"glTF", 2, 28+len(raw)+len(binary), len(raw), 0x4e4f534a))
        out.write(raw)
        out.write(struct.pack("<I4s", len(binary), b"BIN\0"))
        out.write(binary)
    write_json(rules_path, rules)
    write_json(receipt, dict(modelSha256=digest(model), rulesSha256=digest(rules_path),
        runtimeSha256=digest(HERE/"runtime.mjs"), inputSha256=shared.SOURCE, decodedSha256=DECODED,
        verticesInWristStripByPrimitive=selected, changedVertexAttributesByPrimitive=changed,
        baseBones=len(names), addedBones=len(expanded_inverse)-len(names), addedVertices=0,
        triangles=263299, morphTargets=0))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("decoded", type=Path)
    parser.add_argument("outdir", type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
    build(args.decoded, args.outdir)
