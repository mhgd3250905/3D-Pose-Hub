"""Generate and audit the Flare r2 plan voice manifest without uploading it."""

from __future__ import annotations

import argparse
from hashlib import sha256
import json
from pathlib import Path, PurePosixPath
import re
import sys

from flare_plans_pack import write_pack


R1_VERSION = "flare-plan-voice-r1"
R1_SHA256 = "6c5d81a9b80e9565729ee003825b72b6a8c04ce44c57a6b9af5b3468b043c3f4"
VERSION = "flare-plan-voice-r2"
R1_PREFIX = f"pack/r2-v1/plan-voice/{R1_VERSION}/"
PREFIX = f"pack/r2-v1/plan-voice/{VERSION}/"
REPO = Path(__file__).resolve().parents[2]


def relative_clip(value):
    if (
        not isinstance(value, str)
        or not re.fullmatch(r"[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*\.m4a", value)
        or any(part in (".", "..") for part in value.split("/"))
    ):
        raise ValueError(f"Invalid .m4a relative path {value!r}")
    return value


def json_bytes(data):
    return (json.dumps(data, ensure_ascii=False, indent=1, allow_nan=False) + "\n").encode("utf-8")


def load_r1(root, voice):
    raw = (root / "plan-voice-manifest.json").read_bytes()
    if sha256(raw).hexdigest() != R1_SHA256:
        raise ValueError("Unexpected r1 manifest SHA-256")
    document = json.loads(raw)
    if (
        document["format"],
        document["version"],
        document["app"],
        document["objectPrefix"],
        document["voiceProfile"],
        document["standard"],
    ) != (
        "pose-hub-plan-voice@1",
        R1_VERSION,
        "flare",
        R1_PREFIX,
        voice.PROFILES["zh"],
        voice.STANDARD,
    ):
        raise ValueError("r1 manifest identity or Hub standard is different")
    lines = {
        PurePosixPath(relative_clip(line["file"])).stem: line
        for line in document["lines"]
    }
    if len(lines) != document["count"]:
        raise ValueError("Missing or duplicate r1 voice key")
    return lines


def load_requests(raw):
    document = json.loads(raw)
    lines = document.get("lines") if isinstance(document, dict) else None
    if not isinstance(lines, list) or not lines:
        raise ValueError("Voice requests must contain a non-empty lines array")
    keys = set()
    for line in lines:
        if not isinstance(line, dict) or set(line) - {"file", "text", "reuseKey"}:
            raise ValueError("Voice request contains unknown fields")
        path = relative_clip(line.get("file"))
        key = PurePosixPath(path).stem
        if key in keys:
            raise ValueError(f"Duplicate voice key {key}")
        keys.add(key)
        text = line.get("text")
        if not isinstance(text, str) or not text or text != text.strip():
            raise ValueError(f"{path}: missing voice text or untrimmed text")
        if "reuseKey" in line and (not isinstance(line["reuseKey"], str) or not line["reuseKey"]):
            raise ValueError(f"{path}: invalid r1 voice key")
    return lines


def reuse_clip(request, root, baseline):
    key = request["reuseKey"]
    line = baseline.get(key)
    if line is None:
        raise ValueError(f"{key}: unavailable in r1 manifest")
    if (
        request["text"] != line["text"]
        or line["objectKey"] != R1_PREFIX + line["file"]
        or line["format"] != "m4a"
        or line["audit"]["status"] != "passed"
        or line["audit"]["fails"]
    ):
        raise ValueError(f"{key}: r1 text, path, format or audit mismatch")
    raw = (root / "clips" / line["file"]).read_bytes()
    digest = sha256(raw).hexdigest()
    if len(raw) != line["bytes"] or digest != line["sha256"] or digest != line["aacSha256"]:
        raise ValueError(f"{key}: r1 clip bytes or checksum mismatch")
    return {**line, "file": request["file"]}


def intelligibility(text, clip):
    """Match the r1 rate and minimum speech checks."""
    chars = sum(1 for char in text if "\u4e00" <= char <= "\u9fff" or char.isalnum())
    audit = clip["audit"]
    speech = max(
        0.0,
        clip["ref"]["durationSeconds"] - ((audit.get("leadMs") or 0) + (audit.get("tailMs") or 0)) / 1000,
    )
    rate = chars / speech if speech > 0 else 0
    audit["charsPerSecond"], audit["speechSeconds"] = round(rate, 2), round(speech, 3)
    fails = list(audit["fails"])
    if speech < 0.4:
        fails.append(f"speech {speech:.2f}s too short")
    elif not 2.5 <= rate <= 8.5:
        fails.append(f"rate {rate:.1f} chars/s out of 2.5-8.5")
    audit["fails"] = fails
    audit["status"] = "failed" if fails else "passed"


def synthesize(text, work, voice):
    """Run the Hub voice pipeline with r1's punctuation variants."""
    stripped = text.rstrip("。.!！")
    variants = dict.fromkeys((text, stripped + "。", stripped + "…"))
    for candidate in variants:
        name = sha256(candidate.encode()).hexdigest() + ".m4a"
        path = work / "processed" / name
        clip = voice.make_clip(work, candidate, "zh", path)
        if candidate != text:
            clip["provenance"]["ttsInput"] = candidate
        intelligibility(text, clip)
        if clip["audit"]["status"] == "passed":
            return clip, path.read_bytes()
    raise ValueError(f"{text!r}: Hub voice audit failed: {clip['audit']['fails']}")


def receipt(path, relative, kind, content_type):
    raw = path.read_bytes()
    return {
        "id": None,
        "kind": kind,
        "path": relative,
        "objectKey": PREFIX + relative,
        "source": path.as_posix(),
        "bytes": len(raw),
        "sha256": sha256(raw).hexdigest(),
        "contentType": content_type,
    }


def build(requests, r1_run, out, work):
    sys.path.insert(0, str(REPO / "tools" / "action-package-v3"))
    import voice  # noqa: E402

    if any(path == r1_run or r1_run in path.parents for path in (out, work)):
        raise ValueError("r2 output and scratch must be outside the r1 run")
    raw = requests.read_bytes()
    lines = load_requests(raw)
    baseline = load_r1(r1_run, voice)
    reused = {
        row["file"]: reuse_clip(row, r1_run, baseline)
        for row in lines
        if "reuseKey" in row
    }
    # One job per text also avoids concurrent writes to Hub's TTS cache.
    texts = dict.fromkeys(row["text"] for row in lines if "reuseKey" not in row)
    synthesized = {}
    for text in texts:
        clip, data = synthesize(text, work, voice)
        synthesized[text] = (clip, data)
        print(f"Audited voice {len(synthesized)}/{len(texts)}", flush=True)

    result, uploads = [], []
    for row in lines:
        relative = row["file"]
        if relative in reused:
            result.append(reused[relative])
            continue
        clip, data = synthesized[row["text"]]
        path = out / relative
        write_pack(path, data)
        item = receipt(path, relative, "plan-voice", "audio/mp4")
        if item["sha256"] != clip["ref"]["sha256"] or item["bytes"] != clip["ref"]["bytes"]:
            raise ValueError(f"{relative}: copied voice bytes differ")
        result.append({
            "file": relative,
            "text": row["text"],
            "objectKey": item["objectKey"],
            "sha256": item["sha256"],
            "bytes": item["bytes"],
            "durationSeconds": clip["ref"]["durationSeconds"],
            "format": "m4a",
            "aacSha256": item["sha256"],
            "provenance": clip["provenance"],
            "audit": clip["audit"],
        })
        uploads.append(item)
    manifest = {
        "format": "pose-hub-plan-voice@1",
        "version": VERSION,
        "app": "flare",
        "objectPrefix": PREFIX,
        "sourceManifestSha256": sha256(raw).hexdigest(),
        "voiceProfile": voice.PROFILES["zh"],
        "standard": voice.STANDARD,
        "count": len(result),
        "lines": result,
    }
    manifest_path = out / "manifest.json"
    write_pack(manifest_path, json_bytes(manifest))
    uploads.append(receipt(manifest_path, manifest_path.name, "manifest", "application/json"))
    upload_path = work / "upload-voice.json"
    write_pack(upload_path, json_bytes(uploads))
    return {
        "manifest": manifest_path.as_posix(),
        "bytes": uploads[-1]["bytes"],
        "sha256": uploads[-1]["sha256"],
        "lines": len(result),
        "reused": len(reused),
        "synthesized": len(uploads) - 1,
        "pipelineAuditsPassed": len(result),
        "uploadList": upload_path.as_posix(),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for argument in ("requests", "r1-run", "out", "work"):
        parser.add_argument(f"--{argument}", type=Path, required=True)
    args = parser.parse_args()
    try:
        summary = build(*(p.resolve() for p in (args.requests, args.r1_run, args.out, args.work)))
    except (ValueError, OSError, RuntimeError) as exc:
        print(f"Flare voice build failed: {exc}", file=sys.stderr)
        return 1
    print(json.dumps(summary))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
