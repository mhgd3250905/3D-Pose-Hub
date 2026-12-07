#!/usr/bin/env python3
"""Build the voice-only pack r2-v46 from the published r2-v45 package and the voice root synthesized on this branch.

    python build_voice_pack.py build --base <r2-v45 package dir> --live-before <work>/live-before \
        [--voice-root release/app-pack-r2-v46/voice-fitness-1207] --out <r2-v46 package dir> [--check-only]

Same structure as tools/app-pack/build_r2_v42.py (r2-v41 -> r2-v42, the voice follow-up of the r2-v41 precedent):
  * base = r2-v45 catalog.json; its bytes must equal the live dev pointer captured by `verify_voice.py snapshot`
    (<work>/live-before/dev.json: pack r2-v45, catalog_sha256 / catalog_bytes); the first 340 records must equal the
    repository's release/app-pack-r2-v44 catalog record-for-record, voiceCommon too;
  * the 248 pending-voice actions get voice.status ready + files (name / primaryCue / phase.* + own voiceGuide lines,
    zh + en, path voice/<id>/r2-v46/<lang>/<clip>.m4a) and voiceGuide status ready (phaseCues none -> first-2-reps,
    clipId on own lines; the SDK form r2-v42..v44 shipped); 7 actions take the voiceGuide drafted on this branch
    (GUIDE_ADDED), all others must equal the r2-v45 script-only guide;
  * EVERY other byte stays r2-v45's: other action fields, the 340 old records (all old voice files untouched),
    voiceCommon, the semantic catalog (re-uploaded under pack/r2-v46/ with identical bytes);
  * any missing / extra / unaudited clip, or any clip whose text differs from the branch text -> exit 1, nothing written;
  * writes catalog.json, catalog/catalog.json, report.json, voice-receipts.json, plan.json (3488 voice + 4 catalog
    objects, catalog.json last), channels/{dev,beta}.candidate.json (live pointer with only the 5 pointer keys changed),
    sdk-voice-names/ (the 248 new name clips as SDK bundle assets name.<sha256>.m4a + manifest, for a later SDK update).
Last line JSON; exit 0 ok, 1 failed.
"""
from __future__ import annotations

import argparse
from copy import deepcopy
from datetime import datetime, timedelta, timezone
import json
from math import isfinite
from pathlib import Path
import re
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parents[0] / "app-pack"))
from catalog_pointer import validate_catalog_pointer  # noqa: E402
import common46 as C  # noqa: E402
from common46 import PACK, PREV, dump, load, rc, require  # noqa: E402

PROFILES = {"zh": {"voice": "zh-CN-XiaoxiaoNeural", "rate": "+6%"}, "en": {"voice": "en-US-JennyNeural", "rate": "+4%"}}
STANDARD = {"lufsTarget": -16, "lufsTolerance": 1, "truePeakMaxDbtp": -1, "codec": "aac",
            "sampleRate": 44100, "channels": 1, "bitrateKbps": 64}
BASE_ROLES = {"name": "intro", "primaryCue": "intro", "phase.start": "phase", "phase.peak": "phase", "phase.end": "phase"}
SECTIONS = (("set", "set"), ("reminders", "rem"), ("steps", "step"))
VOICE_FIELDS = {"voice", "voiceGuide"}
DISTRIBUTION_FIELDS = {"version", "note", "voiceFiles", "voiceBytes", "pendingVoiceIds"}


def emit(code, **kw):
    print(json.dumps({"ok": code == 0, "exit": code, **kw}, ensure_ascii=False))
    sys.exit(code)


def now():
    return datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds")


def norm(p):
    return str(p).replace("\\", "/")


def without(value, fields):
    return {k: v for k, v in value.items() if k not in fields}


def compiled_guide(aid, text, base_guide, common, reps):
    guide = deepcopy(text["voiceGuide"])
    if aid in C.GUIDE_ADDED:
        require(base_guide is None or base_guide == guide, f"{aid}: r2-v45 已有不同的 voiceGuide")
    else:
        require(guide == base_guide, f"{aid}: 分支文字的 voiceGuide 与 r2-v45 不同")
    require(guide["status"] == "script-only", f"{aid}: voiceGuide status {guide['status']}")
    guide["status"] = "ready"
    if guide.get("phaseCues") == "none":
        require(all(not ph.get("cue") for ph in text["training"].get("phases", [])), f"{aid}: phase cues would become active")
        guide["phaseCues"] = "first-2-reps"
    lines = {}
    for section, short in SECTIONS:
        for index, item in enumerate(guide.get(section, [])):
            if isinstance(item, dict) and "key" not in item:
                require(all(item.get(lang) for lang in C.LANGS), f"{aid}: incomplete {section} line {index}")
                clip = f"g.{short}.{index}"
                item["clipId"] = clip
                lines[clip] = {lang: item[lang] for lang in C.LANGS}
    keys = {k for seq in guide.get("afterSet", {}).values() for k in seq}
    for section in ("set", "reminders", "steps", "before"):
        for item in guide.get(section, []):
            if isinstance(item, str):
                keys.add(item)
            elif "key" in item:
                keys.add(item["key"])
    if guide.get("count"):
        require(guide["count"]["key"] == "n.{rep}", f"{aid}: unexpected count speech")
        keys.update(f"n.{r}" for r in range(1, (reps or 0) + 1))
    for lang in C.LANGS:
        missing = keys - common[lang]
        require(not missing, f"{aid}/{lang}: 共用语音缺 {sorted(missing)}")
    return guide, lines


def read_manifest(path, aid, kind, lines, missing):
    if not path.is_file():
        missing.append(f"packages/{aid}/{path.name}")
        return None, None
    raw = path.read_bytes()
    m = json.loads(raw)
    fmt = {"base": "pose-hub-voice@3", "guide": "pose-hub-voice-guide-clips@1"}[kind]
    require(m["actionId"] == aid and m["format"] == fmt, f"{aid}: wrong {kind} manifest")
    require(m["status"] == "technical-passed" and m["summary"]["auditFailed"] == [], f"{aid}: {kind} technical audit failed")
    require(m["voiceProfile"] == PROFILES, f"{aid}: {kind} voice profile")
    require(all(m["standard"].get(k) == v for k, v in STANDARD.items()), f"{aid}: {kind} processing standard differs")
    require(set(m["lines"]) == set(C.LANGS) and all(set(m["lines"][l]) == set(lines) for l in C.LANGS)
            and m["summary"]["clips"] == len(C.LANGS) * len(lines), f"{aid}: {kind} manifest has missing or extra clips")
    return m, {"path": f"packages/{aid}/{path.name}", "sha256": rc(raw)["sha256"], "status": m["status"]}


def checked_clip(root, aid, lang, clip, line, expected, missing):
    label = f"{aid}/{lang}/{clip}"
    role = BASE_ROLES.get(clip, "guide")
    require(line["text"] == expected and line.get("role") == role, f"{label}: 文字或角色与分支文字不同")
    au = line["audit"]
    require(au["status"] == "passed" and au["fails"] == [] and -17 <= au["lufs"] <= -15 and au["truePeak"] <= -1,
            f"{label}: 音频技术核验不过")
    pv = line["provenance"]
    require(all(pv[k] == v for k, v in PROFILES[lang].items()), f"{label}: voice / rate differs")
    tts_input = pv.get("ttsInput", expected)
    trim = " .,!?:;…。！？：；，"
    require(tts_input.rstrip(trim) == expected.rstrip(trim), f"{label}: TTS 输入改了字")
    from hashlib import sha256
    fp = sha256(f"{PROFILES[lang]['voice']}|{PROFILES[lang]['rate']}|{tts_input}".encode()).hexdigest()
    require(pv["ttsFingerprint"] == fp and re.fullmatch("[0-9a-f]{64}", pv["rawSha256"]), f"{label}: provenance differs")
    source = f"packages/{aid}/voice/{lang}/{clip}.m4a"
    ref = line["ref"]
    require(norm(ref["path"]) == source, f"{label}: clip source path differs")
    path = (root / source).resolve()
    require(path.is_relative_to(root), f"{label}: clip outside voice root")
    if not path.is_file():
        missing.append(f"{source}")
        return None
    data = path.read_bytes()
    fpr = rc(data)
    dur = ref["durationSeconds"]
    require(all(ref[k] == v for k, v in fpr.items()) and data and isfinite(dur) and dur > 0,
            f"{label}: 录音字节 / SHA / 时长与清单不同")
    rel = C.voice_key(aid, lang, clip)
    desc = {"language": lang, "clipId": clip, "role": role, "path": rel, "sourcePath": source, **fpr,
            "durationSeconds": dur, "assetName": f"{clip}.m4a", "downloadUrl": C.MEDIA_BASE + rel,
            "contentType": "audio/mp4", "text": expected}
    plan = {"id": aid, "kind": "voice", "language": lang, "clipId": clip, "path": rel,
            "objectKey": C.MEDIA_PREFIX + rel, "contentType": "audio/mp4", **fpr, "inCatalog": True}
    return desc, plan, data


def convert(action, root, common, notes, missing):
    aid = action["id"]
    tpath = f"{C.V3}/{aid}.json"
    traw = (C.ROOT / tpath).read_bytes()
    text = json.loads(traw)
    tsha = rc(traw)["sha256"]
    # training text = r2-v45 source; only voiceGuide may differ (the 7 drafted on this branch)
    src = json.loads(C.git_blob(C.SOURCE_COMMIT, tpath))
    require(action["rhythm"]["executionSource"]["sha256"] == rc(C.git_blob(C.SOURCE_COMMIT, tpath))["sha256"],
            f"{aid}: r2-v45 executionSource 不是 {C.SOURCE_COMMIT[:8]} 的文字")
    require(without(text, VOICE_FIELDS) == without(src, VOICE_FIELDS), f"{aid}: 分支文字在 voiceGuide 之外与 r2-v45 来源不同")
    guide, glines = compiled_guide(aid, text, action.get("voiceGuide"), common, (text.get("defaultDose") or {}).get("reps"))
    blines = {"name": text["name"], "primaryCue": next(c["text"] for c in text["cues"] if c["primary"]),
              **{f"phase.{p}": text["phases"][p] for p in ("start", "peak", "end")}}
    pkg = root / "packages" / aid
    dpath = pkg / "definition.json"
    if not dpath.is_file():
        missing.append(f"packages/{aid}/definition.json")
        return None
    draw = dpath.read_bytes()
    d = json.loads(draw)
    require(d["id"] == aid and d["voiceScript"] == blines and norm(d["text"]["path"]) == tpath and d["text"]["sha256"] == tsha,
            f"{aid}: 录音定义与分支文字不同（文字改过就要重跑 voice_fill.py）")
    if norm(d["recipe"]["spec"]) != action["source"]["spec"]["path"]:
        notes.append(f"{aid}: 录音节拍点取自 {d['recipe']['spec']}，成片 spec {action['source']['spec']['path']}（只影响 phase 片段的 schedule 备注）")
    if abs(d["rhythm"]["durationSeconds"] - action["rhythm"]["durationSeconds"]) > 0.05:
        notes.append(f"{aid}: spec 时长 {d['rhythm']['durationSeconds']:.3f}s ≠ 成片 {action['rhythm']['durationSeconds']:.3f}s（phase 片段 schedule 备注按 spec）")
    base, bref = read_manifest(pkg / "voice-manifest.json", aid, "base", blines, missing)
    guidem, gref = read_manifest(pkg / "voice-guide-manifest.json", aid, "guide", glines, missing)
    if base is None or guidem is None:
        return None
    require(base["definitionSha256"] == rc(draw)["sha256"], f"{aid}: base manifest does not match definition")
    require(norm(guidem["text"]["path"]) == tpath and guidem["text"]["sha256"] == tsha, f"{aid}: guide manifest text differs")
    entries = []
    for lang in C.LANGS:
        for m, lines in ((base, blines), (guidem, glines)):
            for clip, line in lines.items():
                e = checked_clip(root, aid, lang, clip, m["lines"][lang][clip], line[lang], missing)
                if e:
                    entries.append(e)
    voice = {"status": "ready", "sourceBatch": "voice-fitness-1207", "revision": PACK,
             "sourceRoot": norm(root.relative_to(C.ROOT)) if root.is_relative_to(C.ROOT) else root.name,
             "sourceManifest": bref, "guideManifest": gref, "manualListening": "pending",
             "files": [e[0] for e in entries]}
    return {**action, "voice": voice, "voiceGuide": guide}, entries, len(base["summary"].get("scheduleEarly", []))


def voice_totals(catalog):
    files = catalog["voiceCommon"]["files"] + [f for a in catalog["actions"] for f in (a.get("voice") or {}).get("files", [])]
    paths = {f["path"] for f in files}
    require(len(paths) == len(files), "Duplicate shared or action voice paths")
    return len(files), sum(f["bytes"] for f in files), paths


def candidate(live, cat, stamp, expect_pack):
    p = json.loads(live)
    require(p["pack"] == expect_pack, f"指针切换前应是 {expect_pack}，实际 {p['pack']}")
    p.update(pack=PACK, catalog=f"{C.PUBLIC}pack/{PACK}/catalog.json", catalog_sha256=cat["sha256"],
             catalog_bytes=cat["bytes"], published_at=stamp)
    validate_catalog_pointer(p)
    a = json.loads(live)
    require(list(a) == list(p) and all(a[k] == p[k] for k in a if k not in C.POINTER_KEYS), "指针只许改 5 个键")
    return (json.dumps(p, ensure_ascii=False, indent=1) + "\n").encode()


def build(base_dir, live_dir, root, out, check_only):
    if not check_only:
        require(not out.exists() or not any(out.iterdir()) or (out / "build-state.json").exists(), f"输出目录已存在且不是本工具写的：{out}")
    dev_live = (live_dir / "dev.json").read_bytes()
    dev = json.loads(dev_live)
    raw = (base_dir / "catalog.json").read_bytes()
    base_rc = rc(raw)
    require(dev["pack"] == PREV and (dev["catalog_sha256"], dev["catalog_bytes"]) == (base_rc["sha256"], base_rc["bytes"]),
            f"{PREV} 目录与线上 dev 指针不同：dev={dev['pack']} {dev['catalog_sha256'][:12]} / 本地 {base_rc['sha256'][:12]}")
    prev = json.loads(raw)
    require(prev["pack"] == PREV and prev["previousPack"] == C.ORIG and len(prev["actions"]) == C.TOTAL, "r2-v45 目录结构不对")
    orig_raw = (C.ORIG_DIR / "catalog.json").read_bytes()
    require(rc(orig_raw) == {"bytes": C.ORIG_BYTES, "sha256": C.ORIG_SHA}, "仓库 r2-v44 目录与发布回执不同")
    orig = json.loads(orig_raw)
    require(prev["actions"][:C.BASE_ACTIONS] == orig["actions"], "r2-v45 的前 340 项与 r2-v44 不同")
    require(prev["voiceCommon"] == orig["voiceCommon"], "voiceCommon 与 r2-v44 不同")
    sem_raw = (base_dir / "catalog/catalog.json").read_bytes()
    require(rc(sem_raw) == {k: prev["semanticCatalog"][k] for k in ("bytes", "sha256")}, "r2-v45 语义目录字节不对")
    md = prev["mediaDistribution"]
    ids = C.new_action_ids()
    require(len(ids) == C.NEW_COUNT and [a["id"] for a in prev["actions"][C.BASE_ACTIONS:]] == ids, "新动作不是那 248 项")
    require(sorted(md["pendingVoiceIds"]) == ids, "r2-v45 pendingVoiceIds 不是那 248 项")
    require(md["voiceFiles"] == orig["mediaDistribution"]["voiceFiles"], "r2-v45 voice 计数变了")
    common = {l: {f["key"] for f in prev["voiceCommon"]["files"] if f["language"] == l} for l in C.LANGS}
    notes, missing, voices, actions, early = [], [], [], [], 0
    for a in prev["actions"]:
        if a["id"] in ids:
            require(a["voice"] == {"status": "pending-voice", "revision": PREV, "files": []}, f"{a['id']}: r2-v45 已有语音")
            r = convert(a, root, common, notes, missing)
            if r is None:
                actions.append(a)
                continue
            filled, entries, e = r
            voices.extend(entries)
            early += e
            actions.append(filled)
        else:
            actions.append(a)
    if missing:
        emit(1, error=f"缺 {len(missing)} 个录音 / 清单文件（不写任何输出）", missing=missing[:60], missingCount=len(missing))
    require(len(voices) == C.CLIPS, f"录音条数 {len(voices)} ≠ {C.CLIPS}")
    require(all(without(o, VOICE_FIELDS) == without(n, VOICE_FIELDS) if o["id"] in ids else o == n
                for o, n in zip(prev["actions"], actions, strict=True)), "语音以外的字段被改动")
    plan_voice = [e[1] for e in voices]
    add_bytes = sum(r["bytes"] for r in plan_voice)
    old_files, old_bytes, old_paths = voice_totals(prev)
    require((old_files, old_bytes) == (md["voiceFiles"], md["voiceBytes"]), "r2-v45 voice counters differ")
    new_paths = {r["path"] for r in plan_voice}
    require(len(new_paths) == len(plan_voice) and not old_paths & new_paths, "新录音路径重复或与旧路径重叠")
    dist = {**md, "version": f"posehub-app-pack-{PACK}", "voiceFiles": old_files + len(plan_voice),
            "voiceBytes": old_bytes + add_bytes, "pendingVoiceIds": [],
            "note": f"{PACK} 在 {PREV} 基础上补齐健身新动作 {len(ids)} 项的中英音频（{len(plan_voice)} 条），画面、训练文案和共享音频沿用上版。"}
    require(without(dist, DISTRIBUTION_FIELDS) == without(md, DISTRIBUTION_FIELDS), "非语音的分发字段被改动")
    catalog = {**prev, "pack": PACK, "id": f"app-pack-{PACK}", "previousPack": PREV, "actions": actions,
               "mediaDistribution": dist}
    tf, tb, _ = voice_totals(catalog)
    require((tf, tb) == (dist["voiceFiles"], dist["voiceBytes"]), "最终语音计数不一致")
    cat_raw = dump(catalog)
    cat = rc(cat_raw)
    state_p = out / "build-state.json" if out else None
    stamp = load(state_p)["publishedAt"] if state_p and state_p.exists() else now()
    pointers = {ch: candidate((live_dir / C.LIVE_FILE[ch]).read_bytes(), cat, stamp, C.EXPECT_BEFORE[ch]) for ch in C.MOVE}
    # SDK bundle kit: the new name clips, as the SDK names them (catalog_voice_names/<lang>/name.<sha256>.m4a)
    kit = {l: {} for l in C.LANGS}
    kit_files = {}
    name_clips = 0
    for desc, _, data in voices:
        if desc["clipId"] == "name":
            name_clips += 1
            key = f"name.{desc['sha256']}"
            kit[desc["language"]][key] = round(desc["durationSeconds"] * 1000)
            kit_files[f"sdk-voice-names/{desc['language']}/{key}.m4a"] = data
    kit_manifest = {"catalogSha256": cat["sha256"], "pack": PACK, "scope": "fitness-1207 新增 248 项的动作名（追加到 SDK 现有 catalog_voice_names）",
                    "clips": {l: dict(sorted(kit[l].items())) for l in C.LANGS}}
    report = {"pack": PACK, "from": PREV, "fromCatalog": base_rc, "catalog": cat, "semanticCatalog": prev["semanticCatalog"],
              "actions": len(actions), "voiceActions": ids, "newActions": ids, "untouched": len(actions) - len(ids),
              "guideAdded": list(C.GUIDE_ADDED), "newVoiceObjects": len(plan_voice), "newVoiceBytes": add_bytes,
              "newNameClips": name_clips, "nameKitFiles": len(kit_files), "newMediaObjects": 0, "pendingVoiceIds": [],
              "technicalFailedClips": 0, "scheduleEarlyClips": early, "voiceProfiles": PROFILES, "voiceStandard": STANDARD,
              "minSdk": dev.get("min_sdk"), "publishedAt": stamp, "noteCount": len(notes), "notes": notes, "problems": []}
    payloads = {"catalog.json": cat_raw, "catalog/catalog.json": sem_raw, "report.json": dump(report),
                "voice-receipts.json": dump(plan_voice)}
    plan = plan_voice + [{"path": p, "objectKey": C.CATALOG_KEY_PREFIX + p, "kind": "catalog",
                          "contentType": "application/json", **rc(payloads[p])} for p in C.CATALOG_FILES]
    require(len({r["objectKey"] for r in plan}) == len(plan) == C.CLIPS + len(C.CATALOG_FILES), "plan 对象键重复或条数不对")
    summary = {"checkOnly": check_only, "pack": PACK, "actions": len(actions), "voiceActions": len(ids),
               "voiceObjects": len(plan_voice), "voiceBytes": add_bytes, "uploadObjects": len(plan),
               "uploadBytes": sum(r["bytes"] for r in plan), "catalog": cat, "semantic": rc(sem_raw),
               "newNameClips": name_clips, "nameKitFiles": len(kit_files), "scheduleEarlyClips": early, "noteCount": len(notes),
               "notes": notes[:10], "testMode": bool(C.origin())}
    if check_only:
        emit(0, **summary)
    out.mkdir(parents=True, exist_ok=True)
    C.write_identical(state_p, dump({"publishedAt": stamp, "pack": PACK, "from": base_rc}))
    for desc, entry, data in voices:
        C.write_identical(out / entry["path"], data)
    for p, data in payloads.items():
        C.write_identical(out / p, data)
    for ch, data in pointers.items():
        C.write_identical(out / "channels" / f"{ch}.candidate.json", data)
    for p, data in kit_files.items():
        C.write_identical(out / p, data)
    C.write_identical(out / "sdk-voice-names" / "manifest.json", dump(kit_manifest))
    plan_raw = dump(plan)
    C.write_identical(out / "plan.json", plan_raw)
    emit(0, **summary, plan=rc(plan_raw))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("command", choices=("build",))
    ap.add_argument("--base", required=True)
    ap.add_argument("--live-before", required=True)
    ap.add_argument("--voice-root", default=str(C.VOICE_ROOT))
    ap.add_argument("--out")
    ap.add_argument("--check-only", action="store_true")
    a = ap.parse_args()
    try:
        require(a.check_only or a.out, "--out")
        build(Path(a.base).resolve(strict=True), Path(a.live_before).resolve(strict=True),
              Path(a.voice_root).resolve(strict=True), Path(a.out).resolve() if a.out else None, a.check_only)
    except (OSError, KeyError, TypeError, ValueError) as e:
        emit(1, error=f"{type(e).__name__}: {e}")


if __name__ == "__main__":
    main()
