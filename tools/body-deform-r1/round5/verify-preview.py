"""Open the actual compact player and check its network, controls and static-pose review."""
import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


def verify(url):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page(viewport={"width": 412, "height": 850})
        errors, requests, completed = [], [], []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda msg: errors.append(msg.text) if "Shader Error" in msg.text else None)
        page.on("request", lambda request: requests.append(urlsplit(request.url).path))
        page.on("response", lambda response: completed.append(urlsplit(response.url).path) if response.ok else None)
        page.goto(url + "?model=compact", wait_until="domcontentloaded", timeout=120_000)
        if "External Content Notice" in page.title():
            page.get_by_text("Open the page", exact=True).click()
        page.wait_for_function("window.afReview", timeout=180_000)
        result = page.evaluate("""async () => {
          const {draw,player,actor,renderer}=afReview;
          const snap=()=>Object.values(actor.rig.bones).flatMap(b=>b.matrixWorld.toArray());
          await draw(178);
          const bones=snap();
          for (const frame of [660,0,516,517,178]) await draw(frame);
          const again=snap();
          if (!bones.every((value,i)=>value===again[i])) throw Error('Bone seek mismatch');
          const gl=renderer.getContext();
          const status={frames:player.manifest.frames,fps:player.manifest.fps,bytes:player.manifest.file.bytes,
                        helper:player.manifest.file.path.split('/').pop(),
                        width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,
                        bones:bones.length/16,layers:actor.layers.length,clothingFiles:0};
          await draw(658);
          document.querySelector('#loop').checked=true;
          document.querySelector('#play').click();
          return status;
        }""")
        page.wait_for_function("afReview.player.frame>0 && afReview.player.frame<200", timeout=90_000)
        page.locator("#play").click()
        assert page.locator("#play").inner_text() == "播放"
        files = [Path(path).name for path in requests]
        assert "solver.wasm" in files and "topology.bin" in files
        helpers={Path(path).name for path in completed if Path(path).name.startswith("aux-")}
        assert helpers == {result["helper"]}, helpers
        assert not any(name.startswith("cloth-") for name in files)
        assert (result["frames"], result["fps"], result["bones"], result["layers"]) == (661,120,86,2)
        assert result["width"] == result["height"] == 640
        holdout_url = page.locator("#holdout").get_attribute("href")
        assert "model=compact" in holdout_url
        page.locator("#holdout").click(timeout=90_000)
        if "External Content Notice" in page.title():
            page.get_by_text("Open the page", exact=True).click()
        page.wait_for_function("window.review", timeout=180_000)
        pose = page.evaluate("review.show('compact',41,'side',true)")
        assert pose["mode"] == "compact" and pose["hair"]
        result.update(holdingPose=pose["action"], samples=page.evaluate("review.samples.length"),
                      replayAfterSeek=True, renderer=browser.version)
        assert result["samples"] == 96
        if errors:
            raise ValueError(errors)
        return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    summary = json.dumps(verify(args.url), ensure_ascii=False, indent=2) + "\n"
    print(summary)
    if args.out:
        args.out.write_text(summary, encoding="utf-8", newline="\n")
