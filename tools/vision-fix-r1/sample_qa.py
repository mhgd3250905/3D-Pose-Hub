"""Build the vision-fix-r1 contact sheet and publish its two-file QA tree."""
import hashlib
import json
import re
import subprocess
import tempfile
from fractions import Fraction
from pathlib import Path

from PIL import Image, ImageDraw


QA_BRANCH = "qa/vision-fix-r1-samples"
QA_REF = "refs/heads/" + QA_BRANCH
SCHEMA = "pose-hub-vision-fix-r1-sample-qa@1"
CELL = 200
LABEL_WIDTH = 240
HEADER = 30
ARTIFACTS = ("overview.jpg", "qa.json")


def sample_row(video, action, image, row):
    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
        "stream=width,height,nb_frames,avg_frame_rate", "-of", "json", str(video),
    ])
    stream, = json.loads(probe)["streams"]
    frames = int(stream["nb_frames"])
    if (stream["width"], stream["height"]) != (720, 720) or frames < 3 or Fraction(stream["avg_frame_rate"]) != 30:
        raise ValueError(f"{action}: expected a 720x720, 30 fps sample, got {stream}")
    indices = [0, frames // 2, frames - 1]
    select = "+".join(f"eq(n\\,{index})" for index in indices)
    pixels = subprocess.check_output([
        "ffmpeg", "-nostdin", "-v", "error", "-xerror", "-i", str(video), "-map", "0:v:0",
        "-vf", f"select={select},scale={CELL}:{CELL}", "-fps_mode", "passthrough",
        "-pix_fmt", "rgb24", "-f", "rawvideo", "-",
    ])
    stride = CELL * CELL * 3
    if len(pixels) != stride * 3:
        raise ValueError(f"{action}: failed to decode first, middle and last frames")
    y = HEADER + row * CELL
    draw = ImageDraw.Draw(image)
    draw.text((5, y + 12), action, fill="black")
    draw.text((5, y + 36), f"{frames} frames / 30 fps", fill="black")
    for column in range(3):
        start = column * stride
        tile = Image.frombytes("RGB", (CELL, CELL), pixels[start:start + stride])
        image.paste(tile, (LABEL_WIDTH + column * CELL, y))
    return {"id": action, "frames": frames, "shownFrames": indices}


def remote_tip(repo):
    lookup = subprocess.run(["git", "ls-remote", "--exit-code", "--heads", "origin", QA_REF],
                            cwd=repo, stdout=subprocess.PIPE)
    if lookup.returncode == 2:
        return None
    lookup.check_returncode()
    oid, ref = lookup.stdout.decode("ascii").strip().split()
    if ref != QA_REF or not re.fullmatch(r"[0-9a-f]{40,64}", oid):
        raise RuntimeError("Unexpected QA reference")
    return oid


def publish_qa(repo: Path, run: Path, ids: list[str], report: dict) -> str:
    if len(ids) != 21 or len(set(ids)) != 21 or any(not re.fullmatch(r"[A-Za-z0-9_-]+", i) for i in ids):
        raise ValueError("Expected exactly 21 distinct action IDs")
    qa = run / "_qa"
    qa.mkdir(exist_ok=True)
    image = Image.new("RGB", (LABEL_WIDTH + 3 * CELL, HEADER + len(ids) * CELL), "white")
    draw = ImageDraw.Draw(image)
    for i, label in enumerate(("First", "Middle", "Last")):
        draw.text((LABEL_WIDTH + i * CELL + 6, 7), label, fill="black")
    samples = [sample_row(run / "samples" / f"{action}.720.mp4", action, image, row)
               for row, action in enumerate(ids)]
    with tempfile.TemporaryDirectory(dir=qa) as tmp:
        overview = Path(tmp) / ARTIFACTS[0]
        image.save(overview, quality=88)
        with Image.open(overview) as check:
            if check.format != "JPEG" or check.size != image.size:
                raise RuntimeError("Unexpected overview dimensions or encoding")
            check.verify()
        document = {**report, "sampleQaSchema": SCHEMA, "sampleFrames": samples,
                    "overview": {"width": image.width, "height": image.height,
                                 "sha256": hashlib.sha256(overview.read_bytes()).hexdigest()}}
        (Path(tmp) / "qa.json").write_bytes((json.dumps(document, indent=2, ensure_ascii=False,
                                                        sort_keys=True) + "\n").encode("utf-8"))
        for name in ARTIFACTS:
            (Path(tmp) / name).replace(qa / name)

    def git(*args, data=None):
        return subprocess.check_output(["git", *args], cwd=repo, input=data).decode().strip()

    tip = remote_tip(repo)
    if tip:
        git("fetch", "--no-tags", "--no-write-fetch-head", "origin", QA_REF)
        # An isolated QA history has no merges and every commit has exactly the same
        # two report paths and schema. A matching tip alone cannot prove isolation.
        for commit in git("rev-list", tip).splitlines():
            metadata = git("cat-file", "-p", commit).split("\n\n", 1)[0].splitlines()
            parents = [line[7:] for line in metadata if line.startswith("parent ")]
            if len(parents) > 1 or (parents and git("cat-file", "-t", parents[0]) != "commit"):
                raise RuntimeError("QA branch history is incompatible")
            entries = git("ls-tree", commit).splitlines()
            if len(entries) != 2 or [line.split("\t")[-1] for line in entries] != list(ARTIFACTS) or any(
                    not line.startswith("100644 blob ") for line in entries):
                raise RuntimeError("QA branch contains unrelated files")
            old_report = json.loads(git("show", f"{commit}:qa.json"))
            if old_report.get("sampleQaSchema") != SCHEMA:
                raise RuntimeError("QA branch contains an unrelated report")
        if parents:
            raise RuntimeError("Cannot verify isolated root in a shallow checkout")
    entries = []
    for name in ARTIFACTS:
        blob = git("hash-object", "-w", "--stdin", data=(qa / name).read_bytes())
        entries.append(f"100644 blob {blob}\t{name}\n")
    tree = git("mktree", data="".join(entries).encode("ascii"))
    if remote_tip(repo) != tip:
        raise RuntimeError("Remote QA branch changed during preparation")
    if tip and git("rev-parse", f"{tip}^{{tree}}") == tree:
        return tip
    parent_args = ["-p", tip] if tip else []
    commit = git("commit-tree", tree, *parent_args, "-m", "Publish vision-fix-r1 sample QA")
    git("push", "origin", f"{commit}:{QA_REF}")
    if remote_tip(repo) != commit:
        raise RuntimeError("Remote QA commit could not be verified")
    return commit
