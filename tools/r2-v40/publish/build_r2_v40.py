#!/usr/bin/env python3
"""r2-v40：pack r2-v39 → r2-v40（视觉审核修复：39 个动作换成片 / 封面 / 封面帧；不渲染、不导出，只收渲染机已出的候选成片）。
依据：开哥本人 2026-11-30 15:45 主聊天「同意 我授权了」（r2-v40 只切 dev 与 af-plans/dev，beta / stable 不动）；
审核交接 codex/r2-v39-visual-audit @ c88477c2 的 docs/reviews/r2-v39-hark-handoff/（final-review-summary.md 等）。
做法照抄 tools/vision-fix-r1/publish/build_r2_v25.py（多动作换片：新对象键 media/<id>/<pack>/、描述键与顺序不变、只追加）
与 tools/airflare-r2-v39/publish/build_r2_v39.py（基线 / 指针预览 / plans 核对 / 换回旧值 = 上一版原字节）。

名单与每个动作要换的字段写死在 actions-r2v40.json（39 个）：
  render 32 个   files.video / cover / thumbnail → media/<id>/r2-v40/<id>.{rgb-alpha.mp4,cover.alpha.webp,thumbnail.alpha.webp}；
                 source.branch / commit / renderCommit / mediaSet、mediaRevision（r2-v40）、revision（<id>-r2-v40）、repairReason 随之改；
                 recipe / sourceRevision / rhythm / trainingSemantics / latestOverrides / 文字 / 语音一律不改（通过配方 path + SHA 记在 repairReason、report、media-receipts）。
  render-video 4 个  h-kneeling-pushup、abs-B、h-chair-sit-to-stand、h-band-face-pull：只换 files.video（+ 同上出处字段）；
                 渲染机 B 步 scan 实测这 4 个的新封面 / 新缩略图与 r2-v39 现行对象逐字节相同 → files.cover / thumbnail 沿用 r2-v39 现行描述符不动。
                 只有名单里明确标 render-video 的动作才这样处理；render 动作的封面 / 缩略图与现行相同仍报错（通用规则不放宽）。
  cover 2 个     h-forward-lunge（225 → 75）、t-lsit-open-close（175 → 60）：files.cover / thumbnail + rhythm.coverFrame；成片与出处字段不改。
  metadata 1 个  h-bulgarian：rhythm.coverFrame 6 → 180，沿用现有封面 / 缩略图（封面提案 videoMustRemainByteIdentical、newStaticMediaKeysNeeded false）。
其余 261 个动作（含 breaking-airflare）逐字节不变；顶层只改 pack / id / sourceCommit / previousPack / mediaDistribution.{version,note,mediaBytes}；
semantic catalog 沿用 r2-v39 原字节；plans r5、AF 计划包 af-plans-r1 原样沿用。强核：39 个动作换回 r2-v39 原条目、顶层换回 → 字节 = 线上 r2-v39 catalog.json。

候选成片（渲染机 F 盘，沙箱看不到 → 本脚本在渲染机跑）：
  --candidates F:\\动作产物\\r2-v40-candidates（首批在根下，第二批在 batch2\\，两项关墙边光重渲在 batch2-rerender\\<id>-wall-no-rim\\）。
  按文件名 <id>.rgb-alpha.mp4 / <id>.cover.alpha.webp / <id>.thumbnail.alpha.webp 在该动作所属批次目录下找；
  去掉与 r2-v39 现行对象同 SHA 的副本（首批里有 78 个现行媒体对照文件）；按 actions-r2v40.json 的 pin（目录 / SHA / 字节）收窄；
  同一动作剩下多于一组不同内容 → 歧义，列出目录，退出码 3；用 --pick <id>=<相对目录> 指定（hark-sk 回复后才加）。
  每个选中文件：重算 SHA-256，核 SHA256SUMS / manifest.json 里的记录（未列入的只接受 pin 了 SHA 的），ffprobe / Pillow 核规格（720×1440 h264 yuv420p 30 fps、帧数 = rhythm.frames；
  640 / 192 带 alpha 的 webp），与 r2-v39 旧对象不同（视频相同 = 拒绝）。缺失任何一项 → 报错停止（两项关墙边光成片也一样）。

  python build_r2_v40.py scan  --candidates <根目录> [--pick id=reldir …]                     # 只读：列出每个动作的候选与选择，最后一行 JSON
  python build_r2_v40.py build --candidates <根目录> --out <P> --source-commit <40 位> [--pick …] [--check-only] [--published-at <ISO>]
build 写 <P>/media/<id>/r2-v40/…（复制候选文件，104 个 = render 32 × 3 + render-video 4 × 1 + cover 2 × 2）、catalog.json、catalog/catalog.json、report.json、media-receipts.json（104 条）、
plan.json（上传清单：104 个媒体 + 最后 4 个 pack/r2-v40/ 目录文件 = 108）、pointer-preview.json、pointer-preview-af.json（只给本地 SDK 预检，不上传）。
--check-only：全部核对，不写 <P>。有问题列出并拒绝（退出码 1；歧义 3）。最后一行打印 JSON。
"""
import argparse, copy, json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from common_r2v40 import (  # noqa: E402
    AF, AF_PLANS, BASE_DIR, CAT_BASE, CTYPE, HANDOFF_BRANCH, HANDOFF_COMMIT, KINDS, LIVE_BEFORE, MD_CHANGED, MEDIA_BASE, MEDIA_SET, N_ACTIONS, OBJ_MEDIA_PREFIX, PACK, PLANS_BYTES, PLANS_SHA, PLANS_SRC, PLANS_VERSION, PREV, PTR_CHANGED, PUBLISH_BRANCH, PV_BYTES, PV_MANIFEST, PV_SHA, SIZE, SOURCE_KEYS, SRC_AFDEV_SHA, SRC_BETA_SHA, SRC_CATALOG_BYTES, SRC_CATALOG_SHA, SRC_DEV_SHA, SRC_SEMANTIC_BYTES, SRC_SEMANTIC_SHA, STILL_KEYS, TOP_CHANGED, VIDEO_KEYS, diff_paths, dump, media_path, ptr_bytes, rd, sha, sha_file)
import common_r2v40 as K  # noqa: E402
sys.path.insert(0, os.path.join(K.ROOT, "tools", "app-pack"))
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402
import gitbytes  # noqa: E402

SUMS_NAMES = {"sha256sums", "sha256sums.txt"}
_HEX = re.compile(r"^[0-9a-f]{64}$")


def blob(p, rev="HEAD"):
    try: return gitbytes.blob(p, rev)
    except gitbytes.BlobError as e: raise SystemExit(str(e) + ("（先 git fetch origin codex/r2-v39-visual-audit）" if rev != "HEAD" else ""))


def norm_rel(root, base_dir, p):
    """清单里的路径 → 相对候选根目录的小写 / 分隔路径（绝对路径必须在根目录下）。"""
    p = p.strip().replace("\\", "/")
    if re.match(r"^[A-Za-z]:/", p) or p.startswith("/"):
        a = os.path.normcase(os.path.normpath(p))
    else:
        a = os.path.normcase(os.path.normpath(os.path.join(base_dir, p)))
    r = os.path.normcase(os.path.normpath(root))
    if not (a == r or a.startswith(r + os.sep)):
        return None
    return os.path.relpath(a, r).replace("\\", "/").lower()


def load_listings(root, problems, notes):
    """根目录下所有 SHA256SUMS(.txt) 与 manifest.json → {相对路径(小写): sha}；同一路径两个不同 SHA 记问题。"""
    idx, files = {}, []
    for d, _, fs in os.walk(root):
        for n in sorted(fs):
            ln = n.lower()
            if ln not in SUMS_NAMES and ln != "manifest.json": continue
            fp = os.path.join(d, n)
            b = rd(fp)
            rel = os.path.relpath(fp, root).replace("\\", "/")
            files.append({"path": rel, "sha256": sha(b), "bytes": len(b)})
            pairs = []
            if ln in SUMS_NAMES:
                for line in b.decode("utf-8-sig", errors="replace").splitlines():
                    m = re.match(r"^([0-9a-fA-F]{64})\s+\*?(.+?)\s*$", line)
                    if m: pairs.append((m.group(2), m.group(1).lower()))
            else:
                try: j = json.loads(b.decode("utf-8-sig"))
                except Exception as e: notes.append(f"{rel} 不是 JSON（{e}），跳过"); continue
                def walk(o):
                    if isinstance(o, dict):
                        h = o.get("sha256")
                        if isinstance(h, str) and _HEX.match(h.lower()):
                            for k in ("path", "file", "relativePath", "relPath", "output", "outputPath", "localPath", "source"):
                                if isinstance(o.get(k), str): pairs.append((o[k], h.lower())); break
                        for v in o.values(): walk(v)
                    elif isinstance(o, list):
                        for v in o: walk(v)
                walk(j)
            for p_, h in pairs:
                r = norm_rel(root, d, p_)
                if r is None: continue
                if r in idx and idx[r] != h: problems.append(f"清单 {rel}：{r} 记了两个不同 SHA（{idx[r][:12]} / {h[:12]}）")
                idx[r] = h
    return idx, files


def batch_ok(rel, batch):
    first = rel.split("/", 1)[0].lower()
    if batch == "batch1": return first not in ("batch2", "batch2-rerender")
    return first == batch


def probe_video(fp):
    ff = os.environ.get("FFPROBE", "ffprobe")
    r = subprocess.run([ff, "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries",
                        "stream=codec_name,pix_fmt,width,height,r_frame_rate,nb_read_packets", "-of", "json", fp], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0: return None, r.stderr.strip()[-300:]
    s = (json.loads(r.stdout).get("streams") or [{}])[0]
    num, _, den = (s.get("r_frame_rate") or "0/1").partition("/")
    fps = float(num) / float(den or 1) if float(den or 1) else 0
    return {"codec": s.get("codec_name"), "pixelFormat": s.get("pix_fmt"), "width": s.get("width"), "height": s.get("height"),
            "fps": round(fps, 3), "frames": int(s.get("nb_read_packets") or 0)}, None


def probe_still(fp):
    try:
        from PIL import Image
        with Image.open(fp) as im:
            alpha = im.mode in ("RGBA", "LA") or "transparency" in im.info or "A" in im.getbands()
            return {"format": im.format, "width": im.size[0], "height": im.size[1], "alpha": bool(alpha)}, None
    except Exception as e:
        return None, f"{type(e).__name__}: {e}"


def parse_picks(picks):
    out = {}
    for p in picks or []:
        if "=" not in p: raise SystemExit(f"--pick 要 <id>=<相对目录>：{p}")
        i, d = p.split("=", 1)
        out[i.strip()] = d.strip().replace("\\", "/").strip("/").lower()
    return out


def select(root, F, picks, problems, notes, probe=True):
    """在候选根目录里为每个动作选文件。返回 {id: {kind: {...}}} 与扫描明细。"""
    want = {}
    for e in F["actions"]:
        # render-video：封面 / 缩略图也收进来，只用于核「成片目录里的封面 / 缩略图 = r2-v39 现行」（不选、不传）
        for k in (("video", "cover", "thumbnail") if e["mode"] == "render-video" else e["renderFiles"]): want[f"{e['id']}.{KINDS[k]}".lower()] = (e["id"], k)
    found = {}
    for d, _, fs in os.walk(root):
        for n in fs:
            key = n.lower()
            if key in want:
                fp = os.path.join(d, n); h, nb = sha_file(fp)
                rel = os.path.relpath(fp, root).replace("\\", "/")
                found.setdefault(want[key], []).append({"abs": fp, "rel": rel, "dir": os.path.dirname(rel).lower(), "sha256": h, "bytes": nb})
    idx, lfiles = load_listings(root, problems, notes)
    for L in F["listings"]:
        hit = [x for x in lfiles if x["path"].lower() == L["path"].lower()]
        if not hit: problems.append(f"候选根目录下缺 {L['path']}（{L['what']}）")
        elif hit[0]["sha256"] != L["sha256"]: problems.append(f"{L['path']} SHA {hit[0]['sha256'][:12]} ≠ 交接记录 {L['sha256'][:12]}（{L['what']}）")
    opt = {x["sha256"]: x["path"] for x in lfiles}
    for h, what in F.get("optionalListingShas", {}).items():
        notes.append(f"{what}：{'找到 ' + opt[h] if h in opt else '没找到同 SHA 的清单文件（视频 SHA 已 pin，不影响）'}")
    chosen, scan = {}, {}
    for e in F["actions"]:
        i = e["id"]
        if not e["renderFiles"]: continue
        pin = e.get("pin") or {}
        pfiles = pin.get("files") or {}
        info = {"batch": e["batch"], "excludedCurrent": 0, "candidates": {}}
        per = {}
        for k in e["renderFiles"]:
            c = [x for x in found.get((i, k), []) if batch_ok(x["rel"], e["batch"])]
            old = e["old"][k]["sha256"]
            info["excludedCurrent"] += sum(1 for x in c if x["sha256"] == old)
            c = [x for x in c if x["sha256"] != old]
            if pin.get("dir"): c = [x for x in c if x["dir"] == pin["dir"].lower()]
            if i in picks: c = [x for x in c if x["dir"] == picks[i]]
            if (pfiles.get(k) or {}).get("sha256"): c = [x for x in c if x["sha256"] == pfiles[k]["sha256"]]
            per[k] = c
        if pin.get("sameDirAsVideo") and "video" in per:
            vd = {x["dir"] for x in per["video"]}
            for k in e["renderFiles"]:
                if k != "video": per[k] = [x for x in per[k] if x["dir"] in vd]
        # 按目录归组：每个目录要有该动作的全部 renderFiles；不同内容（SHA 组合）只能有一组
        dirs = sorted(set.intersection(*[{x["dir"] for x in per[k]} for k in e["renderFiles"]])) if all(per[k] for k in e["renderFiles"]) else []
        if pin.get("files") and not pin.get("dir") and not pin.get("sameDirAsVideo") and all(per[k] for k in e["renderFiles"]):
            dirs = dirs or ["<pinned-by-sha>"]   # 封面提案：只认 SHA，不要求同目录
        sigs = {}
        for d in dirs:
            if d == "<pinned-by-sha>":
                sig = tuple(per[k][0]["sha256"] for k in e["renderFiles"]); sigs.setdefault(sig, []).append(d); continue
            sig = []
            for k in e["renderFiles"]:
                hs = sorted({x["sha256"] for x in per[k] if x["dir"] == d})
                sig.append(hs[0] if len(hs) == 1 else "|".join(hs))
            sigs.setdefault(tuple(sig), []).append(d)
        info["candidates"] = {"|".join(s_[:12] for s_ in sig): ds for sig, ds in sigs.items()}
        scan[i] = info
        if not sigs:
            got = {k: sorted({x["rel"] for x in found.get((i, k), [])}) for k in e["renderFiles"]}
            problems.append(f"{i}：在 {e['batch']} 下找不到完整的一组 {e['renderFiles']}（文件名命中：{got}；已排除与 {PREV} 现行同 SHA 的 {info['excludedCurrent']} 个）")
            info["status"] = "missing"; continue
        if len(sigs) > 1:
            info["status"] = "ambiguous"; continue
        sig, ds = next(iter(sigs.items()))
        if any("|" in s_ for s_ in sig):
            problems.append(f"{i}：同一目录里同名文件内容不一（{ds}）"); info["status"] = "bad"; continue
        pick = {}
        for k, h in zip(e["renderFiles"], sig):
            xs = sorted([x for x in per[k] if x["sha256"] == h and (ds[0] == "<pinned-by-sha>" or x["dir"] == ds[0])], key=lambda x: x["rel"])
            pick[k] = dict(xs[0])
            if len(ds) > 1 or len([x for x in per[k] if x["sha256"] == h]) > 1:
                notes.append(f"{i}.{k}：同一内容有 {len([x for x in per[k] if x['sha256'] == h])} 个副本（{', '.join(sorted({x['rel'] for x in per[k] if x['sha256'] == h}))[:300]}），取 {pick[k]['rel']}")
        info["status"] = "ok"; info["chosen"] = {k: {"rel": v["rel"], "sha256": v["sha256"], "bytes": v["bytes"]} for k, v in pick.items()}
        chosen[i] = pick
        if e["mode"] == "render-video":
            # 只换成片的前提：选中成片所在目录里的封面 / 缩略图（有的话）必须与 r2-v39 现行逐字节相同；不同 = 有新封面，不该只换成片 → 报错
            vdir = pick["video"]["dir"]; kept = {}
            for k in ("cover", "thumbnail"):
                xs = [x for x in found.get((i, k), []) if x["dir"] == vdir]
                kept[k] = {"inVideoDir": len(xs), "sameAsCurrent": sum(1 for x in xs if x["sha256"] == e["old"][k]["sha256"])}
                for x in xs:
                    if x["sha256"] != e["old"][k]["sha256"]:
                        problems.append(f"{i}.{k}：mode render-video（只换成片），但成片目录里的 {x['rel']}（{x['sha256'][:12]}）≠ {PREV} 现行 {e['old'][k]['sha256'][:12]}")
                if not xs: notes.append(f"{i}.{k}：成片目录 {vdir or '.'} 里没有 {k}；按 render-video 沿用 {PREV} 现行")
            info["stillsKept"] = kept
    amb = {i: v["candidates"] for i, v in scan.items() if v.get("status") == "ambiguous"}
    # 逐文件：清单记录 / pin 字节 / 规格
    for e in F["actions"]:
        i = e["id"]
        if i not in chosen: continue
        pin = e.get("pin") or {}
        for k, x in chosen[i].items():
            rel = x["rel"].lower()
            listed = idx.get(rel)
            pk = (pin.get("files") or {}).get(k) or {}
            if listed is None:
                if pk.get("sha256") == x["sha256"]: notes.append(f"{i}.{k}：{x['rel']} 不在任何 SHA256SUMS / manifest 里，按交接 pin 的 SHA 接受（{pin.get('source')}）")
                else: problems.append(f"{i}.{k}：{x['rel']} 不在任何 SHA256SUMS / manifest 里")
            elif listed != x["sha256"]: problems.append(f"{i}.{k}：{x['rel']} 实际 SHA {x['sha256'][:12]} ≠ 清单 {listed[:12]}")
            x["listed"] = listed is not None
            if pk.get("bytes") is not None and pk["bytes"] != x["bytes"]: problems.append(f"{i}.{k}：字节 {x['bytes']} ≠ pin {pk['bytes']}")
            if pk.get("sha256") and pk["sha256"] != x["sha256"]: problems.append(f"{i}.{k}：SHA ≠ pin")
            if not probe: continue
            if k == "video":
                v, err = probe_video(x["abs"])
                if v is None: problems.append(f"{i}.video：ffprobe 失败 {err}"); continue
                x["probe"] = v
                if (v["width"], v["height"], v["codec"], v["pixelFormat"]) != (720, 1440, "h264", "yuv420p"): problems.append(f"{i}.video：规格 {v}（应 720×1440 h264 yuv420p）")
                if abs(v["fps"] - 30) > 0.01: problems.append(f"{i}.video：fps {v['fps']} ≠ 30")
                if v["frames"] != e["rhythmFrames"]: problems.append(f"{i}.video：帧数 {v['frames']} ≠ rhythm.frames {e['rhythmFrames']}")
            else:
                s_, err = probe_still(x["abs"])
                if s_ is None: problems.append(f"{i}.{k}：读图失败 {err}"); continue
                x["probe"] = s_
                if (s_["format"], s_["width"], s_["height"], s_["alpha"]) != ("WEBP", *SIZE[k], True): problems.append(f"{i}.{k}：规格 {s_}（应 WEBP {SIZE[k]} 带 alpha）")
            if x["sha256"] == e["old"][k]["sha256"]:
                problems.append(f"{i}.{k}：与 {PREV} 现行对象逐字节相同")
    return chosen, scan, amb


_RENDER_META = ["source.branch", "source.commit", "source.renderCommit", "source.mediaSet", "mediaRevision", "revision", "repairReason"]
# mode → (changes 必须逐字等于, renderFiles 必须逐字等于)
MODE_RULES = {
    "render": (["files.video", "files.cover", "files.thumbnail"] + _RENDER_META, ["video", "cover", "thumbnail"]),
    # 只换成片：新封面 / 缩略图与 r2-v39 现行逐字节相同（渲染机 B 步 scan 实测），封面 / 缩略图沿用现行描述符
    "render-video": (["files.video"] + _RENDER_META, ["video"]),
    "cover": (["files.cover", "files.thumbnail", "rhythm.coverFrame"], ["cover", "thumbnail"]),
    "metadata": (["rhythm.coverFrame"], []),
}
MODES = tuple(MODE_RULES)


def load_actions(cat, problems):
    tp = os.environ.get("R40_TEST_ACTIONS") if os.environ.get("R40_TEST") == "1" else None   # 只给 test_publish.py：假候选的 pin / 清单 SHA
    F = json.load(open(tp, encoding="utf-8")) if tp else json.loads(blob(K.ACTIONS_FILE))
    if (F["pack"], F["previousPack"]) != (PACK, PREV): problems.append("actions-r2v40.json pack / previousPack 不对")
    if F["handoff"]["commit"] != HANDOFF_COMMIT: problems.append("actions-r2v40.json handoff.commit ≠ c88477c2")
    A = {x["id"]: (n, x) for n, x in enumerate(cat["actions"])}
    seen = set()
    for e in F["actions"]:
        i = e["id"]
        if i in seen: problems.append(f"{i} 在名单里重复")
        seen.add(i)
        if i not in A: problems.append(f"{i} 不在 {PREV}"); continue
        n, x = A[i]
        if n != e["index"]: problems.append(f"{i} 位置 {n} ≠ 名单 {e['index']}")
        e["rhythmFrames"] = x["rhythm"]["frames"]
        for k in ("video", "cover", "thumbnail"):
            f = x["files"][k]
            if {kk: f[kk] for kk in ("path", "bytes", "sha256")} != e["old"][k]: problems.append(f"{i}.{k}：名单旧值 ≠ {PREV} 目录")
            if list(f) != (VIDEO_KEYS if k == "video" else STILL_KEYS): problems.append(f"{i}.{k}：{PREV} 描述键 {list(f)} 不是预期")
        if list(x["source"]) != SOURCE_KEYS: problems.append(f"{i}：source 键 {list(x['source'])} 不是预期")
        if x["rhythm"].get("coverFrame") != e["oldCoverFrame"]: problems.append(f"{i}：rhythm.coverFrame {x['rhythm'].get('coverFrame')} ≠ 名单 {e['oldCoverFrame']}")
        if "coverFrame" in e and e["coverFrame"]["old"] != x["rhythm"].get("coverFrame"): problems.append(f"{i}：coverFrame 旧值不对")
        if "motionTrack" in x: problems.append(f"{i} 带 motionTrack（本批名单假定没有）")
        if e["mode"] not in MODE_RULES: problems.append(f"{i}：未知 mode {e['mode']}"); continue
        want, want_files = MODE_RULES[e["mode"]]
        if e["changes"] != want: problems.append(f"{i}：changes {e['changes']} ≠ {e['mode']} 规则")
        if e["renderFiles"] != want_files: problems.append(f"{i}：renderFiles {e['renderFiles']} ≠ {e['mode']} 规则 {want_files}")
        if e["mode"] in ("cover", "metadata") and "coverFrame" not in e: problems.append(f"{i}：封面帧项缺 coverFrame")
        if e["mode"] in ("render", "render-video") and "coverFrame" in e: problems.append(f"{i}：{e['mode']} 不改 coverFrame")
        if e["mode"] in ("render", "render-video") and not re.fullmatch(r"[0-9a-f]{40}", e.get("reviewCommit") or ""): problems.append(f"{i}：reviewCommit 不是 40 位")
        # 通过配方与证据：c88477c2 里的 blob 原字节 SHA
        for r in [e["approvedRecipe"]] + e.get("evidence", []):
            if sha(blob(r["path"], HANDOFF_COMMIT)) != r["sha256"]: problems.append(f"{i}：{r['path']} 在 {HANDOFF_COMMIT[:8]} 的 SHA ≠ 交接记录")
    ex = F.get("excluded", {})
    for i in ex:
        if i in seen: problems.append(f"{i} 同时在名单和排除表里")
    if len(F["actions"]) != 39: problems.append(f"名单 {len(F['actions'])} 个 ≠ 39")
    return F


def repair_text(e):
    r = e["approvedRecipe"]
    kept = f"只换成片，封面 / 缩略图沿用 {PREV} 现行（新渲染的与现行逐字节相同）；" if e["mode"] == "render-video" else ""
    return (f"r2-v40 视觉审核修复（{e['kind']}）：{e['summary']} {kept}通过配方 {r['path']}（SHA-256 {r['sha256'][:12]}）；"
            f"审核交接 {HANDOFF_BRANCH} @ {HANDOFF_COMMIT[:8]}；候选成片 {MEDIA_SET}（{e['batch']}）；开哥 2026-11-30 15:45 同意，只切 dev 与 af-plans/dev")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    for c in ("scan", "build"):
        p = sub.add_parser(c)
        p.add_argument("--candidates", required=True); p.add_argument("--pick", action="append", default=[])
        if c == "scan": p.add_argument("--report", help="scan 明细写到这个文件（UTF-8 JSON）；不给就打印到屏幕")
        if c == "build":
            p.add_argument("--out", required=True); p.add_argument("--source-commit", required=True)
            p.add_argument("--published-at", type=published_at, default=default_published_at()); p.add_argument("--check-only", action="store_true")
    a = ap.parse_args()
    if not os.path.isdir(a.candidates): raise SystemExit(f"候选根目录不存在：{a.candidates}")
    os.chdir(K.ROOT)
    raw, sraw = blob(os.path.join(BASE_DIR, "catalog.json")), blob(os.path.join(BASE_DIR, "catalog", "catalog.json"))
    devraw, afraw = blob(os.path.join(LIVE_BEFORE, "dev-pointer.json")), blob(os.path.join(LIVE_BEFORE, "af-dev-pointer.json"))
    if (sha(raw), len(raw)) != (SRC_CATALOG_SHA, SRC_CATALOG_BYTES): raise SystemExit(f"base-r2-v39/catalog.json 不是线上 {PREV}")
    if (sha(sraw), len(sraw)) != (SRC_SEMANTIC_SHA, SRC_SEMANTIC_BYTES): raise SystemExit(f"base-r2-v39/catalog/catalog.json 不是线上 {PREV}")
    if sha(devraw) != SRC_DEV_SHA or sha(afraw) != SRC_AFDEV_SHA: raise SystemExit("live-before/dev-pointer.json / af-dev-pointer.json SHA 不符")
    for ch in ("beta", "stable"):
        if sha(blob(os.path.join(LIVE_BEFORE, f"{ch}-pointer.json"))) != SRC_BETA_SHA: raise SystemExit(f"live-before/{ch}-pointer.json SHA 不符")
    cat = json.loads(raw)
    if dump(cat) != raw: raise SystemExit(f"{PREV} catalog.json 不是 indent=1 + ensure_ascii=False 序列化")
    before = copy.deepcopy(cat)
    problems, notes = [], []
    F = load_actions(cat, problems)
    test_mode = os.environ.get("R40_TEST") == "1" and bool(os.environ.get("R40_TEST_ACTIONS"))
    if test_mode: notes.append("测试模式：名单来自 R40_TEST_ACTIONS（只给 test_publish.py；正式卡不许设 R40_TEST）")
    picks = parse_picks(a.pick)
    for i in picks:
        if i not in {e["id"] for e in F["actions"]}: problems.append(f"--pick {i} 不在名单")
    chosen, scan, amb = select(a.candidates, F, picks, problems, notes, probe=True)
    if a.cmd == "scan":
        detail = {"ok": not problems and not amb, "candidatesRoot": a.candidates, "picks": picks, "actions": len(F["actions"]),
                  "resolved": sorted(chosen), "resolvedCount": len(chosen), "needFiles": sum(1 for e in F["actions"] if e["renderFiles"]),
                  "ambiguous": amb, "problems": problems, "notes": notes, "scan": scan}
        if a.report:
            with open(a.report, "w", encoding="utf-8", newline="\n") as fh: fh.write(json.dumps(detail, ensure_ascii=False, indent=1) + "\n")
        else:
            print(json.dumps(detail, ensure_ascii=False, indent=1))
        print(json.dumps({"ok": not problems and not amb, "resolvedCount": len(chosen), "ambiguous": sorted(amb), "problemCount": len(problems)}, ensure_ascii=False))
        sys.exit(3 if amb else (1 if problems else 0))
    if not re.fullmatch(r"[0-9a-f]{40}", a.source_commit): raise SystemExit("--source-commit 要 40 位完整提交号（小写）")
    if amb:
        print(json.dumps({"ok": False, "error": "候选有歧义，需 hark-sk 指定 --pick", "ambiguous": amb}, ensure_ascii=False)); sys.exit(3)

    # ---- 改目录
    md = cat["mediaDistribution"]
    if md.get("objectKeyPrefix") != OBJ_MEDIA_PREFIX or md.get("baseUrl") != MEDIA_BASE: problems.append(f"{PREV} mediaDistribution 前缀不对")
    ids = [x["id"] for x in cat["actions"]]
    if len(ids) != N_ACTIONS or len(set(ids)) != N_ACTIONS: problems.append(f"{PREV} 动作数 {len(ids)} ≠ {N_ACTIONS}")
    old_paths = {f["path"] for x in before["actions"] for f in list(x["files"].values()) + ((x.get("voice") or {}).get("files") or [])}
    receipts, media_plan = [], []
    E = {e["id"]: e for e in F["actions"]}
    for e in F["actions"]:
        i, n = e["id"], e["index"]
        act = cat["actions"][n]
        for k in e["renderFiles"]:
            if i not in chosen: break
            x = chosen[i][k]
            p_ = media_path(i, k)
            if p_ in old_paths: problems.append(f"{i}.{k}：新路径 {p_} 与 {PREV} 已有对象重名")
            f = act["files"][k]
            new = dict(f)
            new.update({"path": p_, "bytes": x["bytes"], "sha256": x["sha256"], "assetName": os.path.basename(p_), "downloadUrl": MEDIA_BASE + p_, "status": "ready"})
            pr = x.get("probe") or {}
            if k == "video": new.update({"width": pr.get("width"), "height": pr.get("height"), "codec": pr.get("codec"), "pixelFormat": pr.get("pixelFormat")})
            else: new.update({"width": pr.get("width"), "height": pr.get("height"), "alpha": pr.get("alpha")})
            if list(new) != list(f): problems.append(f"{i}.{k}：描述键顺序变了")
            act["files"][k] = new
            ent = {"id": i, "kind": k, "path": p_, "objectKey": OBJ_MEDIA_PREFIX + p_, "contentType": CTYPE[k], "bytes": x["bytes"], "sha256": x["sha256"],
                   "candidate": x["rel"], "listedInSums": x.get("listed"), "replaces": e["old"][k], "approvedRecipe": e["approvedRecipe"]}
            receipts.append(ent); media_plan.append((ent, x["abs"]))
        if e["mode"] in ("render", "render-video"):
            s = act["source"]
            s.update({"branch": HANDOFF_BRANCH, "commit": HANDOFF_COMMIT, "renderCommit": e["reviewCommit"], "mediaSet": f"{MEDIA_SET}/{e['batch']}"})
            act["mediaRevision"] = PACK; act["revision"] = f"{i}-{PACK}"; act["repairReason"] = repair_text(e)
        if "coverFrame" in e: act["rhythm"]["coverFrame"] = e["coverFrame"]["new"]
        pin = e.get("pin") or {}
        if pin.get("coverFrameRendered") is not None and pin["coverFrameRendered"] != act["rhythm"].get("coverFrame"):
            notes.append(f"{i}：渲染机报封面 / 缩略图取 f{pin['coverFrameRendered']}，目录 rhythm.coverFrame 仍 {act['rhythm'].get('coverFrame')}（本批不改 coverFrame，见不确定项）")
    # ---- 逐个核对
    stat = {"untouched": 0, "changed": 0}
    for x, y in zip(cat["actions"], before["actions"]):
        if x["id"] != y["id"]: problems.append(f"动作顺序变了 {x['id']}"); continue
        if x["id"] not in E:
            if dump(x) != dump(y): problems.append(f"{y['id']}: 未列入的动作被改动")
            else: stat["untouched"] += 1
            continue
        e = E[x["id"]]
        stat["changed"] += 1
        want = sorted(e["changes"])
        dp = sorted(diff_paths(x, y, set(e["changes"])))
        if dp != want: problems.append(f"{x['id']}: 实际差异路径 {dp} ≠ {want}")
        if list(x) != list(y) or list(x["files"]) != list(y["files"]) or list(x["source"]) != list(y["source"]): problems.append(f"{x['id']}: 键 / 顺序变了")
    # AF 逐字节不变（单独再核一次）
    af_n = ids.index(AF)
    if dump(cat["actions"][af_n]) != dump(before["actions"][af_n]): problems.append(f"{AF} 被改动")
    # ---- 顶层
    md.update({"version": f"posehub-app-pack-{PACK}",
               "mediaBytes": sum(f["bytes"] or 0 for x in cat["actions"] for f in x["files"].values()),
               "note": f"{PACK}：{PREV} 为基线：视觉审核修复（交接 {HANDOFF_BRANCH} @ {HANDOFF_COMMIT[:8]}，开哥 2026-11-30 15:45 同意、只切 dev 与 af-plans/dev）—— "
                       f"32 个动作换成片 / 封面 / 缩略图、h-kneeling-pushup、abs-B、h-chair-sit-to-stand、h-band-face-pull 只换成片（封面 / 缩略图沿用 {PREV} 现行）"
                       f"（新对象 media/<id>/{PACK}/，{MEDIA_SET}），h-forward-lunge、t-lsit-open-close 换封面 / 缩略图与 coverFrame（225→75、175→60），"
                       f"h-bulgarian 只改 coverFrame 6→180；旧对象留着不动；文字、语音、recipe / rhythm（除 coverFrame）/ trainingSemantics、semantic catalog、其余 261 个动作（含 {AF}）、"
                       f"mediaFiles / voice 计数都 = {PREV}；共享计划仍 {PLANS_VERSION}；AF 计划包仍 {AF_PLANS['version']}。—— {PREV} 说明：" + before["mediaDistribution"]["note"]})
    if md["mediaFiles"] != sum(len(x["files"]) for x in cat["actions"]): problems.append("mediaFiles 计数不对")
    cat["pack"], cat["id"], cat["sourceCommit"], cat["previousPack"] = PACK, f"app-pack-{PACK}", a.source_commit, PREV
    for k in set(cat) | set(before):
        if k not in TOP_CHANGED and dump(cat.get(k)) != dump(before.get(k)): problems.append(f"顶层字段 {k} 被改动")
    for k in set(md) | set(before["mediaDistribution"]):
        if k not in MD_CHANGED and dump(md.get(k)) != dump(before["mediaDistribution"].get(k)): problems.append(f"mediaDistribution.{k} 被改动")
    if list(cat) != list(before) or list(md) != list(before["mediaDistribution"]): problems.append("顶层 / mediaDistribution 键顺序变了")
    # ---- 强核：39 个条目换回、顶层换回 → = r2-v39 原字节
    back = copy.deepcopy(cat)
    for e in F["actions"]: back["actions"][e["index"]] = copy.deepcopy(before["actions"][e["index"]])
    for k in ("pack", "id", "sourceCommit", "previousPack"): back[k] = before[k]
    for k in MD_CHANGED: back["mediaDistribution"][k] = before["mediaDistribution"][k]
    revert_ok = dump(back) == raw
    if not revert_ok: problems.append(f"39 个条目与顶层换回后 ≠ {PREV} 原字节")
    # ---- plans r5 / AF 计划包沿用
    pb, pvb, afb = blob(PLANS_SRC), blob(PV_MANIFEST), blob(AF_PLANS["repoPath"])
    if (sha(pb), len(pb)) != (PLANS_SHA, PLANS_BYTES) or (sha(pvb), len(pvb)) != (PV_SHA, PV_BYTES): raise SystemExit("plans r5 / 口播清单 r4 不是线上原字节")
    if (sha(afb), len(afb)) != (AF_PLANS["sha256"], AF_PLANS["bytes"]): raise SystemExit("af-plans-r1 不是线上原字节")
    dev0, af0 = json.loads(devraw), json.loads(afraw)
    if (dev0.get("pack"), dev0.get("catalog_sha256"), dev0.get("catalog_bytes")) != (PREV, SRC_CATALOG_SHA, SRC_CATALOG_BYTES): problems.append(f"线上 dev 指针不是 {PREV}")
    if (af0.get("pack"), af0.get("catalog_sha256")) != (PREV, SRC_CATALOG_SHA): problems.append(f"线上 af-plans/dev 指针不是 {PREV}")
    dp_ = dev0.get("plans") or {}
    if (dp_.get("version"), dp_.get("bytes"), dp_.get("sha256")) != (PLANS_VERSION, PLANS_BYTES, PLANS_SHA): problems.append("dev 指针 plans 不是 flare-plans-r5")
    afd = {"version": AF_PLANS["version"], "url": AF_PLANS["url"], "bytes": AF_PLANS["bytes"], "sha256": AF_PLANS["sha256"], "min_sdk": AF_PLANS["minSdk"]}
    if af0.get("plans") != afd: problems.append("af-plans/dev 指针 plans 不是 af-plans-r1")
    sem = json.loads(sraw)
    drills = {d["id"] for d in sem["drills"]}
    ai_ids = {x["id"] for x in cat["actions"] if x.get("trainingDefinitionComplete") and x["id"] in drills}
    refs = set()
    for doc in (json.loads(pb), json.loads(afb)):
        for p in doc["plans"]:
            for it in p.get("items", []) + p.get("strengtheningItems", []):
                for k in ("drill", "trainingDrill", "secondaryStretchDrill"):
                    if it.get(k) is not None: refs.add(it[k])
    bad = sorted(d for d in refs if d not in ai_ids)
    if bad: problems.append(f"plans / af-plans 引用的 drill 不在 {PACK} AI catalog：{bad[:10]}")
    for e in F["actions"]:
        x = cat["actions"][e["index"]]
        if not x.get("trainingDefinitionComplete") and before["actions"][e["index"]].get("trainingDefinitionComplete"): problems.append(f"{e['id']}：训练说明完整标志变了")

    report = {"pack": PACK, "from": PREV, "fromCatalogSha256": SRC_CATALOG_SHA, "fromCatalogBytes": SRC_CATALOG_BYTES, "kind": "visual-audit-media-replace",
              "publishBranch": PUBLISH_BRANCH, "sourceCommit": a.source_commit, "handoff": F["handoff"], "authority": F["authority"],
              "candidatesRoot": a.candidates, "picks": picks, "mediaPrefix": OBJ_MEDIA_PREFIX, "catalogPrefix": f"pack/{PACK}/",
              "actions": len(cat["actions"]), "changed": [e["id"] for e in F["actions"]],
              "modes": {m: [e["id"] for e in F["actions"] if e["mode"] == m] for m in MODES},
              "changedKeys": {e["id"]: e["changes"] for e in F["actions"]}, "untouched": stat["untouched"], "excluded": F["excluded"],
              "topLevelChanged": ["pack", "id", "previousPack", "sourceCommit", "mediaDistribution.version", "mediaDistribution.note", "mediaDistribution.mediaBytes"],
              "revertEqualsPrev": revert_ok, "newMediaObjects": len(receipts), "scan": scan, "notes": notes, "problems": problems,
              "channelsGenerated": [], "pointersUntouched": True, "semanticUnchanged": True, "voiceFilesAdded": 0,
              "plans": {"version": PLANS_VERSION, "kept": True, "bytes": PLANS_BYTES, "sha256": PLANS_SHA, "uploaded": False},
              "afPlans": {"version": AF_PLANS["version"], "objectKey": AF_PLANS["objectKey"], "bytes": AF_PLANS["bytes"], "sha256": AF_PLANS["sha256"], "kept": True, "uploaded": False}}
    report["problemCount"] = len(problems)
    if problems:
        if not a.check_only:
            os.makedirs(a.out, exist_ok=True); open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print("\n".join(problems[:100])); print(json.dumps({"ok": False, "error": f"{len(problems)} 个问题，未写目录", "problemCount": len(problems)}, ensure_ascii=False)); sys.exit(1)
    cb = dump(cat)
    ptr = dict(dev0)
    ptr.update({"pack": PACK, "catalog": CAT_BASE + "catalog.json", "catalog_sha256": sha(cb), "catalog_bytes": len(cb), "published_at": a.published_at})
    validate_catalog_pointer(ptr)
    if {k: v for k, v in ptr.items() if k not in PTR_CHANGED} != {k: v for k, v in dev0.items() if k not in PTR_CHANGED}: raise SystemExit("预览指针其他键被改动")
    ptr_af = dict(ptr); ptr_af["plans"] = dict(af0["plans"])
    validate_catalog_pointer(ptr_af)
    summary = {"ok": True, "problemCount": 0, "checkOnly": a.check_only, "catalog": {"bytes": len(cb), "sha256": sha(cb)}, "semantic": {"bytes": len(sraw), "sha256": sha(sraw)},
               "uploadFiles": len(receipts) + 4, "mediaFiles": len(receipts), "mediaBytes": sum(r["bytes"] for r in receipts),
               "changed": stat["changed"], "untouched": stat["untouched"], "revertEqualsPrev": revert_ok,
               "modes": {m: len(v) for m, v in report["modes"].items()}, "picks": picks, "notes": len(notes),
               "catalogMediaBytes": md["mediaBytes"], "testMode": test_mode}
    if a.check_only:
        print("\n".join(notes)); print(json.dumps(summary, ensure_ascii=False)); return
    # ---- 写文件（只追加：<P>/media 下已有且不同的文件拒绝覆盖；多出的别的文件拒绝）
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    for d_ in ("channels", "plans"):
        if os.path.isdir(os.path.join(a.out, d_)): raise SystemExit(f"{a.out}/{d_} 目录存在（本发布不生成指针 / plans），停下")
    allowed = {os.path.normcase(os.path.normpath(os.path.join(a.out, *r["path"].split("/")))) for r in receipts}
    if os.path.isdir(os.path.join(a.out, "media")):
        for r_, _, fs in os.walk(os.path.join(a.out, "media")):
            for n in fs:
                if os.path.normcase(os.path.normpath(os.path.join(r_, n))) not in allowed: raise SystemExit(f"{os.path.join(r_, n)} 不是本批新对象，停下（不覆盖、不删除）")
    plan = []
    for ent, src in media_plan:
        dst = os.path.join(a.out, *ent["path"].split("/"))
        if os.path.exists(dst):
            if sha_file(dst) != (ent["sha256"], ent["bytes"]): raise SystemExit(f"{dst} 已存在且不同，停下（不覆盖）")
        else:
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            tmp = dst + ".part"; shutil.copyfile(src, tmp)
            if sha_file(tmp) != (ent["sha256"], ent["bytes"]): os.remove(tmp); raise SystemExit(f"复制 {src} → {dst} 后 SHA 不符")
            os.replace(tmp, dst)
        plan.append({"id": ent["id"], "kind": ent["kind"], "path": ent["path"], "objectKey": ent["objectKey"], "source": dst, "contentType": ent["contentType"],
                     "bytes": ent["bytes"], "sha256": ent["sha256"]})
    open(os.path.join(a.out, "catalog.json"), "wb").write(cb); open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sraw)
    pb_ = ptr_bytes(ptr); pab = ptr_bytes(ptr_af)
    open(os.path.join(a.out, "pointer-preview.json"), "wb").write(pb_); open(os.path.join(a.out, "pointer-preview-af.json"), "wb").write(pab)
    afp = os.path.join(a.out, "af-plans", AF_PLANS["version"], "af-plans.json"); os.makedirs(os.path.dirname(afp), exist_ok=True)
    if os.path.exists(afp) and rd(afp) != afb: raise SystemExit(f"{afp} 已存在且不同，停下")
    open(afp, "wb").write(afb)   # 只给本地 AF 预检路由用；不在 plan.json 里
    open(os.path.join(a.out, "media-receipts.json"), "wb").write(dump(receipts))
    report.update({"catalog": summary["catalog"], "semantic": summary["semantic"], "receipts": {"files": len(receipts), "totalBytes": summary["mediaBytes"]},
                   "pointerPreview": ptr, "pointerPreviewAf": ptr_af, "pointerPreviewBytes": {"dev": [len(pb_), sha(pb_)], "af-dev": [len(pab), sha(pab)]}})
    open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
    for nme in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json"):
        b = rd(os.path.join(a.out, nme))
        plan.append({"id": None, "kind": "catalog", "path": nme, "objectKey": f"pack/{PACK}/{nme}", "source": os.path.join(a.out, nme),
                     "contentType": "application/json", "bytes": len(b), "sha256": sha(b)})
    for e in plan:
        ok = e["objectKey"].startswith(f"pack/{PACK}/") or (e["objectKey"].startswith(OBJ_MEDIA_PREFIX + "media/") and f"/{PACK}/" in e["objectKey"])
        if not ok or e["objectKey"].startswith("pack/channels/"): raise SystemExit(f"plan.json 里出现了不该上传的键 {e['objectKey']}")
    if len({e["objectKey"] for e in plan}) != len(plan): raise SystemExit("plan.json 键重复")
    open(os.path.join(a.out, "plan.json"), "wb").write(dump(plan))
    summary.update({"pointerPreview": {"pack": ptr["pack"], "catalog_sha256": ptr["catalog_sha256"], "catalog_bytes": ptr["catalog_bytes"], "sha256": sha(pb_)[:12]},
                    "pointerPreviewAf": {"plans": ptr_af["plans"]["version"], "sha256": sha(pab)[:12]}})
    print("\n".join(notes)); print(json.dumps(summary, ensure_ascii=False))


if __name__ == "__main__": main()
