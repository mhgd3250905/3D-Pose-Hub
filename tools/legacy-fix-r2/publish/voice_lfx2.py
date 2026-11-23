#!/usr/bin/env python3
"""旧动作修复 r2（r2-v24）语音核对。r1 的 voice_lfx.py 只合成文字变了的句子；r2 没有文字稿目录、目录文字一律不改，所以应当 0 段新语音。
本脚本只读（不合成、不联网），证明这一点：

  python tools/legacy-fix-r2/publish/voice_lfx2.py --dry-run

对名单 137 个动作逐个核对 base-r2-v23 目录：
  1. 讲解句（动作名、开组要领、三句相位、voiceGuide 自写句，中英）与该动作 voice.files 里录音的文字逐字相同（textMismatch = 0、missingClips = 0）。
     build_r2_v24.py 不改目录文字、voice、voiceGuide（逐字段核对），所以 r2-v24 里这些句子与录音仍一致 → 不需要新语音（clips = 0）。
  2. r2 配方里新改的文字字段（nameZh / nameEn 等，与线上 r2-v23 配方不同）又与目录不同的，列在 recipeTextDiff（只报告；目录文字来自 v3-text 文字稿，配方文字不进目录）。
     h-band-biceps-curl：配方 nameZh 去掉「（带握柄）」→「站姿踩带弹力带弯举」，r2-v23 目录 nameZh 与 name 录音早已是这句，单独报 bandCurl。
最后一行 JSON：{"ok", "clips", "actions", "checkedSentences", "textMismatch", "missingClips", "recipeTextDiff", "bandCurl", "report"}。ok 才退出码 0。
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
    cat = json.loads(gitbytes.blob(os.path.join(HERE, "base-r2-v23", "catalog.json")))
    acts = json.loads(gitbytes.blob(os.path.join(HERE, "actions-r2.json")))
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
            rec = json.loads(gitbytes.blob(e["recipe"]))
            try: old = json.loads(gitbytes.blob(e["liveRecipe"]))
            except gitbytes.BlobError: old = {}
            # 只报 r2 配方新改的文字（与线上 r2-v23 配方不同、又与目录不同）；配方与目录本来就不同的旧名不算
            d = {k: {"recipe": rec[k], "liveRecipe": old.get(k), "catalog": x.get(k)} for k in TEXT_KEYS
                 if k in rec and rec[k] != x.get(k) and rec[k] != old.get(k)}
            if d: rdiff[i] = d
    bc = by["h-band-biceps-curl"]
    bcr = json.loads(gitbytes.blob("catalog/production/legacy-fix-r2/recipes/h-band-biceps-curl.json"))
    bcv = {f["language"]: f["text"] for f in bc["voice"]["files"] if f["clipId"] == "name"}
    band = {"recipeNameZh": bcr.get("nameZh"), "catalogNameZh": bc["nameZh"], "voiceNameZh": bcv.get("zh"),
            "same": bcr.get("nameZh") == bc["nameZh"] == bcv.get("zh")}
    if not band["same"]: problems.append("h-band-biceps-curl 配方 nameZh 与目录 / 录音不同（要定文字并重合成 name 语音）")
    ok = not problems
    out = {"ok": ok, "dryRun": True, "clips": 0, "actions": len(acts["actions"]), "checkedSentences": sentences, "textMismatch": mism,
           "missingClips": miss, "recipeTextDiff": rdiff, "bandCurl": band, "problems": problems[:30], "problemCount": len(problems),
           "report": f"旧动作修复 r2 语音核对：{len(acts['actions'])} 个动作 {sentences} 句（中英分计）录音文字与目录一致，新语音 0 段；"
                     f"h-band-biceps-curl 名称 配方/目录/录音 = {band['catalogNameZh']}" + ("" if ok else f"；问题 {len(problems)} 条")}
    if a.out and not a.dry_run:
        out["note"] = "没有要合成的句子（clips = 0），未写任何文件"
    print(json.dumps(out, ensure_ascii=False)); sys.exit(0 if ok else 1)


if __name__ == "__main__": main()
