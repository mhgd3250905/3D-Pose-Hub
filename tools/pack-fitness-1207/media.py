#!/usr/bin/env python3
"""Render-source resolution and App media export for the fitness-1207 pack.

Source priority per action (mhgd 2026-12-07 14:48):
  h-pistol-box-squat       -> <R1>/pistol-r3            (deep + light versions are taken from here only)
  h-prone-bench-head-lift  -> <YAO>                     (F:/PoseHub-v3/runs/20261207_fitness-yao-r1)
  any other id rendered in -> <R1> (first 21), then <R2> (last 21)
  the remaining ~206       -> the directory the inventory file names for that id (existing valid renders)
A source is a V5 action package (tools/action-package-v3/compose.py --profile tools/v5/profile-v5.json):
  packages/<id>/package.json + v5-toon/{loop.alpha.720.webm, cover.transparent.1080.png, first-frame.transparent.1080.png,
  {dark,light}/{loop.720.mp4, cover.720.jpg, thumbnail.240.jpg, start/peak/end.720.png, peak.highlight-off.720.png}} + framing.json.
Every file that package.json lists must exist with its bytes / SHA-256 (the "full set", both themes). A missing or
mismatching file makes the action incomplete; incomplete actions stop the build (exit 1) and nothing is uploaded.
If an id is only found as an App four-piece (<id>.rgb-alpha.mp4 ...) without the V5 package, it is a layout mismatch
(exit 4): the card says stop and report, because the dark/light versions cannot be verified.

App media (what the SDK downloads) is exported from the verified package, same spec as r2-v14 / r2-v18 / r2-v41:
  <id>.rgb-alpha.mp4      720x1440, RGB on top, alpha (grey) below, libx264 crf 27 preset slow yuv420p bt709 tv range, 30 fps
  <id>.cover.alpha.webp   640x640 RGBA webp q80 from cover.transparent.1080.png (peak frame = rhythm.coverFrame)
  <id>.thumbnail.alpha.webp 192x192 RGBA webp q80 from the same peak frame
If the same source directory already holds an App four-piece for the id, those bytes are used instead (spec-checked).
"""
from __future__ import annotations

from io import BytesIO
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess

import numpy as np
from PIL import Image

from common import KINDS, PACK, SPECS, frc, load, require, write_identical

HIDDEN = getattr(subprocess, "CREATE_NO_WINDOW", 0)
SKIN = "v5-toon"
THEMES = ("dark", "light")
THEME_REFS = ("video", "cover", "thumbnail", "start", "peak", "end", "peakHighlightOff")
SKIN_REFS = ("transparentLoop", "transparentCover", "transparentFirstFrame")
SPECIAL = {"h-pistol-box-squat": ("R1", "pistol-r3"), "h-prone-bench-head-lift": ("YAO", "")}
CRF, PRESET, WEBP_Q = 27, "slow", 80
if os.environ.get("P45_TEST") == "1":   # test_pack.py only: faster encodes of the fake fixtures
    PRESET = os.environ.get("P45_TEST_PRESET", PRESET)
ID_RE = re.compile(r"(?<![a-z0-9-])([a-z][a-z0-9]*(?:-[a-z0-9]+)+)(?![a-z0-9-])")
PATH_RE = re.compile(r"(?:[A-Za-z]:[\\/]|/)[^\s\"'|,;<>]+")


def norm(p):
    return Path(str(p).replace("\\", "/"))


# ---------------------------------------------------------------- inventory
def parse_inventory(path, ids):
    """id -> [candidate directories] from a free-form inventory text: every line that names exactly one of the ids
    and at least one absolute path contributes those paths (a file path contributes its parent directories)."""
    out, unparsed = {}, 0
    if path is None:
        return out, 0
    ids = set(ids)
    for line in Path(path).read_text(encoding="utf-8-sig", errors="replace").splitlines():
        names = {m for m in ID_RE.findall(line) if m in ids}
        paths = [p.rstrip(".)]") for p in PATH_RE.findall(line)]
        if len(names) == 1 and paths:
            aid = names.pop()
            for p in paths:
                lst = out.setdefault(aid, [])
                if p not in lst:
                    lst.append(p)
        elif names:
            unparsed += 1
    return out, unparsed


# ---------------------------------------------------------------- package discovery
def find_package(directory, aid, up=True):
    """Return (run_root, package_dir) of the V5 package for aid inside or at `directory`, else None.
    up=True also walks up from `directory` (an inventory path may point at packages/<id>/v5-toon/dark/...)."""
    d = norm(directory)
    if d.is_file():
        d = d.parent
    cands = []
    for _ in range(6 if up else 1):
        cands += [d / "packages" / aid, d / aid, d]
        if d.parent == d:
            break
        d = d.parent
    for c in cands:
        pj = c / "package.json"
        if pj.is_file():
            try:
                pkg = load(pj)
            except Exception:  # noqa: BLE001
                continue
            if pkg.get("actionId") == aid:
                root = c.parent.parent if c.parent.name == "packages" else c.parent
                return root, c
    return None


def find_app_set(directory, aid, depth=3):
    """App four-piece files for aid under directory (shallow walk). Returns {kind: path} (possibly partial)."""
    d = norm(directory)
    if d.is_file():
        d = d.parent
    if not d.is_dir():
        return {}
    found = {}
    base = len(d.parts)
    for cur, dirs, files in os.walk(d):
        if len(Path(cur).parts) - base >= depth:
            dirs[:] = []
        for kind, suf in KINDS.items():
            name = f"{aid}.{suf}"
            if name in files and kind not in found:
                found[kind] = Path(cur) / name
    return found


def check_package(root, pkg_dir, aid, hash_files=True):
    """Verify the V5 package: every listed file exists with its bytes / SHA. Returns (info, problems)."""
    probs = []
    pkg = load(pkg_dir / "package.json")
    if pkg.get("format") != "pose-hub-action-package-v3@1":
        probs.append(f"package.json format {pkg.get('format')}")
    skins = pkg.get("skins") or {}
    if list(skins) != [SKIN]:
        probs.append(f"皮肤 {list(skins)} ≠ [{SKIN}]")
    if (pkg.get("flags") or {}).get("sampledOnly"):
        probs.append("sampledOnly（母帧不完整）")
    if pkg.get("fps") != 30:
        probs.append(f"fps {pkg.get('fps')} ≠ 30")
    refs = []
    if pkg.get("framing"):
        refs.append(("framing", pkg["framing"]))
    else:
        probs.append("缺 framing")
    s = skins.get(SKIN) or {}
    for k in SKIN_REFS:
        if not isinstance(s.get(k), dict):
            probs.append(f"缺 {SKIN}.{k}")
        else:
            refs.append((f"{SKIN}.{k}", s[k]))
    themes = s.get("themes") or {}
    for t in THEMES:
        th = themes.get(t)
        if not isinstance(th, dict):
            probs.append(f"缺 {t} 主题（深浅两版必须都在）")
            continue
        for k in THEME_REFS:
            if not isinstance(th.get(k), dict):
                probs.append(f"缺 {t}.{k}")
            else:
                refs.append((f"{t}.{k}", th[k]))
    files = {}
    for label, ref in refs:
        rel = ref.get("path") or ""
        pp = PurePosixPath(rel)
        if not rel or pp.is_absolute() or ".." in pp.parts:
            probs.append(f"{label} 路径不合法 {rel!r}")
            continue
        fp = root.joinpath(*pp.parts)
        if not fp.is_file():
            probs.append(f"缺文件 {label}: {rel}")
            continue
        if fp.stat().st_size != ref.get("bytes"):
            probs.append(f"{label} 字节 {fp.stat().st_size} ≠ package.json {ref.get('bytes')}")
            continue
        if hash_files and frc(fp)["sha256"] != ref.get("sha256"):
            probs.append(f"{label} SHA 与 package.json 不同")
            continue
        files[label] = fp
    loop = s.get("transparentLoop") or {}
    frames = pkg.get("framesUsed")
    if loop.get("frames") is not None and loop.get("frames") != frames:
        probs.append(f"透明循环帧数 {loop.get('frames')} ≠ framesUsed {frames}")
    peak = (pkg.get("keyframes") or {}).get("peak")
    if not isinstance(frames, int) or frames <= 0 or not isinstance(peak, int) or not 0 <= peak < frames:
        probs.append(f"帧数 / 封面帧不合法 frames={frames} peak={peak}")
    info = {"root": str(root), "package": str(pkg_dir), "packageJson": frc(pkg_dir / "package.json"),
            "recipe": pkg.get("recipe"), "frames": frames, "fps": pkg.get("fps"), "coverFrame": peak,
            "durationSeconds": pkg.get("durationSeconds"), "files": {k: str(v) for k, v in files.items()},
            "fileCount": len(files)}
    return info, probs


# ---------------------------------------------------------------- masters-only renders -> V5 package
def find_masters(directory, aid, up=True, depth=0):
    """Return the dir X holding X/masters/<aid>/layer-manifest.json for aid at / around `directory`, else None.
    up=True walks up (an inventory path may name masters/<id>/layer-manifest.json or <id>/<id>.light.rgb-alpha.mp4);
    depth>0 also walks down that many levels (a priority run dir holds <run>/<id>/masters/<id>/)."""
    d0 = norm(directory)
    d = d0.parent if d0.is_file() else d0
    for _ in range(6 if up else 1):
        for c in (d, d / aid):
            if (c / "masters" / aid / "layer-manifest.json").is_file():
                return c
        if d.parent == d:
            break
        d = d.parent
    if depth and d0.is_dir():
        base = len(d0.parts)
        for cur, dirs, _files in os.walk(d0):
            cur = Path(cur)
            dirs[:] = [x for x in dirs if x not in ("node_modules", "__pycache__", "packages") and not x.startswith("vite")]
            if (cur / "masters" / aid / "layer-manifest.json").is_file():
                return cur
            if len(cur.parts) - base >= depth:
                dirs[:] = []
    return None


def link_dir(link, target):
    """Read-only link to an existing render dir (NTFS junction on Windows, symlink elsewhere); never copies or writes
    into the target."""
    link.parent.mkdir(parents=True, exist_ok=True)
    if link.exists() or link.is_symlink():
        return
    if os.name == "nt":
        r = subprocess.run(["cmd", "/c", "mklink", "/J", str(link), str(target)], capture_output=True, text=True,
                           creationflags=HIDDEN)
        if r.returncode != 0:
            raise RuntimeError(f"mklink /J {link} -> {target}: {(r.stdout + r.stderr).strip()}")
    else:
        os.symlink(target, link, target_is_directory=True)


def plan_compose(ids, roots, inventory):
    """Which ids need a package composed from masters, and from where.
    Priority ids (SPECIAL / R1 / R2): masters there are today's renders and always win over older inventory copies, so a
    priority dir holding masters but no package is composed. Other ids: composed only when no inventory path leads to a
    V5 package. Returns (plan{id: {'from', 'masters'}}, have{id: label}, none[{id, tried}])."""
    inv, _ = parse_inventory(inventory, ids)
    plan, have, none = {}, {}, []
    for aid in ids:
        if aid in SPECIAL:
            key, sub = SPECIAL[aid]
            prio = [(key, norm(roots[key]) / sub if sub else norm(roots[key]))]
        else:
            prio = [("R1", norm(roots["R1"])), ("R2", norm(roots["R2"]))]
        tried, done = [], False
        for label, d in prio:
            tried.append(str(d))
            if not d.exists():
                continue
            if find_package(d, aid, up=False) or find_package(d / aid, aid, up=False):
                have[aid] = label
                done = True
                break
            m = find_masters(d, aid, up=False, depth=3)
            if m:
                plan[aid] = {"from": label, "masters": str(m / "masters" / aid)}
                done = True
                break
        if done:
            continue
        paths = [norm(p) for p in inv.get(aid, [])]
        if any(p.exists() and find_package(p, aid, up=True) for p in paths):
            have[aid] = "inventory"
            continue
        for p in paths:
            tried.append(str(p))
            m = find_masters(p, aid, up=True) if p.exists() else None
            if m:
                plan[aid] = {"from": "inventory", "masters": str(m / "masters" / aid)}
                break
        else:
            none.append({"id": aid, "reason": "既没有 V5 成片包，也找不到母帧（masters/<id>/layer-manifest.json）", "tried": tried})
    return plan, have, none


def compose_one(work, aid, item, repo, profile):
    """<work>/<id>/masters/<id> -> junction to the render's masters; compose.py writes <work>/<id>/packages/<id>/.
    Idempotent: a valid package there is kept; a half-written one is moved aside and composed again."""
    root = norm(work) / aid
    pkg = root / "packages" / aid
    if (pkg / "package.json").is_file():
        try:
            if load(pkg / "package.json").get("actionId") == aid:
                return {"id": aid, "status": "kept", "from": item["from"]}
        except Exception:  # noqa: BLE001
            pass
    if pkg.exists():
        n = 1
        while (root / "packages" / f"{aid}.failed-{n}").exists():
            n += 1
        pkg.rename(root / "packages" / f"{aid}.failed-{n}")
    link_dir(root / "masters" / aid, Path(item["masters"]))
    root.joinpath("origin.json").write_bytes(
        (json.dumps({"id": aid, "from": item["from"], "masters": item["masters"]}, ensure_ascii=False) + "\n").encode("utf-8"))
    env = dict(os.environ, PYTHONUTF8="1", PYTHONIOENCODING="utf-8")
    cmd = [os.environ.get("P45_PYTHON") or __import__("sys").executable, str(Path(repo) / "tools/action-package-v3/compose.py"),
           "--root", str(root), "--id", aid, "--profile", str(profile)]
    if os.environ.get("P45_TEST") == "1" and os.environ.get("P45_COMPOSE"):
        cmd = [__import__("sys").executable, os.environ["P45_COMPOSE"], "--root", str(root), "--id", aid]
    r = subprocess.run(cmd, capture_output=True, env=env, creationflags=HIDDEN)
    out = (r.stdout + r.stderr).decode("utf-8", errors="replace").strip().splitlines()
    if r.returncode != 0 or not (pkg / "package.json").is_file():
        return {"id": aid, "status": "failed", "from": item["from"], "exit": r.returncode, "log": out[-12:]}
    return {"id": aid, "status": "composed", "from": item["from"]}


# ---------------------------------------------------------------- resolution
def resolve(ids, roots, inventory, hash_files=True, composed=None):
    """roots = {'R1': dir, 'R2': dir, 'YAO': dir}. Returns (sources{id: info}, missing[{id, reason}], mismatch[...], notes).
    composed: the work dir `build_pack.py compose` wrote V5 packages into (from masters-only renders); a package there
    wins, since compose only writes one when no priority dir / inventory copy held a package for that id."""
    inv, unparsed = parse_inventory(inventory, ids)
    sources, missing, mismatch, notes = {}, [], [], []
    if unparsed:
        notes.append(f"盘点清单里有 {unparsed} 行同时出现多个动作 ID（未用于定位）")
    for aid in ids:
        tried = []
        if aid in SPECIAL:
            key, sub = SPECIAL[aid]
            order = [(key, norm(roots[key]) / sub if sub else norm(roots[key]), False)]
        else:
            order = [("R1", norm(roots["R1"]), False), ("R2", norm(roots["R2"]), False)]
            order += [("inventory", norm(p), True) for p in inv.get(aid, [])]
        if composed:
            cd = norm(composed) / aid
            origin = (cd / "origin.json")
            label = load(origin).get("from", "inventory") if origin.is_file() else "inventory"
            order = [(label, cd, False)] + order
        hit = app_only = None
        for label, d, up in order:
            tried.append(str(d))
            if not d.exists():
                continue
            f = find_package(d, aid, up=up)
            if f:
                hit = (label, f)
                break
            if app_only is None and label != "inventory" and find_app_set(d, aid, depth=4).keys() == set(KINDS):
                app_only = str(d)
            if app_only is None and label == "inventory" and find_app_set(d, aid).keys() == set(KINDS):
                app_only = str(d)
            if label in ("R1", "R2", "YAO") and app_only:
                break   # a priority dir holds this id (as App files only): do not fall through to older renders
        if hit is None and app_only:
            mismatch.append({"id": aid, "where": app_only, "reason": "只有 App 四件套，没有 V5 成片包（深浅两版无法核对）"})
            continue
        if hit is None:
            missing.append({"id": aid, "reason": "找不到 V5 成片包（packages/<id>/package.json）", "tried": tried})
            continue
        label, (root, pkg_dir) = hit
        info, probs = check_package(root, pkg_dir, aid, hash_files)
        info["from"] = label
        app = find_app_set(pkg_dir, aid, depth=3)
        if app.keys() == set(KINDS):
            info["appSet"] = {k: str(v) for k, v in app.items()}
        if probs:
            missing.append({"id": aid, "reason": "成片包不全或不一致", "where": str(pkg_dir), "problems": probs})
            continue
        sources[aid] = info
    return sources, missing, mismatch, notes


# ---------------------------------------------------------------- export
def _push_pull(rgb, known):
    """Fill every transparent pixel with the colour of the nearest visible region (mip push-pull; numpy only)."""
    levels = []
    c = rgb.astype(np.float32) * known[..., None]
    w = known.astype(np.float32)
    while True:
        levels.append((c, w))
        h, wd = w.shape
        if h <= 1 and wd <= 1:
            break
        H, Wd = (h + 1) // 2 * 2, (wd + 1) // 2 * 2
        cp = np.zeros((H, Wd, 3), np.float32)
        cp[:h, :wd] = c
        wp = np.zeros((H, Wd), np.float32)
        wp[:h, :wd] = w
        c = cp.reshape(H // 2, 2, Wd // 2, 2, 3).sum((1, 3))
        w = wp.reshape(H // 2, 2, Wd // 2, 2).sum((1, 3))
    c, w = levels[-1]
    col = c / np.maximum(w, 1e-6)[..., None]
    for c, w in reversed(levels[:-1]):
        h, wd = w.shape
        up = np.repeat(np.repeat(col, 2, 0), 2, 1)[:h, :wd]
        col = np.where((w > 0)[..., None], c / np.maximum(w, 1e-6)[..., None], up)
    out = rgb.copy()
    hole = ~known
    out[hole] = np.clip(col[hole] + 0.5, 0, 255).astype(np.uint8)
    return out


try:   # same edge bleed as the production exporter (tools/action-completion-v3/postprocess.py edge_bleed, radius 8)
    from scipy.ndimage import distance_transform_edt as _edt
    BLEED = "scipy-edt-r8"
except ImportError:  # pragma: no cover - sandbox without scipy
    _edt = None
    BLEED = "numpy-push-pull"


def _bleed(rgb, alpha, radius=8):
    known = alpha > 0
    if not known.any() or known.all():
        return rgb.copy()
    if _edt is None:
        return _push_pull(rgb, known)
    out = rgb.copy()
    distance, indices = _edt(~known, return_indices=True)
    fill = (~known) & (distance <= radius)
    out[fill] = rgb[indices[0][fill], indices[1][fill]]
    return out


def pack_frame(rgba):
    a = rgba[..., 3]
    top = _bleed(rgba[..., :3], a)
    bottom = np.repeat(a[..., None], 3, axis=2)
    return np.ascontiguousarray(np.concatenate((top, bottom), axis=0))


def ffprobe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height,codec_name,pix_fmt,nb_read_frames,r_frame_rate", "-of", "json", str(path)],
                         capture_output=True, check=True, creationflags=HIDDEN, encoding="utf-8")
    s = json.loads(out.stdout)["streams"][0]
    num, den = (int(x) for x in s["r_frame_rate"].split("/"))
    return {"width": s["width"], "height": s["height"], "codec": s["codec_name"], "pixelFormat": s.get("pix_fmt"),
            "frames": int(s.get("nb_read_frames") or 0), "fps": round(num / den, 3)}


def export_video(webm, target, frames, fps, threads=2):
    size = 720
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-nostdin", "-c:v", "libvpx-vp9", "-i", str(webm), "-an",
                            "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{size}x{size}", "-"],
                           stdout=subprocess.PIPE, creationflags=HIDDEN)
    tmp = target.with_name(target.stem + ".part.mp4")
    if tmp.exists():
        tmp.unlink()
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-nostdin", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{size}x{size * 2}",
                            "-r", str(fps), "-i", "pipe:0", "-an", "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709",
                            "-c:v", "libx264", "-threads", str(threads), "-preset", PRESET, "-crf", str(CRF), "-pix_fmt", "yuv420p",
                            "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                            "-movflags", "+faststart", "-f", "mp4", str(tmp)],
                           stdin=subprocess.PIPE, creationflags=HIDDEN)
    n, stride = 0, size * size * 4
    alpha_seen = False
    try:
        while True:
            buf = dec.stdout.read(stride)
            if not buf:
                break
            require(len(buf) == stride, f"解码不完整：{webm}")
            rgba = np.frombuffer(buf, np.uint8).reshape(size, size, 4)
            if not alpha_seen and rgba[..., 3].min() < 250:
                alpha_seen = True
            enc.stdin.write(pack_frame(rgba).tobytes())
            n += 1
    finally:
        enc.stdin.close()
        dec.stdout.close()
    require(dec.wait() == 0 and enc.wait() == 0, f"ffmpeg 失败：{webm}")
    require(alpha_seen, f"透明循环没有透明像素（解码器没读到 alpha？）：{webm}")
    require(n == frames, f"解码帧数 {n} ≠ framesUsed {frames}：{webm}")
    os.replace(tmp, target)


def export_still(png, target, size):
    if target.exists():   # resume: written atomically (tmp + replace) earlier; check_media re-checks the spec
        return
    with Image.open(png) as im:
        im = im.convert("RGBA")
        with im.convert("RGBa").resize((size, size), Image.Resampling.LANCZOS).convert("RGBA") as out:
            buf = BytesIO()
            out.save(buf, format="WEBP", quality=WEBP_Q, method=6)
    write_identical(target, buf.getvalue())


def check_media(kind, path, frames=None):
    w, h = SPECS[kind]
    if kind == "video":
        p = ffprobe(path)
        require((p["width"], p["height"], p["codec"], p["pixelFormat"]) == (w, h, "h264", "yuv420p"), f"{path} 规格 {p}")
        require(abs(p["fps"] - 30) < 1e-3, f"{path} fps {p['fps']}")
        require(frames is None or p["frames"] == frames, f"{path} 帧数 {p['frames']} ≠ {frames}")
        return p
    with Image.open(path) as im:
        require(im.format == "WEBP" and im.size == (w, h) and im.mode == "RGBA", f"{path} 规格 {im.format} {im.size} {im.mode}")
        lo, hi = im.getchannel("A").getextrema()
        require(lo == 0 and hi >= 245, f"{path} 透明通道不对 {lo}-{hi}")
    return {"width": w, "height": h}


def export_action(out, aid, info, threads=2):
    """Write media/<id>/<PACK>/<id>.{rgb-alpha.mp4,cover.alpha.webp,thumbnail.alpha.webp}; idempotent."""
    dest = out / "media" / aid / PACK
    dest.mkdir(parents=True, exist_ok=True)
    objects, how = {}, "exported-from-v5-package"
    if info.get("appSet"):
        how = "app-set-from-render"
        for kind, src in info["appSet"].items():
            target = dest / f"{aid}.{KINDS[kind]}"
            if target.exists():
                require(frc(target) == frc(src), f"已导出的 {target} 与来源不同")
            else:
                shutil.copyfile(src, target)
    else:
        f = info["files"]
        video = dest / f"{aid}.{KINDS['video']}"
        if not video.exists():
            export_video(Path(f[f"{SKIN}.transparentLoop"]), video, info["frames"], info["fps"], threads)
        export_still(f[f"{SKIN}.transparentCover"], dest / f"{aid}.{KINDS['cover']}", SPECS["cover"][0])
        export_still(f[f"{SKIN}.transparentCover"], dest / f"{aid}.{KINDS['thumbnail']}", SPECS["thumbnail"][0])
    for kind, suf in KINDS.items():
        p = dest / f"{aid}.{suf}"
        spec = check_media(kind, p, info["frames"] if kind == "video" else None)
        objects[kind] = {"path": p.relative_to(out).as_posix(), **frc(p),
                         **({"probe": spec} if kind == "video" else {})}
    return objects, how
