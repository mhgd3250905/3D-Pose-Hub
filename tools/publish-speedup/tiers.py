#!/usr/bin/env python3
"""SDK preflight tiers for Pose-Hub pack publishes: which SDK checks how many clips at which card step.

Tiers (what the SDK preflight test downloads and byte-checks; the catalogue itself is always fully parsed and diffed):
  full     every new clip (r2-v46: 3488)
  sample   per new action `per_action` clip(s) + `extra` more, chosen by a fixed seed (r2-v46 defaults: 248 + 64 = 312)
  catalog  no clip download; catalogue parse / field diff / clip descriptors only

Default plan (`plan_for`), r2-v46 terms:
  local     (E, files on disk)   every SDK  full     (disk reads; minutes)
  candidate (G, first online)    full SDK   full     the one complete online byte check of the release
                                 others     sample
  online    (H / I, per channel) full SDK   sample   seed "<pack>:<channel>" so dev and beta draw different clips
                                 others     catalog  (clip bytes do not depend on the SDK; verified at G + pverify)
  force_full=True (--full)       every SDK  full     at every step

The selection is deterministic and identical in Python (here) and Dart (preflight_kit.dart): a clip's score is
sha256("<seed>\\n<path>") as hex; per action the lowest-scoring `per_action` clips are taken, then the `extra`
lowest-scoring of all remaining clips. `sample_digest` = sha256 of the selected paths, sorted, joined by "\\n".
The preflight test prints sampleCount / sampleDigest and `check_voice_line` compares them with what Python expects
from the local catalogue, so a log cannot claim a sample it did not check.
"""
from __future__ import annotations

from hashlib import sha256
import json
from pathlib import Path

TIERS = ("full", "sample", "catalog")
STEPS = ("local", "candidate", "online")
DEFAULT_PER_ACTION = 1
DEFAULT_EXTRA = 64


def score(seed: str, path: str) -> str:
    return sha256(f"{seed}\n{path}".encode("utf-8")).hexdigest()


def sample_paths(clips_by_action, seed: str, per_action: int = DEFAULT_PER_ACTION, extra: int = DEFAULT_EXTRA):
    """clips_by_action: ordered mapping action id -> list of clip paths. Returns the selected paths (sorted)."""
    chosen = set()
    rest = []
    for _aid, paths in clips_by_action.items():
        ranked = sorted(paths, key=lambda p: (score(seed, p), p))
        chosen.update(ranked[:per_action])
        rest.extend(ranked[per_action:])
    rest.sort(key=lambda p: (score(seed, p), p))
    chosen.update(rest[:max(0, extra)])
    return sorted(chosen)


def sample_digest(paths) -> str:
    return sha256("\n".join(sorted(paths)).encode("utf-8")).hexdigest()


def new_clips(catalog: dict, new_ids) -> dict:
    """action id -> voice file paths of the given actions, in catalogue order (what the Dart test iterates)."""
    new_ids = set(new_ids)
    out = {}
    for a in catalog["actions"]:
        if a["id"] in new_ids:
            out[a["id"]] = [f["path"] for f in (a.get("voice") or {}).get("files", [])]
    return out


def expected(catalog_path, new_ids, tier, seed, per_action=DEFAULT_PER_ACTION, extra=DEFAULT_EXTRA):
    """What a log of `tier` must report for this catalogue: {count, digest}."""
    catalog = json.loads(Path(catalog_path).read_bytes()) if not isinstance(catalog_path, dict) else catalog_path
    clips = new_clips(catalog, new_ids)
    allp = [p for ps in clips.values() for p in ps]
    if tier == "full":
        return {"count": len(allp), "digest": sample_digest(allp)}
    if tier == "sample":
        sel = sample_paths(clips, seed, per_action, extra)
        return {"count": len(sel), "digest": sample_digest(sel)}
    if tier == "catalog":
        return {"count": 0, "digest": sample_digest([])}
    raise ValueError(f"未知预检档位 {tier}")


def plan_for(step: str, sdk_label: str, full_sdk: str, force_full: bool = False, others_online: str = "catalog") -> str:
    if step not in STEPS:
        raise ValueError(f"step 只能是 {STEPS}")
    if others_online not in TIERS:
        raise ValueError(f"others_online 只能是 {TIERS}")
    if force_full or step == "local":
        return "full"
    if step == "candidate":
        return "full" if sdk_label == full_sdk else "sample"
    return "sample" if sdk_label == full_sdk else others_online


def seed_for(pack: str, step: str, channel: str | None) -> str:
    return f"{pack}:{step if step != 'online' else channel}"


def check_voice_line(row: dict, tier: str, want: dict, total_clips: int):
    """Problems in one P<nn>_PREFLIGHT line's voice fields for `tier` (empty list = ok).

    Expects the kit fields: voiceTier, voiceCheckedCount, voiceCheckedOk, voiceDescriptors, sampleDigest
    (the legacy `voiceChecked` stays "all" / "sample" / "catalog" for old verdict scripts).
    """
    probs = []
    if row.get("voiceTier") != tier:
        probs.append(f"voiceTier = {row.get('voiceTier')!r}（应 {tier!r}）")
    if row.get("voiceDescriptors") != total_clips:
        probs.append(f"voiceDescriptors = {row.get('voiceDescriptors')!r}（应 {total_clips}）")
    if row.get("voiceCheckedCount") != want["count"]:
        probs.append(f"voiceCheckedCount = {row.get('voiceCheckedCount')!r}（应 {want['count']}）")
    if row.get("voiceCheckedOk") != want["count"]:
        probs.append(f"voiceCheckedOk = {row.get('voiceCheckedOk')!r}（应 {want['count']}）")
    if row.get("sampleDigest") != want["digest"]:
        probs.append(f"sampleDigest 与本地目录算出的不同（{str(row.get('sampleDigest'))[:12]} ≠ {want['digest'][:12]}）")
    return probs
