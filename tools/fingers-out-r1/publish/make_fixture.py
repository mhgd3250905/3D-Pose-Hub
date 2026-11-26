#!/usr/bin/env python3
"""沙箱小样数据（只给 build_r2_v29.py / verify_r2_v29.py / SDK 预检做端到端自测，不是成片，不能上传）。照抄 tools/flare-warmup-r2/publish/make_fixture.py（r2-v27）。

    python3 tools/fingers-out-r1/publish/make_fixture.py --root <dir> [--fake-voice] [--reuse-cache <dir>]

写（2 个手指朝外变体）：
  <root>/render/masters/<id>/layer-manifest.json   与 render-masters-v5r2 同字段子集（1080、fps 30、循环时长取 actions.json、complete、v5-toon、
                                                   配方 = 本分支、v5.crotchFix r2）
  <root>/render/packages/<id>/package.json         loopFrames、keyframes.peak、flags
  <root>/media/media/<id>/r2-v29/<id>.{rgb-alpha.mp4,cover.alpha.webp,thumbnail.alpha.webp}
      ffmpeg 生成的 1 帧小样（720×1440 h264 yuv420p / 640 / 192 webp，每个动作颜色不同 → SHA 不同）
  --fake-voice：<root>/voice/packages/<id>/...：要重合成的 6 段 = 正弦波 m4a；文字与原动作相同的 24 段 = 原动作线上语音原字节
                （voice_fingers_out.fetch 只读 GET 公网 CDN，字节数 / SHA 对 r2-v28 目录；--reuse-cache 缓存，重复跑不再下载）+ 两份清单；
                不加则用 voice_fingers_out.py 真合成。
"""
import argparse, hashlib, json, math, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, HERE)
import build_r2_v29 as B  # noqa: E402
import voice_fingers_out as VF  # noqa: E402


def sha(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()


def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--root", required=True); ap.add_argument("--fake-voice", action="store_true"); ap.add_argument("--reuse-cache")
    a = ap.parse_args(); r = os.path.abspath(a.root)
    acts = json.load(open(os.path.join(ROOT, B.PLAN_PATH), encoding="utf-8"))["actions"]
    _, base_by_id = VF.load_base()
    rc = os.path.abspath(a.reuse_cache or os.path.join(r, "reuse-cache")); os.makedirs(rc, exist_ok=True)
    for n, p in enumerate(acts):
        i = p["id"]
        rp = os.path.join(ROOT, B.RECIPE_DIR, f"{i}.json")
        fps = 30; dur = float(max(w[1] for w in p["phases"]["all"])); N = int(round(fps * dur))
        frames = [{"frame": f, "time": f / fps, "endpoint": False, "pulse": round(0.5 - 0.5 * math.cos(f / N * 6.283), 4)} for f in range(N)]
        frames.append({"frame": N, "time": dur, "endpoint": True, "pulse": frames[0]["pulse"]})
        m = {"format": "fixture-layer-manifest", "actionId": i, "id": i, "size": 1080, "fps": fps, "durationSeconds": dur, "loopFrames": N, "complete": True,
             "profile": {"id": "v5"}, "skins": [{"id": "v5-toon"}], "recipe": {"path": f"{B.RECIPE_DIR}/{i}.json", "sha256": sha(rp)},
             "v5": {"entry": "tools/flare2-moves-r3/v5/render-masters-v5r2.mjs", "crotchFix": {"version": B.CROTCH["version"], "by": "default",
                                                                                              "patchSha256": B.CROTCH["patchSha256"]}},
             "productionModel": "coach-v3r3-wristfix@v5-toon (pose solved on training-human-v3-armfix@0.1.0-r2)", "frames": frames, "fixture": True}
        md = os.path.join(r, "render", "masters", i); os.makedirs(md, exist_ok=True)
        json.dump(m, open(os.path.join(md, "layer-manifest.json"), "w"), indent=1)
        pd = os.path.join(r, "render", "packages", i); os.makedirs(pd, exist_ok=True)
        json.dump({"actionId": i, "loopFrames": N, "keyframes": {"start": 0, "peak": N // 2, "end": N - 1}, "flags": {"sampledOnly": False}, "fixture": True},
                  open(os.path.join(pd, "package.json"), "w"), indent=1)
        od = os.path.join(r, "media", "media", i, B.PACK); os.makedirs(od, exist_ok=True)
        col = f"0x{(37 * n + 40) % 256:02x}{(91 * n + 80) % 256:02x}{(13 * n + 120) % 256:02x}"
        ff("-f", "lavfi", "-i", f"color=c={col}:s=720x1440:d=0.1:r=30", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-frames:v", "2", os.path.join(od, f"{i}.rgb-alpha.mp4"))
        for kind, s in (("cover", 640), ("thumbnail", 192)):
            ff("-f", "lavfi", "-i", f"color=c={col}:s={s}x{s}", "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", os.path.join(od, f"{i}.{kind}.alpha.webp"))
        if a.fake_voice:
            vd = os.path.join(r, "voice", "packages", i); tp = os.path.join(ROOT, B.TEXT_DIR, f"{i}.json")
            t = VF.load_text(p)
            base = {"status": "technical-passed", "summary": {"auditFailed": []}, "lines": {"zh": {}, "en": {}}}
            gm = {"status": "technical-passed", "summary": {"auditFailed": []}, "text": {"sha256": VF.gitbytes.blob_sha(f"{B.TEXT_DIR}/{i}.json")},
                  "lines": {"zh": {}, "en": {}}}
            for clip, lang, text, role, (kind, f) in VF.classify(p, t, base_by_id):
                fp = os.path.join(vd, "voice", lang, f"{clip}.m4a"); os.makedirs(os.path.dirname(fp), exist_ok=True)
                if kind == "reuse":
                    cp = os.path.join(rc, f["sha256"] + ".m4a")
                    if not (os.path.isfile(cp) and sha(cp) == f["sha256"]):
                        bb = VF.fetch(f["downloadUrl"])
                        assert len(bb) == f["bytes"] and VF.sha_b(bb) == f["sha256"], f["path"]
                        open(cp, "wb").write(bb)
                    open(fp, "wb").write(open(cp, "rb").read()); dur = f["durationSeconds"]
                    prov = {"reusedFrom": {"pack": VF.BASE_PACK, "path": f["path"], "sha256": f["sha256"]}}
                else:
                    ff("-f", "lavfi", "-i", f"sine=f={300 + 7 * n + len(text)}:d=0.3", "-c:a", "aac", "-b:a", "64k", fp); dur = 0.3; prov = {"fixture": "sine"}
                ent = {"text": text, "role": role, "ref": {"sha256": sha(fp), "durationSeconds": dur}, "provenance": prov}
                (gm if clip.startswith("g.") else base)["lines"][lang][clip] = ent
            json.dump(base, open(os.path.join(vd, "voice-manifest.json"), "w"), ensure_ascii=False)
            json.dump(gm, open(os.path.join(vd, "voice-guide-manifest.json"), "w"), ensure_ascii=False)
    print(json.dumps({"fixture": r, "actions": len(acts), "fakeVoice": a.fake_voice}))


if __name__ == "__main__": main()
