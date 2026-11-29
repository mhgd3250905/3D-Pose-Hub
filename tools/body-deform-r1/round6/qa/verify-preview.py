"""Exercise R5/R6 controls at the actual preview URL, including a round trip."""
import argparse
import hashlib
import json
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


def ready(page, name):
    if "External Content Notice" in page.title():
        page.get_by_text("Open the page", exact=True).click()
    page.wait_for_function("window." + name, timeout=180_000)


def snapshot(page):
    return page.evaluate("""() => {
      const {player,camera,renderer,actor}=afReview;
      const gl=renderer.getContext();
      return {frame:player.frame, camera:camera.matrixWorld.toArray(), bones:Object.values(actor.rig.bones).flatMap(b=>b.matrixWorld.toArray()),
              width:gl.drawingBufferWidth, height:gl.drawingBufferHeight, tris:renderer.info.render.triangles,
              frames:player.manifest.frames,loop:document.querySelector('#loop').checked};
    }""")


def switch_model(page, key):
    page.locator("#variant").select_option(key)
    page.wait_for_function("key => !document.querySelector('#variant').disabled && new URL(location).searchParams.get('model')===key",
                           arg=key, timeout=120_000)
    assert page.locator("#variant").input_value() == key


def verify(url):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page(viewport={"width": 860, "height": 960})
        errors, assets = [], set()
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda msg: errors.append(msg.text) if "Shader Error" in msg.text else None)
        page.on("response", lambda r: assets.add(Path(urlsplit(r.url).path).name) if r.ok else None)
        page.goto(url+"?model=compact&frame=178", wait_until="domcontentloaded", timeout=120_000)
        ready(page, "afReview")
        page.locator("#loop").check()
        page.evaluate("afReview.draw(178)")
        box = page.locator("canvas").bounding_box()
        x, y = box["x"]+box["width"]/2, box["y"]+box["height"]/2
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(x+48,y+13,steps=5)
        page.mouse.up()
        r5 = snapshot(page)
        baseline = page.locator("canvas").screenshot()
        switch_model(page, "r6")
        r6 = snapshot(page)
        after = page.locator("canvas").screenshot()
        assert r5["frame"] == r6["frame"] == 178 and r5["frames"] == r6["frames"] == 661
        assert r5["loop"] and r6["loop"] and r5["bones"] == r6["bones"] and len(r6["bones"]) == 86*16
        assert max(abs(a-b) for a,b in zip(r5["camera"],r6["camera"])) < 1e-10
        assert r5["width"] == r6["width"] == r5["height"] == r6["height"] == 640
        assert baseline != after and "candidate-r6.mjs" in assets
        await_play = """async () => {await afReview.draw(659);document.querySelector('#play').click();}"""
        page.evaluate(await_play)
        page.wait_for_function("afReview.player.frame>0 && afReview.player.frame<300", timeout=90_000)
        page.evaluate("afReview.pause();afReview.draw(178)")
        switch_model(page, "compact")
        assert page.locator("canvas").screenshot() == baseline
        switch_model(page, "r6")
        page.locator("#holdout").click(timeout=120_000)
        ready(page, "review")
        pose = page.evaluate("review.show('r6',41,'side',true)")
        static_r5 = page.evaluate("review.show('compact',41,'side',false)")
        assert pose["camera"] == static_r5["camera"] and pose["hair"] and static_r5["hair"]
        assert page.evaluate("review.samples.length") == 96 and not errors, errors
        page.goto(url+"?model=r6&frame=178", wait_until="domcontentloaded", timeout=120_000)
        ready(page, "afReview")
        assert page.evaluate("afReview.player.frame===178 && Boolean(afReview.actor.appearance)") and not errors, errors
        return {"browser":browser.version,"url":url,"afFrame":178,"timelineFrames":661,"loopAcrossEnd":True,
                "directCandidateLink":True,"cameraRoundTrip":True,"boneMatrices":86,"r5CanvasSha256":hashlib.sha256(baseline).hexdigest(),
                "r6CanvasSha256":hashlib.sha256(after).hexdigest(),"drawTriangles":[r5["tris"],r6["tris"]],
                "staticHoldoutSamples":96,"staticPose":pose["action"],"shaderAndPageErrors":errors}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    result = verify(args.url)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(result, indent=2)+"\n", encoding="utf-8", newline="\n")
    print(json.dumps(result), flush=True)
