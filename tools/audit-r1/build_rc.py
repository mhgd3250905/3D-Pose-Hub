#!/usr/bin/env python3
"""Build the audit-r1 release candidate pack (r2-v45 candidate) from the immutable r2-v44 archive.

Local only: never uploads, never writes pointers online. Output goes outside git.

* 340 r2-v44 actions: text-derived fields refreshed from the current v3-text / ai-tags,
  voiceGuide recompiled from text (same rules as build_r2_v42.compiled_guide),
  voice clips resolved per clip: audit-r1 regenerated audio > r2-v44 published audio with
  the same text > fitness-meta-r1 audio with the same text. Media untouched.
* Actions with v3-text but not in r2-v44 (fitness-meta-r1 103 + 54 older unpublished sources):
  the fitness-meta-r1 loops already on R2 (pack/r2-v1/media/<id>/fitness-20261205/<id>.loop.720.mp4,
  HEAD 200 + GET receipt from tools/audit-r1/meta_media.py) move into actions[] (releaseEligible false);
  cover/thumbnail for them are stills from frame 0 staged here. The rest stay in pending-actions.json.
* s-9090 rolls back to the r2-v44 record verbatim (text + voice); the new draft waits for the next batch.
* Shared clips p.di / p.set / u.sets / p.last_set added to voiceCommon.
"""

import argparse
from copy import deepcopy
from datetime import datetime, timedelta, timezone
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools/app-pack"))
from catalog_pointer import validate_catalog_pointer  # noqa: E402

PACK = "r2-v45"
PREV = "r2-v44"
BASE = ROOT / "release" / f"app-pack-{PREV}"
BASE_SHA = None  # filled from publication.json at run time and cross-checked with the pointer
META_BASE = "c035e7b535ace2db0b591489c78d6c8121709c81"
V44_MAIN = "9f22b132"
AUDIT_VOICE = Path("/workspace/work/audit-r1-voice")
META_VOICE = Path("/workspace/work/meta-r1-out")
COMMON_VOICE = Path("/workspace/work/pack-r1-audit-rc-src/common")
EXTRA_VOICE = Path("/workspace/work/pack-r1-audit-rc-src/extra")  # h-db-farmer-walk zh name (renamed after meta voice)
LANGS = ("zh", "en")
PROFILES = {"zh": {"voice": "zh-CN-XiaoxiaoNeural", "rate": "+6%"}, "en": {"voice": "en-US-JennyNeural", "rate": "+4%"}}
SECTIONS = (("set", "set"), ("reminders", "rem"), ("steps", "step"))
NEW_COMMON = ("p.di", "p.set", "u.sets", "p.last_set")
# audit-r1 failed this clip; mhgd agreed to keep the r2-v44 published clip (same text).
KEEP_V44 = {("t-seated-straddle-lifts", "en", "g.rem.1")}
# mhgd 2026-12-05: keep the r2-v44 record (text + voice + media) unchanged for this release.
ROLLBACK_V44 = {"s-9090": "新稿（audit-r1 90/90 坐姿拉胯）与 s-9090-r4.js 重渲留下批；本次文本与语音退回 r2-v44"}
# fix-r1 (mhgd 2026-12-05): released duplicate pairs keep both records; the later-added one is hidden from the App
# (availableForApp/availableForTraining false), pending 开哥's final call. See catalog/production/fix-r1/README.md.
HIDE_FROM_APP = {"h-band-pallof": "与 obliques-B 同一个动作（obliques-B-r2.js 直接复用 h-band-pallof-r2.js，文字/剂量相同）；"
                                  "h-band-pallof 后加（2026-10-18 vs 2026-10-09），先不给 App，待开哥定"}
META_MEDIA = Path("/workspace/work/meta-media-r1")
MEDIA_SET = "fitness-20261205"
HARK50 = Path("/workspace/work/audit-r1-voice/plan-hark50.json")
POS = {"other": "support", "side-lying": "side_lying", "half-kneeling": "kneeling"}
AUTHORING = ("voiceGuide", "review")


def require(cond, msg):
    if not cond:
        raise ValueError(msg)


def rc(data):
    return {"bytes": len(data), "sha256": sha256(data).hexdigest()}


def frc(path):
    return rc(Path(path).read_bytes())


def dump(value):
    return (json.dumps(value, ensure_ascii=False, indent=1) + "\n").encode("utf-8")


def load(path):
    return json.loads(Path(path).read_bytes())


def git_json(commit, path):
    try:
        return json.loads(subprocess.check_output(["git", "show", f"{commit}:{path}"], cwd=ROOT, stderr=subprocess.DEVNULL))
    except subprocess.CalledProcessError:
        return None


def projection(text):
    return {k: v for k, v in text.items() if k not in AUTHORING}


# ---------- derivations that r2-v44 kept in sync with poseHubText ----------
def derived(text, tax):
    tg = text["tags"]
    cues = text["cues"]
    primary = [i for i, c in enumerate(cues) if c.get("primary")]
    require(len(primary) == 1, f"{text['id']}: primary cue")
    return {
        "nameZh": text["name"]["zh"], "nameEn": text["name"]["en"],
        "purpose": text["purpose"]["zh"], "purposeEn": text["purpose"]["en"],
        "level": tg["difficulty"], "commonErrors": text["commonErrors"], "reviewStatus": text["reviewStatus"],
        "training": text["training"], "unilateral": text["unilateral"], "defaultDose": text["defaultDose"],
        "primaryCue": primary[0], "cautions": [c["zh"] for c in text["cautions"]],
        "cautionsEn": [c["en"] for c in text["cautions"]], "phases": text["phases"],
        "activeMuscles": tg["activeMuscles"], "synergistMuscles": tg["synergistMuscles"],
        "cuesFull": {"zh": [c["text"]["zh"] for c in cues]}, "cuesEnFull": [c["text"]["en"] for c in cues],
    }


# fields r2-v44 sometimes curated separately; follow the text only where v44 matched the old text
def curated(text, tax):
    tg = text["tags"]
    return {
        "muscleGroups": tg["activeMuscles"], "equipment": tg["equipment"], "equipmentEn": tg["equipment"],
        "position": POS.get(tg["position"], tg["position"]), "category": tg["category"],
        "contraindications": text.get("contraindications", []), "alternative": text.get("alternative"),
    }


def compiled_guide(text, common, aid):
    guide = deepcopy(text["voiceGuide"])
    guide["status"] = "ready"
    if guide.get("phaseCues") == "none":
        # Same rule as build_r2_v42: the SDK recognises first-2-reps; with no phase cue marks nothing is spoken.
        require(all(not p.get("cue") for p in (text["training"].get("phases") or []) if isinstance(p, dict)),
                f"{aid}: phase cues would become active")
        guide["phaseCues"] = "first-2-reps"
    lines = {}
    for section, short in SECTIONS:
        for index, item in enumerate(guide.get(section, [])):
            if isinstance(item, dict) and "key" not in item:
                require(all(item.get(l) for l in LANGS), f"{aid}: incomplete {section} line {index}")
                clip = f"g.{short}.{index}"
                item["clipId"] = clip
                lines[clip] = {l: item[l] for l in LANGS}
    keys = {k for seq in guide.get("afterSet", {}).values() for k in seq}
    for section in ("set", "reminders", "steps", "before"):
        for item in guide.get(section, []):
            if isinstance(item, str):
                keys.add(item)
            elif "key" in item:
                keys.add(item["key"])
    if guide.get("count"):
        require(guide["count"]["key"] == "n.{rep}", f"{aid}: count key")
        keys.update(f"n.{r}" for r in range(1, text["defaultDose"]["reps"] + 1))
    for l in LANGS:
        missing = keys - common[l]
        require(not missing, f"{aid}/{l}: missing shared clips {sorted(missing)}")
    return guide, lines


def spoken(text, guide_lines):
    base = {"name": text["name"], "primaryCue": next(c["text"] for c in text["cues"] if c["primary"])}
    phases = {f"phase.{p}": text["phases"][p] for p in ("start", "peak", "end")}
    return base, phases, guide_lines


ROLE = {"name": "intro", "primaryCue": "intro", "phase.start": "phase", "phase.peak": "phase", "phase.end": "phase"}


class VoiceIndex:
    def __init__(self, v44_actions):
        self.v44 = {}
        for a in v44_actions:
            for f in (a.get("voice") or {}).get("files", []):
                self.v44.setdefault(a["id"], []).append(f)
        self.audit = {}
        self.hark50 = {p["id"] for p in load(HARK50)} if HARK50.is_file() else set()
        for d in AUDIT_VOICE.iterdir():
            res = d / "result.json"
            if d.is_dir() and res.is_file():
                for s in load(res)["sentences"]:
                    self.audit[(d.name, s["lang"], s["clip"])] = s
        self.extra = {}
        if (EXTRA_VOICE / "result.json").is_file():
            for s in load(EXTRA_VOICE / "result.json"):
                self.extra[(s["id"], s["lang"], s["clip"])] = s
        self.meta = {}
        for d in (META_VOICE / "packages").iterdir():
            for mf in ("voice-manifest.json", "voice-guide-manifest.json"):
                p = d / mf
                if p.is_file():
                    m = load(p)
                    for lang, rows in m["lines"].items():
                        for clip, line in rows.items():
                            self.meta[(d.name, lang, clip)] = line

    def resolve(self, aid, lang, clip, expected):
        """Return (source, descriptor-or-staging info)."""
        exp = expected.strip()
        s = self.audit.get((aid, lang, clip))
        if s and (aid, lang, clip) not in KEEP_V44 and s["status"] == "pass" and s["text"].strip() == exp:
            src = AUDIT_VOICE / s["path"]
            data = src.read_bytes()
            require(rc(data)["sha256"] == s["sha256"], f"{aid}/{lang}/{clip}: audit bytes differ from result.json")
            return ("hark-meta-r1-rc" if aid in self.hark50 else "audit-r1"), {"data": data, "durationSeconds": s["durationSeconds"], "sourcePath": str(src),
                                "lufs": s["lufs"], "truePeak": s["truePeak"], "ttsInput": s.get("ttsInput")}
        s = self.extra.get((aid, lang, clip))
        if s and s["status"] == "pass" and s["text"].strip() == exp:
            src = EXTRA_VOICE / s["path"]
            data = src.read_bytes()
            require(rc(data)["sha256"] == s["sha256"], f"{aid}/{lang}/{clip}: extra bytes differ")
            return "rc-extra", {"data": data, "durationSeconds": s["durationSeconds"], "sourcePath": str(src),
                                "lufs": s["lufs"], "truePeak": s["truePeak"], "ttsInput": s.get("ttsInput")}
        old = self.v44.get(aid, [])
        same = [f for f in old if f["language"] == lang and f["clipId"] == clip and (f.get("text") or "").strip() == exp]
        if not same:
            same = [f for f in old if f["language"] == lang and (f.get("text") or "").strip() == exp]
        if same:
            return ("r2-v44-same-clip" if same[0]["clipId"] == clip else "r2-v44-same-text"), same[0]
        m = self.meta.get((aid, lang, clip))
        if m and m["text"].strip() == exp and m["audit"]["status"] == "passed":
            src = META_VOICE / "packages" / aid / m["ref"]["path"].replace("\\", "/").split(f"packages/{aid}/", 1)[-1]
            if not src.is_file():
                src = META_VOICE / m["ref"]["path"].replace("\\", "/")
            data = src.read_bytes()
            require(rc(data)["sha256"] == m["ref"]["sha256"], f"{aid}/{lang}/{clip}: meta bytes differ")
            return "fitness-meta-r1", {"data": data, "durationSeconds": m["ref"]["durationSeconds"], "sourcePath": str(src),
                                       "lufs": m["audit"].get("lufs"), "truePeak": m["audit"].get("truePeak"),
                                       "ttsInput": m.get("provenance", {}).get("ttsInput")}
        return None, None


def voice_files(aid, text, guide_lines, vi, base_url, prefix, staged, missing, sources, keep_phase):
    base, phases, glines = spoken(text, guide_lines)
    files = []
    for lang in LANGS:
        for group, lines in (("base", base), ("phase", phases if keep_phase else {}), ("guide", glines)):
            for clip, line in lines.items():
                src, info = vi.resolve(aid, lang, clip, line[lang])
                if src is None:
                    if group != "phase":  # phase words are never spoken (no phase cue marks); omit quietly
                        missing.append({"id": aid, "language": lang, "clipId": clip, "text": line[lang]})
                    continue
                sources[src] = sources.get(src, 0) + 1
                if src.startswith("r2-v44"):
                    d = dict(info)
                    d["clipId"] = clip
                    d["role"] = ROLE.get(clip, "guide")
                    files.append(d)
                    continue
                rel = f"voice/{aid}/{PACK}/{lang}/{clip}.m4a"
                fp = rc(info["data"])
                files.append({"language": lang, "clipId": clip, "role": ROLE.get(clip, "guide"), "path": rel,
                              "sourcePath": info["sourcePath"].replace(str(Path('/workspace/work')) + "/", ""),
                              "assetName": f"{clip}.m4a", "downloadUrl": base_url + rel, "contentType": "audio/mp4",
                              "text": line[lang], **fp, "durationSeconds": info["durationSeconds"]})
                staged.append({"id": aid, "kind": "voice", "language": lang, "clipId": clip, "path": rel,
                               "objectKey": prefix + rel, "contentType": "audio/mp4", **fp, "source": src,
                               "lufs": info.get("lufs"), "truePeak": info.get("truePeak"),
                               "ttsInput": info.get("ttsInput"), "_data": info["data"]})
    return files


def family_flags(aid):
    hits = sorted(ROOT.glob(f"catalog/production/*/recipes/{aid}.json"))
    out = []
    for h in hits:
        fam = h.parent.parent / "family.json"
        f = load(fam) if fam.is_file() else {}
        r = load(h)
        out.append({"recipe": str(h.relative_to(ROOT)), "family": str(fam.relative_to(ROOT)) if fam.is_file() else None,
                    "reviewed": r.get("reviewed", f.get("reviewed")),
                    "releaseEligible": r.get("releaseEligible", f.get("releaseEligible")),
                    "recipeSha256": frc(h)["sha256"]})
    return out


def media_lists():
    rel = (ROOT / "tools/fitness-meta-r1/RELEASE.md").read_text()
    have = re.search(r"有成片 \d+ 条：(.*)", rel).group(1)
    miss = re.search(r"无成片 \d+ 条[^：]*：(.*)", rel).group(1)
    return set(have.strip().split("、")), set(miss.strip().split("、"))


# Text vocabulary -> SDK pack vocabulary for actions entering actions[] here (tools/app-pack/normalize_r2_v1.py maps,
# user-decided 2026-11-04; upper-back -> scapular and stability -> core as the majority of r2-v44 records do).
NEW_MUSCLE = {"core": "abs", "glutes": "glute-max", "abductors": "hip-abductors", "upper-back": "scapular", "lower-back": "erectors"}
NEW_CATEGORY = {"stability": "core", "balance": "core", "assessment": "mobility"}
NEW_POSITION = {"plank": "prone", "side-lying": "side_lying", "half-kneeling": "kneeling"}
NEW_EQUIPMENT = {"resistance-band": "band", "mini-band": "band", "cable-machine": "cable", "ankle-strap": None, "d-handle": None,
                 "pull-up-bar": "pullup-bar", "gymnastic-rings": "rings", "stability-ball": "swiss-ball", "sliders": "slider",
                 "yoga-block": "block", "yoga-blocks": "block", "foam-block": "block", "stool": "chair"}


def mapped(codes, table):
    out = []
    for c in codes:
        v = table.get(c, c)
        if v is not None and v not in out:
            out.append(v)
    return out


V41_SPECS = {"video": (720, 1440, "video/mp4"), "cover": (640, 640, "image/webp"), "thumbnail": (192, 192, "image/webp")}


def action_and_drill(row, tax, known, urls):
    """Copied from tools/app-pack/build_r2_v41.py (that module needs numpy via its media exporter); same fields."""
    aid = row["id"]
    text_path = f"catalog/production/v3-text/{aid}.json"
    tag_path = f"catalog/ai-tags/actions/{aid}.json"
    text = load(ROOT / text_path)
    ai_tags = load(ROOT / tag_path)
    source_recipe = row["recipe"]
    recipe = load(ROOT / source_recipe)
    text_sha = frc(ROOT / text_path)["sha256"]
    recipe_sha = frc(ROOT / source_recipe)["sha256"]
    tags = text["tags"]
    cues = text["cues"]
    active = tags["activeMuscles"]
    synergists = tags["synergistMuscles"]
    groups = mapped(active, NEW_MUSCLE)
    equipment = mapped(tags["equipment"], NEW_EQUIPMENT)
    muscles = [tax["muscleGroups"][code]["zh"] for code in groups]
    primary = [index for index, cue in enumerate(cues) if cue.get("primary")]
    require(len(primary) == 1, f"Invalid primary cue {aid}")
    default = text["defaultDose"]
    dose_range = {k: [v, v] for k, v in default.items() if k != "mode"}
    alternative = text.get("alternative")
    if alternative not in known:
        alternative = next((candidate for candidate in ai_tags["alternatives"] if candidate in known), None)
    scenes = [scene for scene in ai_tags["scenes"] if scene in tax["scenes"]]
    require(bool(scenes), f"Missing canonical scene {aid}")
    category = NEW_CATEGORY.get(tags["category"], tags["category"])
    require(category in tax["categories"], f"Missing category {aid}")
    position = NEW_POSITION.get(tags["position"], tags["position"])
    require(position in tax["positions"], f"Missing position {aid}")
    content = {
        "purpose": text["purpose"]["zh"], "category": category, "muscles": muscles,
        "muscleGroups": groups, "equipment": equipment, "position": position,
        "unilateral": text["unilateral"], "level": tags["difficulty"], "scenes": scenes,
        "defaultDose": default, "doseRange": dose_range, "cues": {"zh": [cue["text"]["zh"] for cue in cues]},
        "primaryCue": primary[0], "cautions": [cue["zh"] for cue in text["cautions"]],
        "contraindications": text.get("contraindications", []), "alternative": alternative,
    }
    if text["unilateral"]:
        require(text.get("startingSide") in {"left", "right"}, f"Missing starting side {aid}")
    action = {
        "id": aid, "nameZh": text["name"]["zh"], **content,
        "rhythm": {
            "fps": row["fps"], "frames": row["frames"], "durationSeconds": row["frames"] / row["fps"],
            "coverFrame": row["coverFrame"], "policy": "pose-hub-v3-source-motion",
            "execution": {**text["training"], **({"startingSide": text["startingSide"]} if text["unilateral"] else {})},
            "executionStatus": text["reviewStatus"],
            "executionSource": {"path": text_path, "actionId": aid, "sha256": text_sha},
            "videoLoopIsTrainingDose": False,
        },
        "source": {
            "branch": "main", "commit": None, "renderCommit": row["sourceCommit"],
            "spec": {"path": recipe["spec"], "sha256": recipe["specSha256Lf"]},
            "mediaSet": Path(row["manifest"]).parent.name,
            "model": f"{recipe['model']['profile']}@{recipe['model']['version']} / v5-toon",
        },
        "revision": f"{aid}-{PACK}", "state": "ready-test-unreviewed", "reviewed": False,
        "releaseEligible": False, "family": aid, "muscleGroupsZh": "、".join(muscles),
        "equipmentZh": "、".join(tax["equipment"][code]["zh"] for code in equipment),
        "trainingDefinitionComplete": True,
        "trainingSemantics": {
            "status": "complete-unreviewed", "reviewed": False, "releaseEligible": False,
            "batchId": "full-body-gaps-r2", "definitionComplete": True, "missingRequiredFields": [],
            "unknownFields": [], "videoLoopIsTrainingDose": False,
            "evidence": [{"path": text_path, "sha256": text_sha}, {"path": source_recipe, "sha256": recipe_sha},
                         {"path": tag_path, "sha256": frc(ROOT / tag_path)["sha256"]}],
        },
        "sourceRevision": Path(recipe["spec"]).stem, "mediaRevision": PACK,
        "repairReason": "全身补全 r2，验收母帧转码。" + ("成片验收豁免见发布卡。" if row["waiver"] else ""),
        "files": {},
        "qa": {"metrics": {"status": "accepted-with-waiver" if row["waiver"] else "pass",
                           "sourceManifestSha256": row["manifestSha256"], "layerManifestSha256": row["layerManifestSha256"]}},
        "availableForApp": True, "availableForTraining": True, "nameEn": text["name"]["en"],
        "purposeEn": text["purpose"]["en"], "activeMuscles": active, "synergistMuscles": synergists,
        "equipmentEn": equipment, "cuesEn": [cue["text"]["en"] for cue in cues],
        "commonErrors": text["commonErrors"], "cautionsEn": [cue["en"] for cue in text["cautions"]],
        "phases": text["phases"], "training": text["training"], "reviewStatus": text["reviewStatus"],
        "packRevision": PACK, "assetStatus": "ready",
        "recipe": {"path": source_recipe, "sha256": recipe_sha, "fingerprint": f"sha256:{recipe_sha}"},
        "doseRangeSource": "full-body-gaps-r2-v3-text-default-dose",
        "scenesSource": "ai-tags-canonical-scene-intersection",
        "poseHubText": {k: v for k, v in text.items() if k not in ("voiceGuide", "review")},
        "aiTags": ai_tags, "voice": {"status": "pending-voice", "revision": PACK, "files": []},
        "voiceGuide": text["voiceGuide"], "status": "active",
    }
    if text["unilateral"]:
        action["startingSide"] = text["startingSide"]
    for kind, obj in row["objects"].items():
        width, height, _ = V41_SPECS[kind]
        action["files"][kind] = {
            **obj, "assetName": Path(obj["path"]).name, "downloadUrl": urls + obj["path"],
            "status": "ready", "width": width, "height": height,
            **({"codec": "h264", "pixelFormat": "yuv420p"} if kind == "video" else {"alpha": True}),
        }
    drill = {"id": aid, "name": text["name"], **content, "apps": [], "tags": ["full-body-gaps-r2"],
             "review": {"status": text["reviewStatus"]}}
    return action, drill


def build(out, source_commit, stamp):
    require(not out.exists() or not any(out.iterdir()), f"Output exists and is not empty: {out}")
    base_raw = (BASE / "catalog.json").read_bytes()
    base_rc = rc(base_raw)
    stable = load(BASE / "channels/stable.after.json") if (BASE / "channels/stable.after.json").is_file() else None
    if stable is None:
        stable = next(load(p) for p in sorted((BASE / "channels").glob("*.json")) if "stable" in p.name)
    require(stable["pack"] == PREV and stable["catalog_sha256"] == base_rc["sha256"], "r2-v44 archive differs from its stable pointer")
    catalog = json.loads(base_raw)
    sem_raw = (BASE / "catalog/catalog.json").read_bytes()
    require(all(catalog["semanticCatalog"][k] == v for k, v in rc(sem_raw).items()), "r2-v44 semantic catalog differs")
    semantic = json.loads(sem_raw)
    tax = semantic["taxonomy"]
    repo_tax = load(ROOT / "catalog/taxonomy.json")
    vocab = load(ROOT / "catalog/ai-tags/vocabulary.json")
    md = catalog["mediaDistribution"]
    prefix, base_url = md["objectKeyPrefix"], md["baseUrl"]
    require(len(catalog["actions"]) == 340, "unexpected r2-v44 size")

    # ---- shared clips
    common_res = {(r["key"], r["language"]): r for r in load(COMMON_VOICE / "result.json")}
    have_keys = {(f["language"], f["key"]) for f in catalog["voiceCommon"]["files"]}
    staged = []
    common_added = []
    for key in NEW_COMMON:
        for lang in LANGS:
            require((lang, key) not in have_keys, f"{key}/{lang} already in r2-v44")
            r = common_res[(key, lang)]
            require(r["status"] == "passed" and not r["fails"] and -17 <= r["lufs"] <= -15 and r["truePeak"] <= -1,
                    f"common {key}/{lang} audit")
            require(all(r["provenance"][k] == v for k, v in PROFILES[lang].items()), f"common {key}/{lang} profile")
            data = (COMMON_VOICE / r["ref"]["path"]).read_bytes()
            fp = rc(data)
            require(fp["sha256"] == r["ref"]["sha256"], f"common {key}/{lang} bytes")
            rel = f"voice/_common/{PACK}/{lang}/{key}.m4a"
            entry = {"key": key, "language": lang, "path": rel, "downloadUrl": base_url + rel, **fp,
                     "durationSeconds": r["ref"]["durationSeconds"], "contentType": "audio/mp4", "text": r["text"]}
            catalog["voiceCommon"]["files"].append(entry)
            common_added.append(entry)
            staged.append({"id": "_common", "kind": "voice", "language": lang, "clipId": key, "path": rel,
                           "objectKey": prefix + rel, "contentType": "audio/mp4", **fp, "source": "common-r1-audit",
                           "lufs": r["lufs"], "truePeak": r["truePeak"], "ttsInput": r["provenance"].get("ttsInput"),
                           "_data": data})
    common = {l: {f["key"] for f in catalog["voiceCommon"]["files"] if f["language"] == l} for l in LANGS}

    vi = VoiceIndex(catalog["actions"])
    drills = {d["id"]: d for d in semantic["drills"]}
    missing_voice, sources = [], {}
    text_changed, audit_changed, guide_rebuilt, unchanged, notext = [], [], [], [], []
    voice_replaced = {}
    curated_followed, curated_kept = {}, {}
    tax_added = []

    def ensure_tax(section, code):
        if code in tax[section]:
            return
        entry = repo_tax.get(section, {}).get(code)
        if entry is None and section == "equipment":
            v = vocab["dimensions"]["equipment"]["values"].get(code)
            entry = {"zh": v["zh"], "scenes": v["defaultScenes"]} if v else None
        require(entry is not None, f"taxonomy {section}/{code} unknown")
        tax[section][code] = entry
        tax_added.append(f"{section}/{code}")

    rolled_back, hidden = [], []
    for a in catalog["actions"]:
        aid = a["id"]
        if aid in HIDE_FROM_APP:
            a["availableForApp"] = a["availableForTraining"] = False
            hidden.append(aid)
        if aid in ROLLBACK_V44:
            rolled_back.append(aid)  # r2-v44 record kept byte-for-byte (text, voiceGuide, voice, media, drill)
            continue
        tpath = ROOT / f"catalog/production/v3-text/{aid}.json"
        if not tpath.is_file():
            notext.append(aid)
            continue
        raw = tpath.read_bytes()
        text = json.loads(raw)
        old = a["poseHubText"]
        new = projection(text)
        meta_text = git_json(META_BASE, f"catalog/production/v3-text/{aid}.json")
        if meta_text is not None and projection(meta_text) != new:
            audit_changed.append(aid)
        changed = old != new
        (text_changed if changed else unchanged).append(aid)
        d_old, d_new = derived(old, tax), derived(text, tax)
        for k, v in d_new.items():
            if k in ("cuesFull", "cuesEnFull"):
                continue
            a[k] = v
        # cues: v44 kept the full list except 2 actions trimmed to 3 by the v43 builder
        trim = len(a["cuesEn"]) != len(d_old["cuesEnFull"])
        a["cues"] = {"zh": d_new["cuesFull"]["zh"][:3] if trim else d_new["cuesFull"]["zh"]}
        a["cuesEn"] = d_new["cuesEnFull"][:3] if trim else d_new["cuesEnFull"]
        require(a["primaryCue"] < len(a["cuesEn"]), f"{aid}: primary cue trimmed away")
        if text["unilateral"]:
            a["startingSide"] = text.get("startingSide")
        elif "startingSide" in a and old.get("startingSide") is None:
            a.pop("startingSide")
        c_old, c_new = curated(old, tax), curated(text, tax)
        for k, v in c_new.items():
            if k not in a:
                continue
            if a[k] == c_old[k]:
                if a[k] != v:
                    curated_followed.setdefault(k, []).append(aid)
                a[k] = v
            elif c_old[k] != v and a[k] != v:
                curated_kept.setdefault(k, []).append(aid)
        if "position" in a:
            require(a["position"] in tax["positions"], f"{aid}: position {a['position']}")
        if "category" in a:
            require(a["category"] in tax["categories"], f"{aid}: category {a['category']}")
        for code in a.get("muscleGroups", []):
            ensure_tax("muscleGroups", code)
        for code in a.get("equipment", []):
            ensure_tax("equipment", code)
        if "muscles" in a:
            a["muscles"] = [tax["muscleGroups"][c]["zh"] for c in a["muscleGroups"]]
            a["muscleGroupsZh"] = "、".join(a["muscles"])
        if "equipmentZh" in a:
            a["equipmentZh"] = "、".join(tax["equipment"][c]["zh"] for c in a["equipment"])
        rh = a["rhythm"]
        ex_old = {**old["training"], **({"startingSide": old["startingSide"]} if old["unilateral"] else {})}
        if rh.get("execution") == ex_old:
            rh["execution"] = {**text["training"], **({"startingSide": text["startingSide"]} if text["unilateral"] else {})}
        rh["executionStatus"] = text["reviewStatus"]
        rh["executionSource"]["sha256"] = rc(raw)["sha256"]
        for ev in a.get("trainingSemantics", {}).get("evidence", []):
            if "sha256" in ev and (ROOT / ev["path"]).is_file() and ev["path"].endswith(".json") and "v3-text" in ev["path"]:
                ev["sha256"] = rc(raw)["sha256"]
            elif "sha256" in ev and ev["path"].startswith("catalog/ai-tags/") and (ROOT / ev["path"]).is_file():
                ev["sha256"] = frc(ROOT / ev["path"])["sha256"]
        tagp = ROOT / f"catalog/ai-tags/actions/{aid}.json"
        if "aiTags" in a and tagp.is_file():
            a["aiTags"] = load(tagp)
        a["poseHubText"] = new
        guide, glines = compiled_guide(text, common, aid)
        if guide != a.get("voiceGuide"):
            guide_rebuilt.append(aid)
        a["voiceGuide"] = guide
        before = {(f["language"], f["clipId"]): f for f in a["voice"]["files"]}
        files = voice_files(aid, text, glines, vi, base_url, prefix, staged, missing_voice, sources, keep_phase=True)
        after = {(f["language"], f["clipId"]): f for f in files}
        rep = [f"{l}/{c}" for (l, c), f in after.items() if (l, c) not in before or before[(l, c)]["path"] != f["path"]]
        dropped = [f"{l}/{c}" for (l, c) in before if (l, c) not in after]
        if rep or dropped:
            voice_replaced[aid] = {"replaced": rep, "dropped": dropped}
        a["voice"]["files"] = files
        if rep:
            a["voice"]["revision"] = PACK
        d = drills.get(aid)
        if d is not None:
            d["name"] = text["name"]
            for k in ("purpose", "cues", "defaultDose", "cautions", "level", "unilateral", "muscleGroups", "muscles",
                      "equipment", "position", "category", "contraindications", "alternative"):
                if k in d and k in a:
                    d[k] = a[k]
            d.setdefault("review", {})["status"] = text["reviewStatus"]

    # ---- fitness-meta-r1 loops already on R2 -> actions[]; everything else -> pending-actions.json
    v44_ids = {a["id"] for a in catalog["actions"]}
    meta_added = set(subprocess.check_output(
        ["git", "diff", "--name-only", "--diff-filter=A", V44_MAIN, META_BASE, "--", "catalog/production/v3-text"],
        cwd=ROOT, text=True).split())
    meta_added = {Path(p).stem for p in meta_added}
    rendered, unrendered = media_lists()
    require(meta_added == rendered | unrendered and len(meta_added) == 103, "fitness-meta-r1 media lists differ from the 103")
    recs = {r["id"]: r for r in load(META_MEDIA / "receipts.json")["items"]}
    stills = {(r["id"], r["kind"]): r for r in load(META_MEDIA / "stills.json")}
    require(set(recs) == rendered, "media receipts do not cover exactly the rendered fitness-meta-r1 list")
    attach = sorted(i for i, r in recs.items() if r["head"] == 200)
    not_200 = {i: r["head"] for i, r in recs.items() if r["head"] != 200}
    for i in attach:
        r = recs[i]
        require(r["verified"] and r["path"] == f"media/{i}/{MEDIA_SET}/{i}.loop.720.mp4" and r["url"] == base_url + r["path"]
                and r["objectKey"] == prefix + r["path"], f"{i}: media receipt")
        local = META_MEDIA / "dl" / f"{i}.loop.720.mp4"
        require(frc(local) == {"bytes": r["bytes"], "sha256": r["sha256"]}, f"{i}: local loop differs from its receipt")
    known = v44_ids | set(attach)
    media_staged, attached_ids = [], []
    for aid in attach:
        r = recs[aid]
        text = load(ROOT / f"catalog/production/v3-text/{aid}.json")
        for code in mapped(text["tags"]["activeMuscles"], NEW_MUSCLE):
            ensure_tax("muscleGroups", code)
        for code in mapped(text["tags"]["equipment"], NEW_EQUIPMENT):
            ensure_tax("equipment", code)
        recipe = family_flags(aid)
        require(len(recipe) == 1, f"{aid}: expected one recipe")
        objects = {"video": {"path": r["path"], "bytes": r["bytes"], "sha256": r["sha256"]}}
        for kind in ("cover", "thumbnail"):
            st = stills[(aid, kind)]
            data = Path(st["file"]).read_bytes()
            require(rc(data)["sha256"] == st["sha256"], f"{aid}: {kind} still")
            rel = f"media/{aid}/{PACK}/{aid}.{kind}.webp"
            objects[kind] = {"path": rel, **rc(data)}
            media_staged.append({"id": aid, "kind": kind, "path": rel, "objectKey": prefix + rel, "contentType": "image/webp",
                                 **rc(data), "source": f"frame 0 of {r['path']}", "alreadyOnR2": False, "_data": data})
        media_staged.append({"id": aid, "kind": "video", "path": r["path"], "objectKey": r["objectKey"], "contentType": "video/mp4",
                             "bytes": r["bytes"], "sha256": r["sha256"], "source": f"R2 {MEDIA_SET}", "alreadyOnR2": True})
        fps = int(r["fps"]) if float(r["fps"]).is_integer() else r["fps"]
        row = {"id": aid, "fps": fps, "frames": r["frames"], "coverFrame": 0, "sourceCommit": None,
               "recipe": recipe[0]["recipe"], "manifest": f"{MEDIA_SET}/{aid}", "waiver": False,
               "manifestSha256": None, "layerManifestSha256": None, "objects": objects}
        app, drill = action_and_drill(row, tax, known, base_url)
        app["files"]["video"].update(width=r["width"], height=r["height"], codec=r["codec"], pixelFormat=r["pixelFormat"],
                                     packing="opaque-no-alpha")
        for kind in ("cover", "thumbnail"):
            app["files"][kind]["alpha"] = False
        app["source"].update(branch="release/fitness-meta-r1", commit=META_BASE, renderCommit=None)
        app["trainingSemantics"]["batchId"] = "fitness-meta-r1"
        guide, glines = compiled_guide(text, common, aid)
        miss = []
        files = voice_files(aid, text, glines, vi, base_url, prefix, staged, miss, sources, keep_phase=False)
        missing_voice.extend(miss)
        app.update(
            revision=f"{aid}-{PACK}", mediaRevision=MEDIA_SET, packRevision=PACK, family=recipe[0]["recipe"].split("/")[2],
            repairReason=f"fitness-meta-r1 新增：R2 {MEDIA_SET} 已渲循环（不透明 720×720，非 rgb-alpha 打包）；"
                         f"封面/缩略图取循环第 0 帧（{PACK} 候选新生成，未上传）。",
            qa={"metrics": {"status": "unverified-no-render-receipt",
                            "r2": {k: r[k] for k in ("head", "contentLength", "etag", "lastModified", "bytes", "sha256")}}},
            availableForApp=False, availableForTraining=False, assetStatus="opaque-loop-no-alpha",
            doseRangeSource="fitness-meta-r1-v3-text-default-dose", voiceGuide=guide,
            voice={"status": "ready" if not miss else "partial", "revision": PACK, "files": files},
        )
        app["recipe"]["family"] = recipe[0]["family"]
        drill["tags"] = ["fitness-meta-r1"]
        catalog["actions"].append(app)
        semantic["drills"].append(drill)
        catalog["latestOverrides"][aid] = app["revision"]
        attached_ids.append(aid)
    if attached_ids:
        tsum = catalog["trainingSemantics"]
        for key, count in (("updatedActionIds", "updatedActionCount"), ("definitionCompleteIds", "definitionCompleteCount")):
            tsum[key].extend(i for i in attached_ids if i not in tsum[key])
            tsum[count] = len(tsum[key])
        catalog["sourceRuns"].append({"batch": "fitness-meta-r1", "commit": META_BASE, "selectedActions": len(attached_ids),
                                      "mediaSet": MEDIA_SET})
        catalog.update(readyCount=len(catalog["actions"]), totalCount=len(catalog["actions"]))
    in_actions = {a["id"] for a in catalog["actions"]}
    pending = []
    pend_missing_voice = []
    for tpath in sorted((ROOT / "catalog/production/v3-text").glob("*.json")):
        aid = tpath.stem
        if aid in in_actions:
            continue
        raw = tpath.read_bytes()
        text = json.loads(raw)
        guide, glines = compiled_guide(text, common, aid)
        miss = []
        files = voice_files(aid, text, glines, vi, base_url, prefix, staged, miss, sources, keep_phase=False)
        pend_missing_voice.extend(miss)
        flags = family_flags(aid)
        group = "fitness-meta-r1" if aid in meta_added else "unpublished-earlier-source"
        media = (f"rendered-but-R2-loop-HEAD-{not_200[aid]}" if aid in not_200
                 else "render-pending" if aid in unrendered else "never-rendered-for-app-pack")
        tagp = ROOT / f"catalog/ai-tags/actions/{aid}.json"
        pending.append({
            "id": aid, "group": group, "mediaStatus": media, "files": {}, "availableForApp": False,
            "availableForTraining": False, "assetStatus": "missing-media",
            "reviewed": False, "releaseEligible": False, "recipeFlags": flags,
            "nameZh": text["name"]["zh"], "nameEn": text["name"]["en"],
            **{k: v for k, v in derived(text, tax).items() if k not in ("cuesFull", "cuesEnFull")},
            "cues": derived(text, tax)["cuesFull"], "cuesEn": derived(text, tax)["cuesEnFull"],
            **curated(text, tax),
            "executionSource": {"path": str(tpath.relative_to(ROOT)), "sha256": rc(raw)["sha256"]},
            "poseHubText": projection(text), "aiTags": load(tagp) if tagp.is_file() else None,
            "voiceGuide": guide,
            "voice": {"status": "ready" if not miss and files else ("partial" if files else "pending-voice"),
                      "revision": PACK, "files": files, "missing": len(miss)},
        })

    # ---- totals, plan
    def vtot(cat):
        fs = cat["voiceCommon"]["files"] + [f for x in cat["actions"] for f in (x.get("voice") or {}).get("files", [])]
        return len(fs), sum(f["bytes"] for f in fs), {f["path"] for f in fs}

    n, b, paths = vtot(catalog)
    mobjs = [x["files"][k] for x in catalog["actions"] for k in ("video", "cover", "thumbnail")]
    require(len({o["path"] for o in mobjs}) == len(mobjs), "media paths not unique")
    md.update(version=f"posehub-app-pack-{PACK}", voiceFiles=n, voiceBytes=b,
              mediaFiles=len(mobjs), mediaBytes=sum(o["bytes"] for o in mobjs),
              note=f"{PACK} 候选（全库审核 r1）：r2-v44 的 340 项按审核后文本刷新文案、voiceGuide 与改动句语音（s-9090 退回 r2-v44）；"
                   f"新增共用词 4 个；fitness-meta-r1 已在 R2 的 {len(attached_ids)} 条循环成片并入 actions（releaseEligible false，"
                   f"不透明 720×720、封面/缩略图为第 0 帧）；其余新动作缺成片，见 pending-actions.json。")
    catalog.update(pack=PACK, id=f"app-pack-{PACK}", previousPack=PREV, sourceCommit=source_commit)
    semantic["generatedAt"] = stamp
    semantic["source"].update(pack=PACK, previousPack=PREV, commit=source_commit)
    sem_body = dump(semantic)
    catalog["semanticCatalog"].update(rc(sem_body))
    cat_body = dump(catalog)
    cat_rc = rc(cat_body)

    in_catalog = paths
    uniq = {}
    for s in staged:
        s["inCatalog"] = s["path"] in in_catalog
        uniq.setdefault(s["path"], s)
    staged = list(uniq.values())
    base_cat = json.loads(base_raw)
    old_paths = vtot(base_cat)[2]
    old_media = {x["files"][k]["path"] for x in base_cat["actions"] for k in ("video", "cover", "thumbnail")}
    require(not old_media & {m["path"] for m in media_staged}, "staged media reuses an r2-v44 path")
    require(not old_paths & {s["path"] for s in staged}, "staged voice reuses an immutable r2-v44 path")
    # every catalog voice path is either already published (r2-v44) or staged here
    require(in_catalog <= old_paths | {s["path"] for s in staged}, "catalog references unstaged voice")

    pointers = {}
    for ch in ("dev", "beta", "stable"):
        p = BASE / "channels" / f"{ch}.after.json"
        ptr = load(p) if p.is_file() else dict(stable)
        require(ptr["pack"] == PREV and ptr["catalog_sha256"] == base_rc["sha256"], f"{ch} pointer base")
        ptr.update(pack=PACK, catalog=f"https://media.uuugk.win/pack/{PACK}/catalog.json",
                   catalog_sha256=cat_rc["sha256"], catalog_bytes=cat_rc["bytes"], published_at=stamp)
        validate_catalog_pointer(ptr)
        pointers[ch] = ptr

    pend_body = dump({"pack": PACK, "note": "缺成片的新动作，不在 catalog.json actions[]；成片出齐后另出包并入。",
                      "count": len(pending), "actions": pending})
    receipts = [{k: v for k, v in s.items() if k != "_data"} for s in staged]
    manifest = {
        "format": "pose-hub-voice-manifest@rc", "pack": PACK, "from": PREV, "profiles": PROFILES,
        "standard": {"lufsTarget": -16, "lufsTolerance": 1, "truePeakMaxDbtp": -1, "codec": "aac", "sampleRate": 44100,
                     "channels": 1, "bitrateKbps": 64},
        "common": catalog["voiceCommon"]["files"], "commonAdded": [e["key"] + "/" + e["language"] for e in common_added],
        "actions": {x["id"]: x["voice"]["files"] for x in catalog["actions"] if x.get("voice")},
        "pendingActions": {x["id"]: x["voice"]["files"] for x in pending},
        "sourceCounts": sources, "keptR2v44ByDecision": [f"{i}/{l}/{c}" for i, l, c in sorted(KEEP_V44)],
    }
    report = {
        "pack": PACK, "candidate": True, "from": PREV, "sourceCommit": source_commit, "fromCatalog": base_rc,
        "catalog": cat_rc, "semanticCatalog": rc(sem_body), "actions": len(catalog["actions"]),
        "textChanged": sorted(text_changed), "textChangedByAudit": sorted(audit_changed),
        "textUnchanged": len(unchanged), "noV3Text": sorted(notext), "voiceGuideRebuilt": sorted(guide_rebuilt),
        "voiceReplaced": voice_replaced, "missingVoiceInCatalog": missing_voice,
        "pendingActions": len(pending), "pendingMissingVoice": len(pend_missing_voice),
        "curatedFollowedText": curated_followed, "curatedKeptDiffersFromText": curated_kept,
        "taxonomyAdded": tax_added, "voiceSources": sources,
        "stagedVoiceObjects": len(staged), "stagedVoiceBytes": sum(s["bytes"] for s in staged),
        "stagedVoiceInCatalog": sum(1 for s in staged if s["inCatalog"]),
        "voiceFiles": n, "voiceBytes": b, "commonAdded": manifest["commonAdded"],
        "rolledBackToR2v44": {i: ROLLBACK_V44[i] for i in rolled_back},
        "hiddenFromApp": {i: HIDE_FROM_APP[i] for i in hidden},
        "mediaAttached": attached_ids, "mediaAttachedCount": len(attached_ids),
        "mediaNot200": not_200, "pendingNoMedia": sorted(p["id"] for p in pending),
        "mediaFiles": md["mediaFiles"], "mediaBytes": md["mediaBytes"],
        "stagedMediaObjects": sum(1 for m in media_staged if not m["alreadyOnR2"]),
        "stagedMediaBytes": sum(m["bytes"] for m in media_staged if not m["alreadyOnR2"]),
    }
    media_receipts = {"mediaSet": MEDIA_SET, "checkedAt": load(META_MEDIA / "receipts.json")["checkedAt"],
                      "r2": [recs[i] for i in sorted(recs)], "objects": [{k: v for k, v in m.items() if k != "_data"} for m in media_staged]}
    payloads = {"catalog.json": cat_body, "catalog/catalog.json": sem_body, "pending-actions.json": pend_body,
                "voice-manifest.json": dump(manifest), "voice-receipts.json": dump(receipts),
                "report.json": dump(report), "pending-missing-voice.json": dump(pend_missing_voice),
                "media-receipts.json": dump(media_receipts)}
    out.mkdir(parents=True, exist_ok=True)
    for s in staged:
        t = out / s["path"]
        t.parent.mkdir(parents=True, exist_ok=True)
        t.write_bytes(s["_data"])
        require(frc(t) == {"bytes": s["bytes"], "sha256": s["sha256"]}, f"staged {s['path']}")
    for m in media_staged:
        if m["alreadyOnR2"]:
            continue
        t = out / m["path"]
        t.parent.mkdir(parents=True, exist_ok=True)
        t.write_bytes(m["_data"])
        require(frc(t) == {"bytes": m["bytes"], "sha256": m["sha256"]}, f"staged {m['path']}")
    for name, data in payloads.items():
        t = out / name
        t.parent.mkdir(parents=True, exist_ok=True)
        t.write_bytes(data)
    for ch, ptr in pointers.items():
        t = out / "channels" / f"{ch}.candidate.json"
        t.parent.mkdir(parents=True, exist_ok=True)
        t.write_bytes(dump(ptr))
    plan = [{k: s[k] for k in ("path", "objectKey", "kind", "contentType", "bytes", "sha256", "inCatalog")} for s in staged]
    plan += [{"path": m["path"], "objectKey": m["objectKey"], "kind": "media", "contentType": m["contentType"],
              "bytes": m["bytes"], "sha256": m["sha256"], "inCatalog": True, "alreadyOnR2": m["alreadyOnR2"]} for m in media_staged]
    plan += [{"path": p, "objectKey": f"pack/{PACK}/{p}", "kind": "catalog", "contentType": "application/json",
              "inCatalog": True, **rc(payloads[p])} for p in ("catalog/catalog.json", "report.json", "voice-receipts.json", "media-receipts.json", "catalog.json")]
    (out / "plan.json").write_bytes(dump(plan))
    print(json.dumps({k: report[k] for k in ("catalog", "actions", "pendingActions", "stagedVoiceObjects",
                                             "stagedVoiceBytes", "voiceFiles", "voiceSources")}, ensure_ascii=False))
    print("textChanged", len(text_changed), "byAudit", len(audit_changed), "guideRebuilt", len(guide_rebuilt),
          "voiceReplacedActions", len(voice_replaced), "missingVoiceInCatalog", len(missing_voice),
          "pendingMissingVoice", len(pend_missing_voice), "taxAdded", tax_added,
          "mediaAttached", len(attached_ids), "mediaNot200", not_200, "rolledBack", rolled_back)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--source-commit", required=True)
    ap.add_argument("--published-at", default=datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds"))
    a = ap.parse_args()
    build(a.out.resolve(), a.source_commit, a.published_at)


if __name__ == "__main__":
    main()
