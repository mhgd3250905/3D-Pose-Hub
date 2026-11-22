#!/usr/bin/env python3
"""把待定项 1 的 s-9090 文字修改草稿写进发布用文字稿（只有 hark-sk/开哥 认可后才跑；跑完要提交、推送，再派发布卡）。

    python3 tools/legacy-fix-publish/apply_text_proposal.py [--check]

读 tools/legacy-fix-publish/proposals/s-9090.text-fix-draft.json，去掉 "proposal" 记录，写回 catalog/production/legacy-fix-r1/text/s-9090.json
（indent 1，与现文件同格式）。写之前用 tools/action-package-v3/text.py 的同一套规则核对（只放过旧动作修复的未审 reviewStatus）。
--check：只核对、打印 JSON，不写文件。最后一行打印 JSON（ok）。
"""
import argparse, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "action-package-v3"))
SRC = os.path.join(HERE, "proposals", "s-9090.text-fix-draft.json")
DST = os.path.join(ROOT, "catalog", "production", "legacy-fix-r1", "text", "s-9090.json")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    import text as T
    T.REVIEW = set(T.REVIEW) | {"unreviewed-legacy-fix-r1", "user-selected-legacy-fix-r1"}
    p = json.load(open(SRC, encoding="utf-8"))
    t = {k: v for k, v in p.items() if k != "proposal"}
    errs = T.validate(t, "s-9090")
    if errs or a.check:
        print(json.dumps({"ok": not errs, "check": True, "problems": errs}, ensure_ascii=False)); return 1 if errs else 0
    with open(DST, "w", encoding="utf-8", newline="\n") as f: f.write(json.dumps(t, ensure_ascii=False, indent=1) + "\n")
    print(json.dumps({"ok": True, "wrote": os.path.relpath(DST, ROOT)}, ensure_ascii=False)); return 0


if __name__ == "__main__": sys.exit(main())
