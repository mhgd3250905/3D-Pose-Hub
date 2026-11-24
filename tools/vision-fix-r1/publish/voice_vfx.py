#!/usr/bin/env python3
"""vision-fix-r1（r2-v25）语音核对。照抄 tools/legacy-fix-r2/publish/voice_lfx2.py（r2-v24）。本次文案、语音都不动，应当 0 段新语音。
只读（不合成、不联网）：

  python tools/vision-fix-r1/publish/voice_vfx.py --dry-run

对名单 21 个动作逐个核对 base-r2-v24 目录：
  1. 讲解句（动作名、开组要领、三句相位、voiceGuide 自写句，中英）与该动作 voice.files 里录音的文字逐字相同（textMismatch = 0、missingClips = 0）。
     build_r2_v25.py 不改目录文字、voice、voiceGuide（逐字段核对），所以 r2-v25 里这些句子与录音仍一致 → 不需要新语音（clips = 0）。
  2. fixed 9 个的 vision-fix-r1 新配方里，文字字段（nameZh 等）与 r2-v24 配方不同又与目录不同的，列在 recipeTextDiff（只报告；目录文字来自 v3-text 文字稿，配方文字不进目录）。
最后一行 JSON：{"ok", "clips", "actions", "checkedSentences", "textMismatch", "missingClips", "recipeTextDiff", "report"}。ok 才退出码 0。
"""
import argparse, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

LANGS = ("zh", "en")
TEXT_KEYS = ("nameZh", "nameEn", "purpose", "purposeEn", "cues", "cuesEn", "primaryCue", "phases")


def wanted(a):
    """{(clipId, lang): text}，与 build_r2_v23.wanted_clips 同一规则，取目录字段。"""
    out = {}
    names = {"zh": a["nameZh"], "en": a["nameEn"]}
    pc = a["primaryCue"]
    prim = {"zh": a["cues"]["zh"][pc], "en": a["cuesEn"][pc]}
    for lang in LANGS:
        out[("name", lang)] = names[lang]
        out[("primaryCue", lang)] = prim[lang]
        for k in ("start", "peak", "end"):
            out[(f"phase.{k}", lang)] = a["phases"][k][lang]
    g = a.get("voiceGuide") or {}
    for sec in ("set", "reminders", "steps"):
        for x in g.get(sec) or []:
            if isinstance(x, dict) and x.get("clipId"):
                for lang in LANGS: out[(x["clipId"], lang)] = x[lang]
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dry-run", action="store_true"); ap.add_argument("--out")
    a = ap.parse_args()
    cat = json.loads(gitbytes.blob(os.path.join(HERE, "base-r2-v24", "catalog.json")))
    acts = json.loads(gitbytes.blob(os.path.join(HERE, "actions-vfx.json")))
    by = {x["id"]: x for x in cat["actions"]}
    problems, sentences, mism, miss, rdiff = [], 0, 0, 0, {}
    for e in acts["actions"]:
        i = e["id"]; x = by[i]
        files = {(f["clipId"], f["language"]): f.get("text") for f in (x.get("voice") or {}).get("files", [])}
        for k, t in wanted(x).items():
            sentences += 1
            if k not in files: miss += 1; problems.append(f"{i}: 缺录音 {k[1]}/{k[0]}")
            elif files[k] != t: mism += 1; problems.append(f"{i}: 录音文字与目录不同 {k[1]}/{k[0]}")
        if e["kind"] == "fixed":
            rec = json.loads(gitbytes.blob(e["recipe"], e["source"]))
            try: old = json.loads(gitbytes.blob(e["prev"]["recipe"], e["prev"]["renderCommit"] or "HEAD"))
            except gitbytes.BlobError: old = {}
            d = {k: {"recipe": rec[k], "prevRecipe": old.get(k), "catalog": x.get(k)} for k in TEXT_KEYS
                 if k in rec and rec[k] != x.get(k) and rec[k] != old.get(k)}
            if d: rdiff[i] = d
    ok = not problems
    out = {"ok": ok, "dryRun": True, "clips": 0, "actions": len(acts["actions"]), "checkedSentences": sentences, "textMismatch": mism,
           "missingClips": miss, "recipeTextDiff": rdiff, "problems": problems[:30], "problemCount": len(problems),
           "report": f"vision-fix-r1 语音核对：{len(acts['actions'])} 个动作 {sentences} 句（中英分计）录音文字与目录一致，新语音 0 段；"
                     f"新配方文字与目录不同（只报告，不进目录）{len(rdiff)} 个" + ("" if ok else f"；问题 {len(problems)} 条")}
    if a.out and not a.dry_run:
        out["note"] = "没有要合成的句子（clips = 0），未写任何文件"
    print(json.dumps(out, ensure_ascii=False)); sys.exit(0 if ok else 1)


if __name__ == "__main__": main()
