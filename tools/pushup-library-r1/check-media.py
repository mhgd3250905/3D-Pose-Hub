"""Measure the delivered movies against each action's source and full-cycle pose record."""
import argparse
import hashlib
import json
import math
import subprocess
from pathlib import Path


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def check_movie(path, *, alpha):
    command = ["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0",
               "-show_entries", "stream=width,height,codec_name,avg_frame_rate,nb_read_frames:stream_tags=alpha_mode",
               "-of", "json", str(path)]
    stream, = json.loads(subprocess.check_output(command))["streams"]
    assert (stream["width"], stream["height"], stream["avg_frame_rate"], int(stream["nb_read_frames"])) == (720, 720, "30/1", 240), path
    assert stream["codec_name"] == ("vp9" if alpha else "h264"), path
    if alpha:
        plane = subprocess.check_output(["ffmpeg", "-v", "error", "-nostdin", "-c:v", "libvpx-vp9",
                 "-i", str(path), "-vf", "alphaextract", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "gray", "-"])
        assert len(plane) == 720 * 720 and min(plane) == 0 and max(plane) == 255, path


def measure(repo, root, aid):
    master = root / "masters" / aid
    m = load(master / "layer-manifest.json")
    pkg = load(root / "packages" / aid / "package.json")
    definition = load(root / "packages" / aid / "definition.json")
    assert definition["id"] == pkg["actionId"] == m["actionId"] == aid
    recipe = repo / "catalog/production/pushup-library-r1/recipes" / (aid + ".json")
    assert digest(recipe) == m["recipe"]["sha256"] == digest(master / "recipe.snapshot.json"), aid
    assert digest(repo / definition["text"]["path"]) == definition["text"]["sha256"], aid
    assert not m["pageErrors"] and m["complete"] and pkg["framesUsed"] == m["loopFrames"] == 240
    frames = m["frames"]
    assert [f["frame"] for f in frames] == list(range(241)), aid
    assert frames[-1]["endpoint"] and m["fps"] == 30 and m["size"] == 1080
    for f in frames:
        image = f["files"]["v5-toon/body"]
        assert digest(root / image["path"]) == image["sha256"], (aid, f["frame"])
    skin = pkg["skins"]["v5-toon"]
    for movie, alpha in [(skin["themes"][t]["video"], False) for t in ("light", "dark")] + [(skin["transparentLoop"], True)]:
        path = root / movie["path"]
        assert digest(path) == movie["sha256"], path
        check_movie(path, alpha=alpha)
    summary = m["v5"]["summary"]
    evidence = m["pushupRender"]["meshEvidence"]
    assert any({"leftHand", "rightHand"} <= set(x["handBones"]) for x in evidence)
    pose = load(master / "v5-pose.json")["frames"]
    angles = {key: [round(fn(frame["angV5"][key] for frame in pose), 1) for fn in (min, max)] for key in ("leftElbow", "rightElbow")}
    start, end = frames[0]["solvedJoints"], frames[-1]["solvedJoints"]
    loop_error = max(math.dist(pos, end[key]) for key, pos in start.items()) * 1000
    return {"id": aid, "nameZh": definition["definition"]["name"]["zh"], "frames": 240, "fps": 30,
            "movies": 3, "transparentAlphaDecoded": True, "coverFrame": pkg["keyframes"]["peak"],
            "elbowRangeDeg": angles, "loopEndpointJointGapMm": round(loop_error, 3),
            "maxV5JointTransferError": summary["maxPosErr"], "edgeAlphaFrames": summary["shadow"]["edgeAlphaFrames"],
            "solverWarningFrames": sum(bool(f["warn"]) for f in frames),
            "visibleHandBones": ["leftHand", "rightHand"], "recipeSha256": m["recipe"]["sha256"]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--ids", nargs="+")
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    repo = Path(__file__).resolve().parents[2]
    family = load(repo / "catalog/production/pushup-library-r1/family.json")
    ids = args.ids or [aid for group in family["groups"] for aid in group["newIds"]]
    result = [measure(repo, args.root, aid) for aid in ids]
    report = {"actions": result, "count": len(result), "videos": 3 * len(result)}
    if args.out:
        args.out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for item in result:
        print(item["id"], item["elbowRangeDeg"], "endpoint mm", item["loopEndpointJointGapMm"],
              "edge frames", item["edgeAlphaFrames"], "warnings", item["solverWarningFrames"])


if __name__ == "__main__":
    main()
