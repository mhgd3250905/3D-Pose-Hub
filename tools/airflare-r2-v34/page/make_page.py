#!/usr/bin/env python3
"""生成 / 核对 AF 专用渲染页 r2-v34（move-airflare.js / move-airflare.html）。

  python3 tools/airflare-r2-v34/page/make_page.py           # 按 af-page-patches.json 从共用 move.js / move.html 生成
  python3 tools/airflare-r2-v34/page/make_page.py --check   # 只核对：仓库里的 AF 页 = 生成结果，且换回补丁 = 共用页原字节

共用渲染页（tools/v5/breaking/move.js / move.html）只读，一个字节都不改。行尾按 LF 比（.gitattributes：*.js / *.html eol=lf）。
"""
import hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PATCHES = os.path.join(HERE, "af-page-patches.json")
OUT_JS, OUT_HTML = os.path.join(HERE, "move-airflare.js"), os.path.join(HERE, "move-airflare.html")
OPEN, CLOSE = "// >>> AF-R2V34 ", "// <<< AF-R2V34"
HEADER = ("// AF 专用渲染页 r2-v34（只给 breaking-airflare 用）= tools/v5/breaking/move.js + 下面 6 段 AF-R2V34 标记块（tools/airflare-r2-v34/page/af-page-patches.json；"
          "make_page.py 生成）。定稿身体 = af-crotch-preview ?model=v3r3&skin=toon&hair=spiky：coach-v3r3 → toon-r5（刺猬头 hair-v3r5）→ r7 crotchfix → crotchfix-v3.1 → fx；无 wristfix。")


def sha(b): return hashlib.sha256(b).hexdigest()
def lf(p): return open(os.path.join(ROOT, p), "rb").read().decode("utf-8").replace("\r\n", "\n")


def build():
    P = json.load(open(PATCHES, encoding="utf-8"))
    js, html = lf(P["shared"]["js"]), lf(P["shared"]["html"])
    if sha(js.encode()) != P["shared"]["jsSha256"] or sha(html.encode()) != P["shared"]["htmlSha256"]:
        raise SystemExit("共用渲染页变了（AF 页是按 @091e9057 版本拷的），停下")
    lines = js.split("\n")
    for p in P["patches"]:
        o = p["orig"]
        hits = [i for i in range(len(lines) - len(o) + 1) if lines[i:i + len(o)] == o]
        if len(hits) != 1: raise SystemExit(f"补丁 {p['tag']}：原行在共用页里出现 {len(hits)} 次（应 1 次）")
        i = hits[0]
        block = [OPEN + p["tag"] + " — " + p["why"]] + p["lines"] + [CLOSE]
        if p["mode"] == "replace": lines[i:i + len(o)] = block
        elif p["mode"] == "insertAfter": lines[i + len(o):i + len(o)] = block
        else: raise SystemExit(f"补丁 {p['tag']} mode {p['mode']}")
    out_js = HEADER + "\n" + "\n".join(lines)
    out_html = html.replace('src="./move.js"', 'src="./move-airflare.js"')
    if out_html == html: raise SystemExit("move.html 里没有 ./move.js")
    return P, out_js, out_html


def revert(P, js):
    """AF 页换回补丁 → 应 = 共用 move.js（测试 / 渲染脚本都按这个规则核）。"""
    if not js.startswith(HEADER + "\n"): raise SystemExit("AF 页缺头注释")
    body = js[len(HEADER) + 1:]
    tags = [p["tag"] for p in P["patches"]]
    pat = re.compile(re.escape(OPEN) + r"([a-z0-9-]+) — [^\n]*\n(?:.*\n)*?" + re.escape(CLOSE) + r"\n")
    found = [m.group(1) for m in pat.finditer(body)]
    if sorted(found) != sorted(tags) or len(found) != len(tags): raise SystemExit(f"AF 页标记块 {found} ≠ {tags}")
    byTag = {p["tag"]: p for p in P["patches"]}
    def sub(m):
        p = byTag[m.group(1)]
        return ("\n".join(p["orig"]) + "\n") if p["mode"] == "replace" else ""
    out = pat.sub(sub, body)
    return out


def main():
    P, js, html = build()
    if "--check" in sys.argv:
        bad = []
        if lf(os.path.relpath(OUT_JS, ROOT)) != js: bad.append("move-airflare.js ≠ 生成结果")
        if lf(os.path.relpath(OUT_HTML, ROOT)) != html: bad.append("move-airflare.html ≠ 生成结果")
        if sha(revert(P, lf(os.path.relpath(OUT_JS, ROOT))).encode()) != P["shared"]["jsSha256"]: bad.append("AF 页换回补丁 ≠ 共用 move.js")
        print(json.dumps({"ok": not bad, "problems": bad, "js": sha(js.encode()), "html": sha(html.encode())}, ensure_ascii=False))
        sys.exit(1 if bad else 0)
    open(OUT_JS, "wb").write(js.encode()); open(OUT_HTML, "wb").write(html.encode())
    print(json.dumps({"ok": True, "js": {"bytes": len(js.encode()), "sha256": sha(js.encode())}, "html": {"bytes": len(html.encode()), "sha256": sha(html.encode())}}))


if __name__ == "__main__": main()
