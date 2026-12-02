"""Build an offline review reel and contact sheet from the finished package manifests."""
import argparse
import html
import json
import os
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def run(*args):
    subprocess.run(args, check=True, stdout=subprocess.DEVNULL)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--font", type=Path, required=True)
    args = parser.parse_args()
    dest = args.root.resolve()
    repo = Path(__file__).resolve().parents[2]
    family = read(repo / "catalog/production/pushup-library-r1/family.json")
    ids = [aid for group in family["groups"] for aid in group["newIds"]]
    review = dest / "review"
    review.mkdir(exist_ok=True)
    font = ImageFont.truetype(str(args.font), 33)
    small = ImageFont.truetype(str(args.font), 19)
    bg = "#f3f2ef"
    sheet = Image.new("RGB", (4 * 282, ((len(ids) + 3) // 4) * 274), bg)
    sheet_draw = ImageDraw.Draw(sheet)
    cards = []
    title = "俯卧撑动作库"
    with tempfile.TemporaryDirectory(dir=review) as folder:
        tmp = Path(folder)
        for index, aid in enumerate(ids):
            folder = dest / "packages" / aid
            pkg = read(folder / "package.json")
            if pkg["flags"]["sampledOnly"] or pkg["framesUsed"] != pkg["loopFrames"]:
                raise ValueError("Incomplete package " + aid)
            label = read(folder / "definition.json")["definition"]
            name = label["name"]["zh"]
            english = label["name"]["en"]
            skin = pkg["skins"]["v5-toon"]
            theme = skin["themes"]["light"]
            cover = dest / theme["cover"]["path"]
            video = dest / theme["video"]["path"]
            x, y = (index % 4) * 282, (index // 4) * 274
            with Image.open(cover) as im:
                sheet.paste(im.resize((232, 232), Image.Resampling.LANCZOS), (x + 25, y))
            sheet_draw.text((x + 141, y + 246), name, font=small, fill="#172738", anchor="mm")
            label_bar = Image.new("RGB", (720, 90), bg)
            draw = ImageDraw.Draw(label_bar)
            draw.text((26, 2), name, font=font, fill="#172738")
            draw.text((28, 53), english, font=small, fill="#415366")
            label_bar.save(tmp / "label.png")
            segment = f"part-{index:02}.mp4"
            run("ffmpeg", "-nostdin", "-loglevel", "error", "-i", str(video), "-i", str(tmp / "label.png"),
                "-filter_complex", "[0:v]pad=720:810:0:0[base];[base][1:v]overlay=0:720:format=auto,format=yuv420p",
                "-an", "-c:v", "libx264", "-crf", "18", "-threads", "2", str(tmp / segment))
            relative = lambda asset: html.escape(os.path.relpath(dest / asset["path"], review).replace(os.sep, "/"), quote=True)
            cue = html.escape(next(c["text"]["zh"] for c in label["cues"] if c["primary"]))
            cards.append(f'<article><h2>{html.escape(name)}</h2><p lang="en">{html.escape(english)}</p>'
                         f'<video controls playsinline preload="none" poster="{relative(theme["cover"])}" src="{relative(theme["video"])}"></video>'
                         f'<p>{cue}</p><p><a href="{relative(skin["themes"]["dark"]["video"])}">深色 MP4</a> · '
                         f'<a href="{relative(skin["transparentLoop"])}">透明 WebM</a></p></article>')
        (tmp / "list.txt").write_text("".join(f"file 'part-{i:02}.mp4'\n" for i in range(len(ids))), encoding="utf-8")
        run("ffmpeg", "-nostdin", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(tmp / "list.txt"),
            "-c", "copy", "-movflags", "+faststart", str(tmp / "pushup-library.mp4"))
        (tmp / "pushup-library.mp4").replace(review / "pushup-library.mp4")
    sheet.save(review / "contact-sheet.jpg", quality=94, optimize=True)
    page = ('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{title}</title><style>html{{background:#f3f2ef;color:#172738;font:16px/1.5 system-ui,sans-serif}}'
            'body{max-width:1120px;margin:auto;padding:24px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:24px}'
            'article{padding:16px;background:white;border-radius:8px}h2{font-size:20px;margin:0}p{margin:6px 0}video{width:100%;display:block}a{color:#12526b}</style>'
            f'<h1>{title}</h1><p>{len(ids)} 个新动作 · 本地审片</p><p><a href="pushup-library.mp4">连续播放全部动作</a></p>'
            '<main>' + "".join(cards) + '</main></html>')
    (review / "index.html").write_text(page, encoding="utf-8")


if __name__ == "__main__":
    main()
