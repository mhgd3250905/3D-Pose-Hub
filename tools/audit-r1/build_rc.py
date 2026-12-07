#!/usr/bin/env python3
"""Build the audit-r1 release candidate pack (r2-v45 candidate) from the immutable r2-v44 archive.

Local only: never uploads, never writes pointers online. Output goes outside git.

* 340 r2-v44 actions: text-derived fields refreshed from the current v3-text / ai-tags,
  voiceGuide recompiled from text (same rules as build_r2_v42.compiled_guide),
  voice clips resolved per clip: audit-r1 regenerated audio > r2-v44 published audio with
  the same text > fitness-meta-r1 audio with the same text. Media untouched.
* Actions with v3-text but not in r2-v44 (fitness-meta-r1 103, 54 older unpublished sources, fix-r1 anti 2) move
  into actions[] (releaseEligible false) once a render receipt carries their transparent media; the rest stay in
  pending-actions.json. Recipe and frame count come from tools/audit-r1/fix-r1/render-queue.md and the spec timeline.
* fix-r1 (2026-12-05): every action with a render receipt carries the SDK standard transparent media
  (720x1440 rgb-alpha mp4 + cover/thumbnail alpha webp; poster goes to R2 but not into files) under
  media/<id>/fitness-20261205/. Receipts: /workspace/work/fix-r1-media/g1..g4-receipts.json (g2 already on R2,
  g1/g3/g4 upload pending). The fitness-meta-r1 opaque loops are no longer referenced. s-9090 takes the new
  draft (text + audit-r1 voice) with the r7 film; h-short-side-plank takes the hl1 film.
* Shared clips p.di / p.set / u.sets / p.last_set added to voiceCommon.
* 2026-12-05 (mhgd review): 11 published actions get doseRange keys/ranges aligned to defaultDose (DOSE_RANGE_ALIGN);
  ranges declared as "= defaultDose" (*-v3-text-default-dose) are re-derived when the text moved defaultDose.
  coverFrame of every fix-r1 render comes from the render machine (fix-r1-media/cover-frames.json), frames cross-checked.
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
USERFIX_VOICE = Path("/workspace/work/user-fix-r1-voice")  # user-fix-r1 (2026-12-05): regenerated sentences win over everything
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
# (2026-12-05 earlier: s-9090 was rolled back here; fix-r1 brought its new film, so the rollback is lifted.)
ROLLBACK_V44 = {}
# fix-r1: r2-v44 actions whose film is replaced by the fix-r1 render (text/voice follow the current v3-text as usual).
REMEDIA_V44 = {
    "s-9090": "fix-r1 #1：启用 audit-r1 新稿「90/90 坐姿拉胯」（静态计时）；画面换 s-9090-r7（r4 动作的修复版）SDK 透明成片，回执 g3。",
    "h-short-side-plank": "fix-r1 #2：高亮改腹斜肌 + 腹直肌两侧（spec hl1，姿势同 lfx1），SDK 透明成片，回执 g3。",
}
FIX_MEDIA = Path("/workspace/work/fix-r1-media")
RENDER_QUEUE = ROOT / "tools/audit-r1/fix-r1/render-queue.md"
FIX_BRANCH, FIX_COMMIT = "qua/fix-r1", "d0a19015"
ALPHA = {"video": "rgb-alpha.mp4", "cover": "cover.alpha.webp", "thumbnail": "thumbnail.alpha.webp", "poster": "poster.alpha.webp"}
CTYPE = {"video": "video/mp4", "cover": "image/webp", "thumbnail": "image/webp", "poster": "image/webp"}
MEDIA_BASE = "https://media.uuugk.win/pack/r2-v1/"
# fix-r1 (mhgd 2026-12-05): released duplicate pairs keep both records; the later-added one is hidden from the App
# (availableForApp/availableForTraining false), pending 开哥's final call. See catalog/production/fix-r1/README.md.
HIDE_FROM_APP = {"h-band-pallof": "与 obliques-B 同一个动作（obliques-B-r2.js 直接复用 h-band-pallof-r2.js，文字/剂量相同）；"
                                  "h-band-pallof 后加（2026-10-18 vs 2026-10-09），先不给 App，待开哥定"}
MEDIA_SET = "fitness-20261205"
HARK50 = Path("/workspace/work/audit-r1-voice/plan-hark50.json")
POS = {"other": "support", "side-lying": "side_lying", "half-kneeling": "kneeling"}
AUTHORING = ("voiceGuide", "review")
# Render-machine cover frames (2026-12-05 22:00): id -> {cover, poster, frames}, 0-based, one entry per fix-r1 render.
# coverFrame comes from here (no longer stillAt x fps); frames must equal the spec-derived frame count.
COVER_FRAMES = FIX_MEDIA / "cover-frames.json"
_COVER = {}
# mhgd 2026-12-05 review: published actions whose doseRange keys/ranges did not match defaultDose (r1 catalog kept
# a seconds range on a reps dose, or the reverse). Ranges are taken from defaultDose with the r1 catalog convention
# (reps [d//2, d + d//2], seconds [d//2, 2d]; sets / restSeconds keep the r1 range, widened to hold the default).
# Value = (r1 doseRange expected in r2-v44, new doseRange). Voice and media untouched.
DOSE_RANGE_ALIGN = {
    "deltoids-A": ({"sets": [1, 4], "seconds": [15, 45], "restSeconds": [0, 60]}, {"sets": [1, 4], "reps": [4, 12], "restSeconds": [0, 60]}),
    "erectors-A": ({"sets": [1, 4], "seconds": [15, 30], "restSeconds": [0, 60]}, {"sets": [1, 4], "reps": [5, 15], "restSeconds": [0, 60]}),
    "h-catcow-quad": ({"sets": [1, 2], "seconds": [20, 80], "restSeconds": [0, 60]}, {"sets": [1, 2], "reps": [4, 12], "restSeconds": [0, 60]}),
    "h-chair-tspine": ({"sets": [1, 2], "seconds": [15, 60], "restSeconds": [0, 60]}, {"sets": [1, 2], "reps": [4, 12], "restSeconds": [0, 60]}),
    "h-cobra": ({"sets": [1, 2], "seconds": [15, 60], "restSeconds": [0, 60]}, {"sets": [1, 2], "reps": [4, 12], "restSeconds": [0, 60]}),
    "h-knee-hug": ({"sets": [1, 2], "reps": [3, 9], "restSeconds": [0, 60]}, {"sets": [1, 2], "seconds": [15, 60], "restSeconds": [0, 60]}),
    "h-standing-wrist-extensor-stretch": ({"sets": [1, 2], "seconds": [15, 60], "restSeconds": [0, 60]},
                                          {"sets": [1, 2], "reps": [2, 7], "restSeconds": [0, 60]}),
    "h-step-jack": ({"sets": [1, 3], "seconds": [20, 80], "restSeconds": [0, 60]}, {"sets": [1, 3], "reps": [5, 15], "restSeconds": [0, 60]}),
    # audit-r1 dose: each side 3 x 30 s, rest 30 s
    "h-suitcase-march": ({"sets": [1, 3], "reps": [5, 15], "restSeconds": [0, 60]}, {"sets": [1, 3], "seconds": [15, 60], "restSeconds": [0, 60]}),
    "n-seated-ir-drop": ({"sets": [1, 2], "seconds": [15, 60], "restSeconds": [0, 60]}, {"sets": [1, 2], "reps": [3, 9], "restSeconds": [0, 60]}),
    "o-seated-catcow": ({"sets": [1, 2], "seconds": [20, 80], "restSeconds": [0, 60]}, {"sets": [1, 2], "reps": [3, 9], "restSeconds": [0, 60]}),
}


def cover_frames():
    if not _COVER:
        _COVER.update(load(COVER_FRAMES))
    return _COVER


def dose_range_ok(dd, dr):
    """doseRange keys == defaultDose keys (minus mode) and every default inside [lo, hi]. None / {} = no range declared."""
    if not dr:
        return True
    keys = {k for k in dd if k != "mode"}
    return set(dr) == keys and all(len(dr[k]) == 2 and dr[k][0] <= dd[k] <= dr[k][1] for k in keys)


# user-fix-r1 (mhgd 2026-12-05): r1 rule for every action — reps [d//2, d+d//2], seconds [d//2, 2d] (lower bound >= 1);
# applied where the range is a single point, missing, or no longer holds the default; sets / restSeconds keep their range
# (single point = the default when no range was declared; widened only as far as needed to hold a changed default).
USERFIX_DOSE_SOURCE = "audit-r1-user-fix-r1-20261205-widened"
FIXED_DOSE_RANGE = {}  # id -> reason, for sources that require a fixed dose (none found)
# pack equipment of r2-v44 records is curated separately from the text: carry the user-fix equipment edits over explicitly
USERFIX_EQUIPMENT = {
    **{i: (["door-anchor"], []) for i in ("quadriceps-B", "rotator-cuff-B", "t-spanish-squat", "h-band-chest-fly", "h-band-face-pull",
                                          "h-band-hip-extension", "h-band-shoulder-ir", "h-band-standing-abduction",
                                          "h-band-standing-adduction", "h-band-stepout", "h-band-straight-leg-raise",
                                          "h-band-triceps-pressdown", "lats-B", "obliques-B")},
    "g-cable-hip-abduction": ([], ["chair"]), "g-cable-hip-extension": ([], ["chair"]),
}
# training tempo changed by user-fix-r1: rhythm.execution follows the text even where r2-v44 kept its own string form
USERFIX_TEMPO = {"h-breaking-six-step-slow", "h-bridge-march", "h-hamstring-bridge-walkout", "n-passive-middle-split",
                 "h-wall-single-leg-tibialis-long-hold", "h-standing-arm-extension-stretch", "h-standing-wrist-extensor-stretch",
                 "h-suitcase-march"}
SCENES_FROM_AI_TAGS = {"h-band-face-pull", "h-bilateral-farmer-hold-native", "h-db-floor-fly", "h-db-overhead-triceps-extension"}


def widened_range(dd, dr):
    out = {}
    for k in (k for k in dd if k != "mode"):
        d, old = dd[k], (dr or {}).get(k)
        if k in ("reps", "seconds"):
            rule = [max(1, d // 2), d + d // 2] if k == "reps" else [max(1, d // 2), 2 * d]
            out[k] = list(old) if old and old[0] < old[1] and old[0] <= d <= old[1] else rule
        else:
            out[k] = [d, d] if not old else [min(old[0], d), max(old[1], d)]
    return out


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
        self.userfix = {}
        if USERFIX_VOICE.is_dir():
            for d in USERFIX_VOICE.iterdir():
                res = d / "result.json"
                if d.is_dir() and res.is_file():
                    for s in load(res)["sentences"]:
                        self.userfix[(d.name, s["lang"], s["clip"])] = s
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
        s = self.userfix.get((aid, lang, clip))
        if s and s["status"] == "pass" and s["text"].strip() == exp:
            src = USERFIX_VOICE / s["path"]
            data = src.read_bytes()
            require(rc(data)["sha256"] == s["sha256"], f"{aid}/{lang}/{clip}: user-fix bytes differ from result.json")
            return "audit-r1-user-fix-r1", {"data": data, "durationSeconds": s["durationSeconds"], "sourcePath": str(src),
                                            "lufs": s["lufs"], "truePeak": s["truePeak"], "ttsInput": s.get("ttsInput")}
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
NEW_MUSCLE = {"core": "abs", "glutes": "glute-max", "abductors": "hip-abductors", "upper-back": "scapular", "lower-back": "erectors",
              # fix-r1: the pack taxonomy has no upper-traps; r2-v44 shrugs (h-db-shrug, h-db-overhead-shrug) carry scapular.
              "traps": "scapular"}
NEW_CATEGORY = {"stability": "core", "balance": "core", "assessment": "mobility"}
NEW_POSITION = {"plank": "prone", "side-lying": "side_lying", "half-kneeling": "kneeling", "other": "support"}  # other: as POS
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


# ---------- fix-r1 transparent media (render receipts) ----------
def fix_media():
    """id -> {group, onR2, objects{kind: {path, bytes, sha256}}} from the four render-machine receipts."""
    out = {}
    kind_of = {v: k for k, v in ALPHA.items()}

    def split(name):
        for suf, kind in kind_of.items():
            if name.endswith("." + suf):
                return name[: -len(suf) - 1], kind
        raise ValueError(f"unknown media file {name}")

    def put(group, aid, kind, size, digest, on_r2):
        e = out.setdefault(aid, {"group": group, "onR2": on_r2, "objects": {}})
        require(e["group"] == group, f"{aid}: in receipt groups {e['group']} and {group}")
        require(kind not in e["objects"], f"{aid}: {kind} twice")
        require(isinstance(size, int) and size > 0 and re.fullmatch(r"[0-9a-f]{64}", digest), f"{aid}/{kind}: receipt")
        e["objects"][kind] = {"path": f"media/{aid}/{MEDIA_SET}/{aid}.{ALPHA[kind]}", "bytes": size, "sha256": digest}

    for aid, fs in load(FIX_MEDIA / "g1-receipts.json").items():
        for suf, r in fs.items():
            put("g1", aid, kind_of[suf], r["bytes"], r["sha256"], False)
    for r in load(FIX_MEDIA / "g2-receipts.json")["items"]:
        aid, kind = split(r["file"])
        require(aid == r["id"] and r["verified"] is True, f"{r['file']}: g2 receipt not verified")
        put("g2", aid, kind, r["bytes"], r["sha256"], True)
        require(r["url"] == MEDIA_BASE + out[aid]["objects"][kind]["path"], f"{r['file']}: g2 url")
    g3 = load(FIX_MEDIA / "g3-receipts.json")
    for g, data in (("g3", g3), ("g4", load(FIX_MEDIA / "g4-receipts.json"))):
        for name, (size, digest) in data["files"].items():
            aid, kind = split(name)
            put(g, aid, kind, size, digest, False)
    for aid, e in out.items():
        require(set(e["objects"]) == set(ALPHA), f"{aid}: receipt kinds {sorted(e['objects'])}")
    return out, g3["frames"], load(FIX_MEDIA / "g4-receipts.json").get("reframed", {})


def render_queue():
    """id -> {recipe, frames|None} from tools/audit-r1/fix-r1/render-queue.md (the committed render order)."""
    rows = re.findall(r"^\| \d+ \| `([^`]+)` \| [^|]* \| `([^`]+)` \| [^|]* \| ([^|]*) \|", RENDER_QUEUE.read_text(), re.M)
    q = {}
    for aid, recipe, dur in rows:
        m = re.search(r"/ (\d+)\s*$", dur.strip())
        require(aid not in q, f"render queue lists {aid} twice")
        q[aid] = {"recipe": recipe, "frames": int(m.group(1)) if m else None}
    return q


def spec_timing(specs):
    raw = subprocess.check_output(["node", str(ROOT / "tools/audit-r1/spec_timing.mjs"), *sorted(set(specs))], cwd=ROOT)
    return json.loads(raw)


def alpha_row(aid, fm, recipe_path, timing, queue_frames):
    recipe = load(ROOT / recipe_path)
    t = timing[recipe["spec"]]
    fps = recipe["output"]["fps"]
    frames = round(t["duration"] * fps)
    require(queue_frames is None or queue_frames == frames, f"{aid}: spec frames {frames} != render queue {queue_frames}")
    still = t["stillAt"] if t["stillAt"] is not None else recipe["camera"].get("at", 0)
    cf = cover_frames()[aid]
    require(cf["frames"] == frames, f"{aid}: render frames {cf['frames']} != spec frames {frames}")
    cover = cf["cover"]
    require(0 <= cover < frames, f"{aid}: cover frame {cover} outside 0..{frames - 1}")
    return {"id": aid, "fps": fps, "frames": frames, "coverFrame": cover,
            "coverFrameStillAt": min(max(round(still * fps), 0), frames - 1), "sourceCommit": None, "recipe": recipe_path,
            "manifest": f"{MEDIA_SET}/{aid}", "waiver": False, "manifestSha256": None, "layerManifestSha256": None,
            "objects": {k: dict(fm["objects"][k]) for k in ("video", "cover", "thumbnail")}}, recipe


def alpha_files(objects, urls):
    files = {}
    for kind in ("video", "cover", "thumbnail"):
        obj = objects[kind]
        width, height, _ = V41_SPECS[kind]
        files[kind] = {**obj, "assetName": Path(obj["path"]).name, "downloadUrl": urls + obj["path"], "status": "ready",
                       "width": width, "height": height,
                       **({"codec": "h264", "pixelFormat": "yuv420p"} if kind == "video" else {"alpha": True})}
    return files


def alpha_staged(aid, fm, prefix):
    return [{"id": aid, "kind": k, "path": o["path"], "objectKey": prefix + o["path"], "contentType": CTYPE[k],
             "bytes": o["bytes"], "sha256": o["sha256"], "source": f"render receipt {fm['group']}",
             "alreadyOnR2": fm["onR2"], "inCatalog": k != "poster"} for k, o in fm["objects"].items()]


def alpha_qa(fm, note=None):
    return {"metrics": {"status": "render-receipt-only", "receiptGroup": fm["group"], "onR2": fm["onR2"],
                        "objects": fm["objects"], **({"note": note} if note else {})}}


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
    require(base_url == MEDIA_BASE, "media base url")
    fixm, g3_frames, reframed = fix_media()
    queue = render_queue()
    require(set(fixm) <= set(queue), f"receipts outside the render queue: {sorted(set(fixm) - set(queue))}")
    timing = spec_timing(load(ROOT / queue[i]["recipe"])["spec"] for i in fixm)
    media_staged = []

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

    rolled_back, hidden, remediated, dose_range_reset = [], [], [], []
    dose_aligned, dose_rederived, cover_changed = {}, {}, {}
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
        rh["executionSource"]["path"] = str(tpath.relative_to(ROOT))  # user-fix-r1: 50 texts moved into v3-text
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
        if aid in REMEDIA_V44 and a.get("doseRange"):
            want = {k for k in text["defaultDose"] if k != "mode"}
            if set(a["doseRange"]) != want:  # s-9090 reps -> time with the new draft: keep ranges of shared keys
                a["doseRange"] = {k: a["doseRange"].get(k, [text["defaultDose"][k]] * 2) for k in text["defaultDose"] if k != "mode"}
                dose_range_reset.append(aid)
        if aid in DOSE_RANGE_ALIGN:
            old, new = DOSE_RANGE_ALIGN[aid]
            require(a.get("doseRange") == old, f"{aid}: r2-v44 doseRange {a.get('doseRange')} != expected {old}")
            a["doseRange"] = deepcopy(new)
            a["doseRangeSource"] = "audit-r1-mhgd-20261205-aligned-to-default-dose"
            dose_aligned[aid] = {"from": old, "to": new}
        elif a.get("doseRange") and str(a.get("doseRangeSource", "")).endswith("-v3-text-default-dose"):
            fresh = {k: [v, v] for k, v in text["defaultDose"].items() if k != "mode"}
            if a["doseRange"] != fresh:  # range declared as "= defaultDose"; defaultDose moved with the audit-r1 text
                dose_rederived[aid] = {"from": a["doseRange"], "to": fresh}
                a["doseRange"] = fresh
        # (dose check moved to the user-fix-r1 pass after all actions are in)
        if aid in REMEDIA_V44:
            fm = fixm[aid]
            row, recipe = alpha_row(aid, fm, queue[aid]["recipe"], timing, queue[aid]["frames"])
            require(row["frames"] == g3_frames.get(aid, row["frames"]), f"{aid}: g3 frames")
            a["files"] = alpha_files(row["objects"], base_url)
            rh = a["rhythm"]
            rh.update(fps=row["fps"], frames=row["frames"], durationSeconds=row["frames"] / row["fps"], coverFrame=row["coverFrame"])
            if row["coverFrame"] != row["coverFrameStillAt"]:
                cover_changed[aid] = {"stillAt": row["coverFrameStillAt"], "render": row["coverFrame"]}
            if "sourceFrames" in rh:
                rh.update(sourceFps=row["fps"], sourceFrames=row["frames"])
            rh["execution"] = {**text["training"], **({"startingSide": text["startingSide"]} if text["unilateral"] else {})}
            rh["executionSource"] = {"path": str(tpath.relative_to(ROOT)), "actionId": aid, "sha256": rc(raw)["sha256"]}
            rp = queue[aid]["recipe"]
            rsha = frc(ROOT / rp)["sha256"]
            a["source"] = {"branch": FIX_BRANCH, "commit": FIX_COMMIT, "renderCommit": None,
                           "spec": {"path": recipe["spec"], "sha256": recipe["specSha256Lf"]}, "mediaSet": MEDIA_SET,
                           "model": f"{recipe['model']['profile']}@{recipe['model']['version']} / v5-toon"}
            a["recipe"] = {"path": rp, "sha256": rsha, "fingerprint": f"sha256:{rsha}"}
            a.update(sourceRevision=Path(recipe["spec"]).stem, mediaRevision=MEDIA_SET, revision=f"{aid}-{PACK}",
                     packRevision=PACK, assetStatus="ready", repairReason=REMEDIA_V44[aid], qa=alpha_qa(fm))
            catalog["latestOverrides"][aid] = Path(recipe["spec"]).stem
            media_staged.extend(alpha_staged(aid, fm, prefix))
            remediated.append(aid)
        d = drills.get(aid)
        if d is not None:
            d["name"] = text["name"]
            for k in ("purpose", "cues", "defaultDose", "doseRange", "cautions", "level", "unilateral", "muscleGroups", "muscles",
                      "equipment", "position", "category", "contraindications", "alternative"):
                if k in d and k in a:
                    d[k] = a[k]
            d.setdefault("review", {})["status"] = text["reviewStatus"]

    # ---- actions with fix-r1 transparent media -> actions[]: fitness-meta-r1 59 (g2, already on R2) first,
    #      then every other v3-text action with a render receipt (g1 Hark 43, g3 h-pistol-box-squat, g4 54 + anti 2).
    #      Anything left without media stays in pending-actions.json.
    v44_ids = {a["id"] for a in catalog["actions"]}
    meta_added = set(subprocess.check_output(
        ["git", "diff", "--name-only", "--diff-filter=A", V44_MAIN, META_BASE, "--", "catalog/production/v3-text"],
        cwd=ROOT, text=True).split())
    meta_added = {Path(p).stem for p in meta_added}
    rendered, unrendered = media_lists()
    require(meta_added == rendered | unrendered and len(meta_added) == 103, "fitness-meta-r1 media lists differ from the 103")
    g2_ids = {i for i, e in fixm.items() if e["group"] == "g2"}
    require(g2_ids == rendered, "g2 receipts do not cover exactly the rendered fitness-meta-r1 list")
    texts = {t.stem for t in (ROOT / "catalog/production/v3-text").glob("*.json")}
    later = sorted(i for i, e in fixm.items() if e["group"] != "g2" and i not in v44_ids)
    require(set(later) <= texts, f"receipts without v3-text: {sorted(set(later) - texts)}")
    require(set(REMEDIA_V44) == {i for i, e in fixm.items() if i in v44_ids}, "receipts for r2-v44 actions differ from REMEDIA_V44")
    require(set(remediated) == set(REMEDIA_V44), "remediated actions")
    attach = sorted(g2_ids) + later
    known = v44_ids | set(attach)
    attached_ids, batches = [], {}
    for aid in attach:
        fm = fixm[aid]
        text = load(ROOT / f"catalog/production/v3-text/{aid}.json")
        for code in mapped(text["tags"]["activeMuscles"], NEW_MUSCLE):
            ensure_tax("muscleGroups", code)
        for code in mapped(text["tags"]["equipment"], NEW_EQUIPMENT):
            ensure_tax("equipment", code)
        flags = family_flags(aid)
        rp = queue[aid]["recipe"]
        require(rp in {f["recipe"] for f in flags}, f"{aid}: render-queue recipe {rp} not among {flags}")
        row, recipe = alpha_row(aid, fm, rp, timing, queue[aid]["frames"])
        require(row["frames"] == g3_frames.get(aid, row["frames"]), f"{aid}: g3 frames")
        batch = ("fitness-meta-r1" if aid in meta_added
                 else "unpublished-earlier-source" if git_json(META_BASE, f"catalog/production/v3-text/{aid}.json") is not None
                 else "fix-r1-anti")
        batches[aid] = batch
        app, drill = action_and_drill(row, tax, known, base_url)
        if row["coverFrame"] != row["coverFrameStillAt"]:
            cover_changed[aid] = {"stillAt": row["coverFrameStillAt"], "render": row["coverFrame"]}
        app["files"] = alpha_files(row["objects"], base_url)
        g2 = fm["group"] == "g2"
        app["source"].update(branch="release/fitness-meta-r1" if g2 else FIX_BRANCH, commit=META_BASE if g2 else FIX_COMMIT,
                             renderCommit=None, mediaSet=MEDIA_SET)
        app["trainingSemantics"]["batchId"] = batch
        guide, glines = compiled_guide(text, common, aid)
        miss = []
        files = voice_files(aid, text, glines, vi, base_url, prefix, staged, miss, sources, keep_phase=False)
        missing_voice.extend(miss)
        note = f"视窗重取景 {reframed[aid]}" if aid in reframed else None
        show = aid not in HIDE_FROM_APP
        app.update(
            revision=f"{aid}-{PACK}", mediaRevision=MEDIA_SET, packRevision=PACK, family=rp.split("/")[2],
            repairReason=f"{batch}：渲染机 SDK 标准透明成片（720×1440 上 RGB 下 alpha，30 fps；封面/缩略图/海报 alpha webp），"
                         f"回执 {fm['group']}（{'已在 R2' if fm['onR2'] else '待上传 R2'}）。" + (f"{note}。" if note else ""),
            qa=alpha_qa(fm, note), availableForApp=show, availableForTraining=show, assetStatus="ready",
            doseRangeSource=f"{batch}-v3-text-default-dose", voiceGuide=guide,
            voice={"status": "ready" if not miss else "partial", "revision": PACK, "files": files},
        )
        app["recipe"]["family"] = next(f["family"] for f in flags if f["recipe"] == rp)
        drill["tags"] = [batch]
        catalog["actions"].append(app)
        semantic["drills"].append(drill)
        catalog["latestOverrides"][aid] = app["revision"]
        media_staged.extend(alpha_staged(aid, fm, prefix))
        attached_ids.append(aid)
    if attached_ids:
        tsum = catalog["trainingSemantics"]
        for key, count in (("updatedActionIds", "updatedActionCount"), ("definitionCompleteIds", "definitionCompleteCount")):
            tsum[key].extend(i for i in attached_ids if i not in tsum[key])
            tsum[count] = len(tsum[key])
        for batch in sorted(set(batches.values())):
            ids = [i for i in attached_ids if batches[i] == batch]
            catalog["sourceRuns"].append({"batch": batch, "commit": META_BASE if batch == "fitness-meta-r1" else FIX_COMMIT,
                                          "selectedActions": len(ids), "mediaSet": MEDIA_SET})
        catalog.update(readyCount=len(catalog["actions"]), totalCount=len(catalog["actions"]))

    # ---- user-fix-r1 (2026-12-05, mhgd): every doseRange widened by the r1 rule, scenes of 4 r2-v44 records follow ai-tags
    dose_widened, scenes_fixed, equipment_fixed, tempo_fixed = {}, {}, {}, []
    drills_by = {d["id"]: d for d in semantic["drills"]}
    for a in catalog["actions"]:
        aid, dd = a["id"], a.get("defaultDose")
        if aid in SCENES_FROM_AI_TAGS:
            new_sc = [sc for sc in load(ROOT / f"catalog/ai-tags/actions/{aid}.json")["scenes"] if sc in tax["scenes"]]
            if new_sc != a.get("scenes"):
                scenes_fixed[aid] = {"from": a.get("scenes"), "to": new_sc}
                a["scenes"], a["scenesSource"] = new_sc, "ai-tags-canonical-scene-intersection (audit-r1-user-fix-r1)"
        if aid in USERFIX_EQUIPMENT:
            add, rem = USERFIX_EQUIPMENT[aid]
            eq = [c for c in a["equipment"] if c not in rem] + [c for c in add if c not in a["equipment"]]
            for code in eq:
                ensure_tax("equipment", code)
            if eq != a["equipment"]:
                equipment_fixed[aid] = {"from": a["equipment"], "to": eq}
                a["equipment"] = eq
                a["equipmentZh"] = "、".join(tax["equipment"][c]["zh"] for c in eq)
        if aid in USERFIX_TEMPO:
            text = load(ROOT / f"catalog/production/v3-text/{aid}.json")
            ex = a["rhythm"].get("execution") or {}
            want = {**text["training"], **({"startingSide": text["startingSide"]} if text["unilateral"] else {})}
            if isinstance(ex.get("phases"), str):  # r2-v44 string form: keep the form, refresh the values
                want = {**want, "phases": "; ".join(f"{p['id']}={p['seconds']:g}s" for p in text["training"]["phases"]),
                        **({"reps": text["defaultDose"]["reps"]} if "reps" in text["defaultDose"] else {})}
                want = {k: want[k] for k in ("kind", "leadSeconds", "phases", "source", "reps", "perSide", "repUnit", "startingSide") if k in want}
            if want != ex:
                tempo_fixed.append(aid)
                a["rhythm"]["execution"] = want
        if dd and aid not in FIXED_DOSE_RANGE:
            new = widened_range(dd, a.get("doseRange"))
            if new != a.get("doseRange"):
                dose_widened[aid] = {"from": a.get("doseRange"), "to": new}
                a["doseRange"], a["doseRangeSource"] = new, USERFIX_DOSE_SOURCE
        if dd:
            require(dose_range_ok(dd, a.get("doseRange")), f"{aid}: doseRange {a.get('doseRange')} vs defaultDose {dd}")
        d = drills_by.get(aid)
        if d is not None:
            for k in ("doseRange", "scenes", "defaultDose", "equipment"):
                if k in d and k in a:
                    d[k] = a[k]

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
        media = ("render-pending" if aid in unrendered else "never-rendered-for-app-pack")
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
    require(not any(".loop.720." in o["path"] or "/r2-v45/" in o["path"] for o in mobjs),
            "catalog still references a fitness-meta-r1 opaque loop or an r2-v45 still")
    require({o["path"] for o in mobjs} - {o["path"] for x in json.loads(base_raw)["actions"] for o in x["files"].values()}
            == {m["path"] for m in media_staged if m["inCatalog"]}, "new catalog media differ from the receipts")
    md.update(version=f"posehub-app-pack-{PACK}", voiceFiles=n, voiceBytes=b,
              mediaFiles=len(mobjs), mediaBytes=sum(o["bytes"] for o in mobjs),
              note=f"{PACK} 候选（全库审核 r1 + fix-r1）：r2-v44 的 340 项按审核后文本刷新文案、voiceGuide 与改动句语音；"
                   f"s-9090、h-short-side-plank 换 fix-r1 新成片；新增共用词 4 个；新增 {len(attached_ids)} 条动作，"
                   f"全部为 SDK 标准透明成片（{MEDIA_SET}，releaseEligible false）；缺成片 {len(pending)} 条见 pending-actions.json。")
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
    require(set(dose_aligned) == set(DOSE_RANGE_ALIGN), f"doseRange align missed {sorted(set(DOSE_RANGE_ALIGN) - set(dose_aligned))}")
    require(set(cover_frames()) == set(remediated) | set(attached_ids), "cover-frames.json ids != fix-r1 rendered actions")
    bad_dose = [x["id"] for x in catalog["actions"] if x.get("defaultDose") and not dose_range_ok(x["defaultDose"], x.get("doseRange"))]
    require(not bad_dose, f"doseRange vs defaultDose: {bad_dose}")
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
        "mediaAttachedByBatch": {b: sorted(i for i in attached_ids if batches[i] == b) for b in sorted(set(batches.values()))},
        "mediaReplacedV44": remediated, "doseRangeReset": dose_range_reset,
        "doseRangeAligned": dose_aligned, "doseRangeRederivedFromDefaultDose": dose_rederived,
        "userFixR1": {"doseRangeWidened": dose_widened, "fixedDoseRangeKept": FIXED_DOSE_RANGE, "scenesFixed": scenes_fixed,
                      "equipmentFixed": equipment_fixed, "executionTempoFixed": sorted(tempo_fixed)},
        "coverFrames": {"source": str(COVER_FRAMES), "sha256": frc(COVER_FRAMES)["sha256"], "count": len(cover_frames()),
                        "changedFromStillAt": dict(sorted(cover_changed.items()))}, "reframed": reframed,
        "doseRangeKeysDifferFromDefaultDose": sorted(x["id"] for x in catalog["actions"] if x.get("doseRange") and
                                                    set(x["doseRange"]) != {k for k in x["defaultDose"] if k != "mode"}),
        "pendingNoMedia": sorted(p["id"] for p in pending),
        "mediaFiles": md["mediaFiles"], "mediaBytes": md["mediaBytes"],
        "mediaUploadPendingObjects": sum(1 for m in media_staged if not m["alreadyOnR2"]),
        "mediaUploadPendingBytes": sum(m["bytes"] for m in media_staged if not m["alreadyOnR2"]),
        "mediaAlreadyOnR2Objects": sum(1 for m in media_staged if m["alreadyOnR2"]),
    }
    media_receipts = {"mediaSet": MEDIA_SET, "receipts": {g: str(FIX_MEDIA / f"{g}-receipts.json") for g in ("g1", "g2", "g3", "g4")},
                      "g2CheckedAt": load(FIX_MEDIA / "g2-receipts.json")["checkedAt"], "reframed": reframed,
                      "byId": {i: fixm[i] for i in sorted(set(attached_ids) | set(remediated))},
                      "objects": media_staged}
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
    # media files live on the render machine (g1/g3/g4) or on R2 (g2); the pack only carries their receipts.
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
              "bytes": m["bytes"], "sha256": m["sha256"], "inCatalog": m["inCatalog"], "alreadyOnR2": m["alreadyOnR2"],
              "localFile": False, "source": m["source"]} for m in media_staged]
    plan += [{"path": p, "objectKey": f"pack/{PACK}/{p}", "kind": "catalog", "contentType": "application/json",
              "inCatalog": True, **rc(payloads[p])} for p in ("catalog/catalog.json", "report.json", "voice-receipts.json", "media-receipts.json", "catalog.json")]
    (out / "plan.json").write_bytes(dump(plan))
    print(json.dumps({k: report[k] for k in ("catalog", "actions", "pendingActions", "stagedVoiceObjects",
                                             "stagedVoiceBytes", "voiceFiles", "voiceSources")}, ensure_ascii=False))
    print("textChanged", len(text_changed), "byAudit", len(audit_changed), "guideRebuilt", len(guide_rebuilt),
          "voiceReplacedActions", len(voice_replaced), "missingVoiceInCatalog", len(missing_voice),
          "pendingMissingVoice", len(pend_missing_voice), "taxAdded", tax_added,
          "mediaAttached", len(attached_ids), "remediated", remediated, "pending", len(pending),
          "mediaUploadPending", report["mediaUploadPendingObjects"], report["mediaUploadPendingBytes"])


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--source-commit", required=True)
    ap.add_argument("--published-at", default=datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds"))
    a = ap.parse_args()
    build(a.out.resolve(), a.source_commit, a.published_at)


if __name__ == "__main__":
    main()
