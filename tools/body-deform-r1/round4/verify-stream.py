"""Exercise the published player's block boundaries, reverse seeks and loop."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("url")
    ap.add_argument("--modes",nargs="+",default=["baked","baked-palm"])
    ap.add_argument("--out",type=Path)
    args=ap.parse_args()
    result={}
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel="chrome")
        page=browser.new_page(viewport={"width":412,"height":850})
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.on("console",lambda m:errors.append(m.text) if "Shader Error" in m.text else None)
        for key in args.modes:
            page.goto(args.url+"?model="+key,wait_until="domcontentloaded",timeout=120_000)
            if "External Content Notice" in page.title():
                page.get_by_text("Open the page",exact=True).click()
            page.wait_for_function("window.afReview",timeout=210_000)
            data=page.evaluate("""async () => {
              const {draw,player,actor,track}=afReview;
              const snapshot=()=>Object.values(actor.rig.bones).flatMap(b=>b.matrixWorld.toArray());
              await draw(178);
              const first=snapshot();
              await draw(660);
              await draw(0);
              await draw(178);
              const again=snapshot();
              if (!first.every((x,i)=>x===again[i])) throw Error('Reverse seek changed bone matrices');
              await Promise.all([draw(510),draw(9),draw(308)]);
              if (player.frame!==308) throw Error('Rapid seek did not keep the last input');
              await draw(658);
              document.querySelector('#loop').checked=true;
              document.querySelector('#play').click();
              return {sourceFrames:track.frames.length,bones:Object.keys(actor.rig.bones).length,
                layers:actor.layers.length,solverPresent:!!actor.driver,sameRevisit:true,
                blockCount:player.manifest.chunks.length};
            }""")
            page.wait_for_function("afReview.player.frame>0 && afReview.player.frame<200",timeout=120_000)
            page.locator("#play").click()
            data["loopPaused"]=page.locator("#play").inner_text()=="播放"
            data["stream"]=page.evaluate("afReview.player.stats")
            assert data["loopPaused"] and data["layers"]==0 and not data["solverPresent"]
            assert data["sourceFrames"]==661 and data["bones"]==86 and data["stream"]["peakResidentBlocks"]<=2
            assert not page.evaluate("document.documentElement.scrollWidth>innerWidth")
            print(key,data,flush=True)
            result[key]=data
        browser.close()
    if errors:
        raise RuntimeError(errors)
    if args.out:
        args.out.write_text(json.dumps(result,indent=2)+"\n",encoding="utf8",newline="\n")


if __name__=="__main__":
    main()
