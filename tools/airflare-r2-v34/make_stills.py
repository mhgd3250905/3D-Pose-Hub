#!/usr/bin/env python3
"""Air Flare r2-v34 静帧排版：5 张阶段透明封面 + 1 张首启透明人物图（render-airflare-r2v34.mjs 调用；也可单独重跑，只读 job.json 里的原图）。

规格 = Flare（mhgd3250905/3D-Body app/）现用图，透明背景、只有人物（无特效 / 投影）：
  - 角度封面「Flare 角度封面」：app/assets/angles/v5-phase-{9..16}.webp —— 900×1000 RGBA WebP（VP8X + ALPH，有损色 + 透明），
    人物外接框按比例缩放后放进居中的 792×880 框（左右各 54、上下各 60 px；8 张实测：宽受限时 x 54…846、高受限时 y 60…940，水平居中 cx = 0.500）；
    webp 用在训练台 / 计划列表 / 计划详情（flare_training_hub_page.dart:360、plans_page.dart:911、flare_plan_detail_page.dart:679）。
    （Flare 另有同名 .png = 同一张图缩到 459×510，「上次训练」卡片用（plans_page.dart:472）；AF 目录字段 motionTrack.phaseCovers 由 App 定死为
    每个 coverFrame 一个文件描述，所以 AF 只出 webp，不出 png —— hark-mhgd 2026-11-29 16:18。）
  - 首启图「Flare 首启图」：app/assets/public_posters/flare-v5-cutout.webp —— 900×1000 RGBA WebP，欢迎页 WelcomePage（content_pages.dart:152，BoxFit.contain）；
    人物外接框 (132,104)–(790,813)（658×709，中心 461 / 458.5）。AF 首启图按比例缩放后放进同一个框、同一个中心。
  抠图：bodyL / bodyD 双底色（= tools/v5/thomas/merge-shadow.py matte()，alpha = 1 − (L − D)/(BL − BD)），透明处 RGB = 0；缩放在预乘空间 LANCZOS。
  编码：WebP quality 90 / method 6（alpha 无损）；PNG optimize。

  python tools/airflare-r2-v34/make_stills.py --job <work>/job.json --out <out>/stills/breaking-airflare
  python tools/airflare-r2-v34/make_stills.py --qa-sheet <packages/breaking-airflare/v5-toon> <stills dir> <out.jpg>
"""
import argparse, hashlib, json, os, sys
import numpy as np
from PIL import Image

ID = "breaking-airflare"
SPEC = {
    "phase-cover": {"canvas": (900, 1000), "box": (54, 60, 846, 940), "png": None, "ref": "3D-Body app/assets/angles/v5-phase-{9..16}.webp"},
    "onboarding": {"canvas": (900, 1000), "box": (132, 104, 790, 813), "png": None, "ref": "3D-Body app/assets/public_posters/flare-v5-cutout.webp"},
}
WEBP = {"quality": 90, "method": 6}


def hexrgb(h):
    h = h.lstrip("#"); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255


def matte(pl, pd, BL, BD):
    L = np.asarray(Image.open(pl).convert("RGB"), np.float32) / 255
    D = np.asarray(Image.open(pd).convert("RGB"), np.float32) / 255
    a = np.clip(1 - ((L - D) / (BL - BD)).mean(-1), 0, 1)
    a[a < 1.5 / 255] = 0
    c = (L - BL * (1 - a)[..., None]) / np.maximum(a, 1e-6)[..., None]
    c[a == 0] = 0
    return np.dstack([np.clip(c, 0, 1), a])


def to_img(f):
    return Image.fromarray((np.clip(f, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")


def clean(im):
    """透明像素 RGB 归零（WebP / PNG 都不留底色残值）。"""
    a = np.asarray(im).copy(); a[a[..., 3] == 0, :3] = 0
    return Image.fromarray(a, "RGBA")


def resize(im, wh):
    return clean(im.convert("RGBa").resize(wh, Image.LANCZOS).convert("RGBA"))


def place(fig, kind):
    S = SPEC[kind]; W, H = S["canvas"]; x0, y0, x1, y1 = S["box"]; bw, bh = x1 - x0, y1 - y0
    k = min(bw / fig.width, bh / fig.height)
    w, h = max(1, round(fig.width * k)), max(1, round(fig.height * k))
    fr = resize(fig, (w, h))
    cv = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    cv.alpha_composite(fr, (round((x0 + x1) / 2 - w / 2), round((y0 + y1) / 2 - h / 2)))
    return clean(cv), k


def sha_file(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def check(p, kind, variant):
    """读回成品核：尺寸 / RGBA / 四角透明 / 人物外接框在规格框内且至少一边贴框（±3 px）。"""
    im = Image.open(p); probs = []
    S = SPEC[kind]; W, H = S["canvas"] if variant == "webp" else S["png"]
    if im.size != (W, H): probs.append(f"{os.path.basename(p)} 尺寸 {im.size} ≠ {(W, H)}")
    if "A" not in im.getbands(): probs.append(f"{os.path.basename(p)} 没有透明通道")
    im = im.convert("RGBA"); a = im.getchannel("A")
    if any(a.getpixel(xy) != 0 for xy in ((0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1))): probs.append(f"{os.path.basename(p)} 四角不透明")
    bb = a.point(lambda v: 255 if v > 8 else 0).getbbox()
    s = 1 if variant == "webp" else S["png"][0] / S["canvas"][0]
    x0, y0, x1, y1 = (v * s for v in S["box"])
    tol = 3
    if not bb or bb[0] < x0 - tol or bb[1] < y0 - tol or bb[2] > x1 + tol or bb[3] > y1 + tol: probs.append(f"{os.path.basename(p)} 人物框 {bb} 超出规格框 {(x0, y0, x1, y1)}")
    elif not (abs(bb[0] - x0) <= tol and abs(bb[2] - x1) <= tol) and not (abs(bb[1] - y0) <= tol and abs(bb[3] - y1) <= tol):
        probs.append(f"{os.path.basename(p)} 人物框 {bb} 没有贴满规格框的宽或高 {(x0, y0, x1, y1)}")
    return bb, probs


def make(job_path, out):
    J = json.load(open(job_path, encoding="utf-8"))
    BL, BD = hexrgb(J["bgLight"]), hexrgb(J["bgDark"])
    raw = {r["trackFrame"]: r for r in J["raw"]}
    os.makedirs(out, exist_ok=True)
    files, problems = [], []
    figs = {}
    for f, r in raw.items():
        im = to_img(matte(r["bodyL"], r["bodyD"], BL, BD))
        bb = im.getchannel("A").getbbox()
        if not bb: problems.append(f"f{f} 抠图后全空"); continue
        if bb[0] == 0 or bb[1] == 0 or bb[2] == im.width or bb[3] == im.height: problems.append(f"f{f} 人物碰到渲染窗口边缘 {bb}（取景边距不够）")
        figs[f] = (im.crop(bb), bb)
    for s in J["stills"]:
        if s["trackFrame"] not in figs: continue
        fig, rbb = figs[s["trackFrame"]]
        kind = s["kind"]
        cv, k = place(fig, kind)
        base = f"{ID}.phase-{s['key']}.cover.alpha" if kind == "phase-cover" else f"{ID}.onboarding.alpha"
        outs = [("webp", base + ".webp", cv)]
        if SPEC[kind]["png"]: outs.append(("png", base + ".png", resize(cv, SPEC[kind]["png"])))
        for variant, name, im in outs:
            p = os.path.join(out, name)
            if variant == "webp": im.save(p, "WEBP", quality=WEBP["quality"], method=WEBP["method"], lossless=False, exact=False)
            else: im.save(p, "PNG", optimize=True)
            bb, pr = check(p, kind, variant); problems += pr
            files.append({"key": s["key"], "kind": kind, "variant": variant, "trackFrame": s["trackFrame"], "file": name,
                          "width": Image.open(p).width, "height": Image.open(p).height, "bytes": os.path.getsize(p), "sha256": sha_file(p),
                          "figureBox": list(bb) if bb else None, "renderBox": list(rbb), "scale": round(k, 5)})
    if len(files) != 6: problems.append(f"成品 {len(files)} 个 ≠ 6（5 阶段封面 webp + 首启 webp）")
    man = {"format": "airflare-stills@1", "id": ID, "renderScript": J.get("renderScript"), "camera": J.get("camera"), "fx": J.get("fx"), "margin": J.get("margin"),
           "body": J.get("body"), "spec": {k: {**v, "webp": WEBP} for k, v in SPEC.items()},
           "raw": [{k: r[k] for k in ("trackFrame", "window", "size", "crotchfix") if k in r} for r in J["raw"]],
           "files": files, "problems": problems, "complete": not problems and len(files) == 6}
    mp = os.path.join(out, "stills-manifest.json")
    if problems:
        open(mp + ".failed.json", "w", encoding="utf-8").write(json.dumps(man, ensure_ascii=False, indent=1) + "\n")
        print("\n".join(problems)); sys.exit(1)
    open(mp, "w", encoding="utf-8").write(json.dumps(man, ensure_ascii=False, indent=1) + "\n")
    print(json.dumps({"ok": True, "files": [f"{x['file']} {x['width']}x{x['height']} {x['bytes']} {x['sha256'][:12]}" for x in files]}, ensure_ascii=False))


def checker(w, h, n=20):
    a = np.indices((h, w)).sum(0) // n % 2
    g = np.where(a[..., None] == 1, 200, 235).astype(np.uint8)
    return Image.fromarray(np.repeat(g, 3, -1), "RGB").convert("RGBA")


def qa_sheet(skin_dir, sdir, out):
    M = json.load(open(os.path.join(sdir, "stills-manifest.json"), encoding="utf-8"))
    tiles = []
    for f in ("light/start.720.png", "light/peak.720.png", "light/end.720.png", "dark/cover.720.jpg"):
        p = os.path.join(skin_dir, f)
        tiles.append(Image.open(p).convert("RGB").resize((360, 360)) if os.path.isfile(p) else Image.new("RGB", (360, 360), (255, 0, 255)))
    st = []
    for x in M["files"]:
        if x["variant"] != "webp": continue
        im = Image.open(os.path.join(sdir, x["file"])).convert("RGBA"); bg = checker(*im.size); bg.alpha_composite(im)
        st.append(bg.convert("RGB").resize((324, 360)))
    W = max(4 * 360, len(st) * 324)
    sheet = Image.new("RGB", (W, 720), (255, 255, 255))
    for i, t in enumerate(tiles): sheet.paste(t, (i * 360, 0))
    for i, t in enumerate(st): sheet.paste(t, (i * 324, 360))
    sheet.save(out, quality=85)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--job"); ap.add_argument("--out"); ap.add_argument("--qa-sheet", nargs=3)
    a = ap.parse_args()
    if a.qa_sheet: qa_sheet(*a.qa_sheet)
    elif a.job and a.out: make(a.job, a.out)
    else: ap.error("--job + --out 或 --qa-sheet")
