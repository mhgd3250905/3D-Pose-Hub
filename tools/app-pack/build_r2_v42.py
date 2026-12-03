#!/usr/bin/env python3
"""Build the voice-only r2-v42 append plan from r2-v41 and audited v3 manifests."""

import argparse
from copy import deepcopy
from hashlib import sha256
import json
from math import isfinite
from pathlib import Path
import re

from catalog_pointer import default_published_at, published_at, validate_catalog_pointer

ROOT = Path(__file__).resolve().parents[2]
PREV = "r2-v41"
PACK = "r2-v42"
SOURCE = "fc0c299621b10b5a1752c44bcdc3f6115f931bcc"
BASE_CATALOG = {"bytes": 6735415, "sha256": "79ef6c70c9f80ec6d2674178b2a7b6e03d5b628e949e44e563b948c34a9aec31"}
ADDED_ACTIONS = 28
ADDED_CLIPS = 364
LANGUAGES = ("zh", "en")
PROFILES = {
    "zh": {"voice": "zh-CN-XiaoxiaoNeural", "rate": "+6%"},
    "en": {"voice": "en-US-JennyNeural", "rate": "+4%"},
}
STANDARD = {"lufsTarget": -16, "lufsTolerance": 1, "truePeakMaxDbtp": -1, "codec": "aac",
            "sampleRate": 44100, "channels": 1, "bitrateKbps": 64}
BASE_ROLES = {"name": "intro", "primaryCue": "intro", "phase.start": "phase", "phase.peak": "phase", "phase.end": "phase"}
SECTIONS = (("set", "set"), ("reminders", "rem"), ("steps", "step"))
CATALOG_OBJECTS = ("catalog.json", "catalog/catalog.json", "report.json", "voice-receipts.json")
VOICE_FIELDS = {"voice", "voiceGuide"}
DISTRIBUTION_FIELDS = {"version", "note", "voiceFiles", "voiceBytes", "pendingVoiceIds"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def receipt(data):
    return {"bytes": len(data), "sha256": sha256(data).hexdigest()}


def dump(value):
    return (json.dumps(value, ensure_ascii=False, indent=1) + "\n").encode("utf-8")


def normal_path(name):
    return name.replace("\\", "/")


def without(value, fields):
    return {key: item for key, item in value.items() if key not in fields}


def compiled_guide(action, text, common):
    guide = deepcopy(text["voiceGuide"])
    aid = action["id"]
    require(guide == action["voiceGuide"] and guide["status"] == "script-only", f"{aid}: main and baseline guide differ")
    guide["status"] = "ready"
    if guide.get("phaseCues") == "none":
        # The SDK recognizes first-2-reps; without phase cue marks there is no phase speech.
        require(all(not phase.get("cue") for phase in text["training"]["phases"]),
                f"{aid}: phase cues would become active")
        guide["phaseCues"] = "first-2-reps"
    lines = {}
    for section, short in SECTIONS:
        for index, item in enumerate(guide.get(section, [])):
            if isinstance(item, dict) and "key" not in item:
                require(all(item.get(lang) for lang in LANGUAGES), f"{aid}: incomplete custom {section} line {index}")
                clip = f"g.{short}.{index}"
                item["clipId"] = clip
                lines[clip] = {lang: item[lang] for lang in LANGUAGES}
    keys = {item for sequence in guide.get("afterSet", {}).values() for item in sequence}
    for section in ("set", "reminders", "steps", "before"):
        for item in guide.get(section, []):
            if isinstance(item, str):
                keys.add(item)
            elif "key" in item:
                keys.add(item["key"])
    if guide.get("count"):
        require(guide["count"]["key"] == "n.{rep}", f"{aid}: unexpected count speech")
        keys.update(f"n.{rep}" for rep in range(1, text["defaultDose"]["reps"] + 1))
    for lang in LANGUAGES:
        missing = keys - common[lang]
        require(not missing, f"{aid}/{lang}: missing shared clips {sorted(missing)}")
    return guide, lines


def read_manifest(path, aid, kind, lines):
    raw = path.read_bytes()
    manifest = json.loads(raw)
    expected_format = {"base": "pose-hub-voice@3", "guide": "pose-hub-voice-guide-clips@1"}[kind]
    require(manifest["actionId"] == aid and manifest["format"] == expected_format, f"{aid}: wrong {kind} manifest")
    require(manifest["status"] == "technical-passed" and manifest["summary"]["auditFailed"] == [],
            f"{aid}: {kind} technical audit failed")
    require(manifest["voiceProfile"] == PROFILES, f"{aid}: unexpected {kind} voice profile")
    require(all(manifest["standard"].get(key) == val for key, val in STANDARD.items()),
            f"{aid}: {kind} voice processing standard differs")
    require(set(manifest["lines"]) == set(LANGUAGES)
            and all(set(manifest["lines"][lang]) == lines.keys() for lang in LANGUAGES)
            and manifest["summary"]["clips"] == len(LANGUAGES) * len(lines),
            f"{aid}: {kind} manifest has missing or extra clips")
    ref = {"path": f"packages/{aid}/{path.name}", "sha256": receipt(raw)["sha256"], "status": manifest["status"]}
    return manifest, ref


def checked_clip(voice_root, aid, lang, clip, line, expected, prefix, base_url):
    label = f"{aid}/{lang}/{clip}"
    expected_role = BASE_ROLES.get(clip, "guide")
    require(line["text"] == expected and line["role"] == expected_role, f"{label}: spoken text or role differs")
    audit = line["audit"]
    require(audit["status"] == "passed" and audit["fails"] == []
            and -17 <= audit["lufs"] <= -15 and audit["truePeak"] <= -1,
            f"{label}: audio technical audit failed")
    provenance = line["provenance"]
    profile = PROFILES[lang]
    require(all(provenance[key] == value for key, value in profile.items()), f"{label}: voice or rate differs")
    tts_input = provenance.get("ttsInput", expected)
    trim = " .,!?:;…。！？：；，"
    require(tts_input.rstrip(trim) == expected.rstrip(trim), f"{label}: synthesis input changes words")
    tts_fingerprint = sha256(f"{profile['voice']}|{profile['rate']}|{tts_input}".encode()).hexdigest()
    require(provenance["ttsFingerprint"] == tts_fingerprint
            and re.fullmatch("[0-9a-f]{64}", provenance["rawSha256"]),
            f"{label}: synthesis provenance differs")
    source = f"packages/{aid}/voice/{lang}/{clip}.m4a"
    ref = line["ref"]
    require(normal_path(ref["path"]) == source, f"{label}: clip source path differs")
    path = (voice_root / source).resolve()
    require(path.is_relative_to(voice_root), f"{label}: clip outside voice root")
    data = path.read_bytes()
    fingerprint = receipt(data)
    duration = ref["durationSeconds"]
    require(all(ref[key] == value for key, value in fingerprint.items())
            and bool(data) and isfinite(duration) and duration > 0,
            f"{label}: validated audio bytes, hash or duration differ")
    relative = f"voice/{aid}/{PACK}/{lang}/{clip}.m4a"
    descriptor = {"language": lang, "clipId": clip, "role": expected_role, "path": relative, "sourcePath": source,
                  **fingerprint, "durationSeconds": duration, "assetName": f"{clip}.m4a",
                  "downloadUrl": base_url + relative, "contentType": "audio/mp4", "text": expected}
    plan = {"id": aid, "kind": "voice", "language": lang, "clipId": clip, "path": relative,
            "objectKey": prefix + relative, "contentType": "audio/mp4", **fingerprint, "inCatalog": True}
    return descriptor, plan, data


def convert_action(action, voice_root, common, prefix, base_url):
    aid = action["id"]
    text_path = f"catalog/production/v3-text/{aid}.json"
    text_raw = (ROOT / text_path).read_bytes()
    text = json.loads(text_raw)
    text_sha = receipt(text_raw)["sha256"]
    require(text["id"] == aid and action["rhythm"]["executionSource"]["sha256"] == text_sha,
            f"{aid}: main text differs from the pinned source")
    guide, guide_lines = compiled_guide(action, text, common)
    base_lines = {"name": text["name"], "primaryCue": next(item["text"] for item in text["cues"] if item["primary"]),
                  **{f"phase.{phase}": text["phases"][phase] for phase in ("start", "peak", "end")}}
    package = voice_root / "packages" / aid
    definition_raw = (package / "definition.json").read_bytes()
    definition = json.loads(definition_raw)
    require(definition["id"] == aid and definition["voiceScript"] == base_lines
            and normal_path(definition["text"]["path"]) == text_path
            and definition["text"]["sha256"] == text_sha,
            f"{aid}: generated definition differs from main")
    recipe = definition["recipe"]
    spec = action["source"]["spec"]
    require(normal_path(recipe["path"]) == action["recipe"]["path"] and recipe["sha256"] == action["recipe"]["sha256"]
            and normal_path(recipe["spec"]) == spec["path"] and recipe["specSha256Lf"] == spec["sha256"],
            f"{aid}: generated definition recipe or spec differs from the baseline")
    rhythm = definition["rhythm"]
    cues = rhythm["cuePoints"]
    require(rhythm["durationSeconds"] == action["rhythm"]["durationSeconds"]
            and rhythm["fps"] == action["rhythm"]["fps"] and cues["sampled"] is False
            and 0 <= cues["start"] <= cues["peak"] <= cues["end"] <= rhythm["durationSeconds"] + .001,
            f"{aid}: spec-derived cue points differ from baseline rhythm")
    base, base_ref = read_manifest(package / "voice-manifest.json", aid, "base", base_lines)
    custom, custom_ref = read_manifest(package / "voice-guide-manifest.json", aid, "guide", guide_lines)
    require(base["definitionSha256"] == receipt(definition_raw)["sha256"] and base["cuePoints"] == cues,
            f"{aid}: base voice manifest does not match the definition")
    require(normal_path(custom["text"]["path"]) == text_path and custom["text"]["sha256"] == text_sha,
            f"{aid}: guide voice manifest does not match main")
    entries = []
    for lang in LANGUAGES:
        for manifest, lines in ((base, base_lines), (custom, guide_lines)):
            for clip, line in lines.items():
                source = manifest["lines"][lang][clip]
                entries.append(checked_clip(voice_root, aid, lang, clip, source, line[lang], prefix, base_url))
    voice = {"status": "ready", "sourceBatch": voice_root.name, "revision": PACK,
             "sourceManifest": base_ref, "guideManifest": custom_ref, "manualListening": "pending",
             "files": [entry[0] for entry in entries]}
    return {**action, "voice": voice, "voiceGuide": guide}, entries, len(base["summary"].get("scheduleEarly", []))


def voice_totals(catalog):
    files = catalog["voiceCommon"]["files"] + [
        f for action in catalog["actions"] for f in (action.get("voice") or {}).get("files", [])
    ]
    paths = {f["path"] for f in files}
    require(len(paths) == len(files), "Duplicate shared or action voice paths")
    return len(files), sum(f["bytes"] for f in files), paths


def build(base, voice_root, out, stamp):
    require(not out.exists(), f"Output already exists: {out}")
    previous_raw = (base / "catalog.json").read_bytes()
    require(receipt(previous_raw) == BASE_CATALOG, f"{PREV} catalog bytes differ")
    previous = json.loads(previous_raw)
    distribution = previous["mediaDistribution"]
    require(previous["pack"] == PREV and len(previous["actions"]) == 328, "Unexpected baseline catalog")
    semantic_raw = (base / "catalog/catalog.json").read_bytes()
    require(receipt(semantic_raw) == {key: previous["semanticCatalog"][key] for key in ("bytes", "sha256")},
            f"{PREV} semantic catalog bytes differ")
    ids = sorted(distribution["pendingVoiceIds"])
    expected = set(ids)
    actual = {action["id"] for action in previous["actions"]
              if action.get("availableForTraining") and (action.get("voice") or {}).get("status") != "ready"}
    require(len(ids) == len(expected) == ADDED_ACTIONS and actual == expected,
            f"{PREV} pending trainable voice set differs")
    common = {lang: {item["key"] for item in previous["voiceCommon"]["files"] if item["language"] == lang}
              for lang in LANGUAGES}
    voices = []
    actions = []
    schedule_early = 0
    for action in previous["actions"]:
        if action["id"] in expected:
            require(action["voice"] == {"status": "pending-voice", "revision": PREV, "files": []},
                    f"{action['id']}: unexpected baseline audio")
            filled, entries, early = convert_action(action, voice_root, common,
                                                     distribution["objectKeyPrefix"], distribution["baseUrl"])
            voices.extend(entries)
            schedule_early += early
            actions.append(filled)
        else:
            actions.append(action)
    require(all(without(old, VOICE_FIELDS) == without(new, VOICE_FIELDS) if old["id"] in expected else old == new
                for old, new in zip(previous["actions"], actions, strict=True)), "Nonvoice catalog fields changed")
    entries = [entry[1] for entry in voices]
    require(len(entries) == ADDED_CLIPS, f"Expected {ADDED_CLIPS} new clips, got {len(entries)}")
    diff_bytes = sum(item["bytes"] for item in entries)
    old_files, old_bytes, old_paths = voice_totals(previous)
    require((old_files, old_bytes) == (distribution["voiceFiles"], distribution["voiceBytes"]),
            f"{PREV} voice counters differ")
    new_paths = {entry["path"] for entry in entries}
    require(len(new_paths) == len(entries) and not old_paths & new_paths, "Voice plan contains a reused object path")
    updated_distribution = {**distribution, "version": f"posehub-app-pack-{PACK}", "voiceFiles": old_files + len(entries),
                            "voiceBytes": old_bytes + diff_bytes, "pendingVoiceIds": [],
                            "note": f"{PACK} 在 {PREV} 基础上补齐 28 项动作的中英音频，画面、训练文案和共享音频沿用上版。"}
    require(without(updated_distribution, DISTRIBUTION_FIELDS) == without(distribution, DISTRIBUTION_FIELDS),
            "Nonvoice media distribution fields changed")
    catalog = {**previous, "pack": PACK, "id": f"app-pack-{PACK}", "previousPack": PREV, "sourceCommit": SOURCE,
               "actions": actions, "mediaDistribution": updated_distribution}
    total_files, total_bytes, _ = voice_totals(catalog)
    require((total_files, total_bytes) == (updated_distribution["voiceFiles"], updated_distribution["voiceBytes"]),
            "Final catalog voice counters differ")
    catalog_raw = dump(catalog)
    cat = receipt(catalog_raw)
    before = base / "pointer-preview.json"
    if not before.is_file():
        before = base / "channels" / "stable.after.json"
    pointer = json.loads(before.read_bytes())
    validate_catalog_pointer(pointer)
    require(pointer["pack"] == PREV and pointer["catalog_sha256"] == BASE_CATALOG["sha256"]
            and pointer["catalog_bytes"] == BASE_CATALOG["bytes"], f"{PREV} pointer differs from the baseline")
    pointer.update(pack=PACK, catalog=f"https://media.uuugk.win/pack/{PACK}/catalog.json",
                   catalog_sha256=cat["sha256"], catalog_bytes=cat["bytes"], published_at=stamp)
    validate_catalog_pointer(pointer)
    report = {
        "pack": PACK, "from": PREV, "sourceCommit": SOURCE, "fromCatalogSha256": BASE_CATALOG["sha256"], "catalog": cat,
        "semanticCatalog": previous["semanticCatalog"], "actions": len(actions), "voiceActions": ids,
        "untouched": len(actions) - len(ids), "newVoiceObjects": len(entries), "newVoiceBytes": diff_bytes,
        "newMediaObjects": 0, "newMediaBytes": 0, "pendingVoiceIds": [], "technicalFailedClips": 0,
        "scheduleEarlyClips": schedule_early, "voiceProfiles": PROFILES, "voiceStandard": STANDARD,
        "minSdk": pointer["min_sdk"], "problems": [],
    }
    payloads = {"catalog.json": catalog_raw, "catalog/catalog.json": semantic_raw,
                "report.json": dump(report), "voice-receipts.json": dump(entries)}
    plan = entries + [
        {"path": path, "objectKey": f"pack/{PACK}/{path}", "kind": "catalog",
         "contentType": "application/json", **receipt(payloads[path])}
        for path in CATALOG_OBJECTS
    ]
    require(len({item["objectKey"] for item in plan}) == len(plan), "Duplicate object keys in the append plan")
    out.mkdir(parents=True, exist_ok=False)
    for _, entry, data in voices:
        target = out / entry["path"]
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    for path, data in payloads.items():
        target = out / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    (out / "pointer-preview.json").write_bytes(dump(pointer))
    plan_raw = dump(plan)
    (out / "plan.json").write_bytes(plan_raw)
    print(json.dumps({"catalog": cat, "voiceActions": len(ids), "addedVoiceObjects": len(entries),
                      "addedVoiceBytes": diff_bytes, "uploadedObjectsPlanned": len(plan),
                      "uploadBytesPlanned": sum(row["bytes"] for row in plan), "plan": receipt(plan_raw)}, indent=2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", type=Path, required=True)
    parser.add_argument("--voice-root", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--published-at", type=published_at, default=default_published_at())
    args = parser.parse_args()
    try:
        build(args.base.resolve(), args.voice_root.resolve(), args.out.resolve(), args.published_at)
    except (OSError, KeyError, TypeError, ValueError) as error:
        parser.exit(1, f"{parser.prog}: {error}\n")


if __name__ == "__main__":
    main()
