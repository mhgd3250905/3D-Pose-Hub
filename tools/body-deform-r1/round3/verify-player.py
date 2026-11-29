"""Verify the exact AF track and the live deformation modes through the public player."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

def open_page(page, url):
    page.goto(url, wait_until="domcontentloaded", timeout=120_000)
    if "External Content Notice" in page.title():
        page.get_by_text("Open the page",exact=True).click()
    page.wait_for_function("window.afReview", timeout=180_000)

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("url", help="URL of af-player.html")
    ap.add_argument("--modes", nargs="+", default=["layers","candidate","r2","r3"])
    ap.add_argument("--out", type=Path)
    args = ap.parse_args()
    results, errors = {}, []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width":412,"height":850})
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.on("console",lambda m:errors.append(m.text) if "Shader Error" in m.text else None)
        for mode in args.modes:
            open_page(page,args.url+"?model="+mode)
            check = page.evaluate("""() => {
                const {actor,draw,track,renderer}=afReview;
                const bones=Object.values(actor.rig.bones);
                const snapshot=()=>bones.flatMap(b=>b.matrixWorld.toArray());
                const geometry=actor.rig.pants.geometry;
                const names=['position','normal'];
                if (geometry.hasAttribute('toonN')) names.push('toonN');
                function readPants(name) {
                  const attribute=geometry.getAttribute(name);
                  if (!attribute || attribute.itemSize!==3 || !attribute.count)
                    throw Error('Missing pants vertex attribute: '+name);
                  const values=new Float64Array(3*attribute.count);
                  for (let i=0; i<attribute.count; i++) {
                    values[3*i]=attribute.getX(i);
                    values[3*i+1]=attribute.getY(i);
                    values[3*i+2]=attribute.getZ(i);
                  }
                  return values;
                }
                const counters=()=>actor.layers.map(layer=>layer.stats.frames);
                const layerFrames=[counters()];
                draw(178);
                layerFrames.push(counters());
                const pantsAt178=names.map(readPants);
                const one=snapshot(), weights=[...(actor.rig.meshes[0].morphTargetInfluences??[])];
                draw(420);
                layerFrames.push(counters());
                draw(178);
                layerFrames.push(counters());
                const pantsSeek={};
                for (const [i,name] of names.entries()) {
                  const before=pantsAt178[i], after=readPants(name);
                  if (before.length!==after.length) throw Error('Pants vertex count changed: '+name);
                  let changed=0, maxDiff=0;
                  for (let j=0; j<before.length; j++) {
                    if (!Number.isFinite(before[j]) || !Number.isFinite(after[j]))
                      throw Error('Nonfinite pants data: '+name);
                    if (!Object.is(before[j],after[j])) changed++;
                    maxDiff=Math.max(maxDiff,Math.abs(before[j]-after[j]));
                  }
                  pantsSeek[name]={vertices:after.length/3,changedComponents:changed,maxDiff};
                }
                const two=snapshot(), next=actor.rig.meshes[0].morphTargetInfluences??[];
                const maxSeekDiff=Math.max(0,...one.map((x,i)=>Math.abs(x-two[i])),...weights.map((x,i)=>Math.abs(x-next[i])));
                const result={sourceFrames:track.frames.length,fps:track.fps,bones:bones.length,shapes:weights.length,
                  nonzeroShapesAt178:weights.filter(x=>x!==0).length,maxSeekDiff,drawCalls:renderer.info.render.calls,
                  skinnedMeshes:actor.rig.meshes.length,hair:!!actor.rig.bones.head.getObjectByName('hair-spiky'),
                  layerCount:actor.layers.length,layerFrames,pantsSeek};
                draw(0);
                return result;
            }""")
            assert check["sourceFrames"]==661 and check["fps"]==120 and check["hair"]
            assert check["maxSeekDiff"]<1e-12 and check["drawCalls"]>0 and check["skinnedMeshes"]==8
            expected_layers=0 if mode=="candidate" else 2
            assert check["layerCount"]==expected_layers, (mode,check["layerCount"])
            for previous,current in zip(check["layerFrames"],check["layerFrames"][1:]):
                assert all(isinstance(n,int) and n==p+1 for p,n in zip(previous,current,strict=True)), (mode,check["layerFrames"])
            assert all(v["changedComponents"]==0 for v in check["pantsSeek"].values()), (mode,check["pantsSeek"])
            assert (check["bones"],check["shapes"])=={"layers":(22,0),"candidate":(52,32),
                "r2":(48,0),"r3":(86,0)}[mode]
            assert mode!="candidate" or check["nonzeroShapesAt178"]>0
            if mode=="r3":
                page.click("#play")
                page.wait_for_function("window.afReview.player.frame === 660",timeout=75_000)
                page.click("#play")
                page.wait_for_function("window.afReview.player.frame > 0 && window.afReview.player.frame < 600")
                page.click("#play")
                assert page.locator("#play").inner_text()=="播放"
                check["completePlaybackAndReplay"]=True
            assert not page.evaluate("document.documentElement.scrollWidth>innerWidth")
            results[mode]=check
            print(mode,check,flush=True)
        browser.close()
    if errors:
        raise RuntimeError(errors)
    if args.out:
        args.out.parent.mkdir(parents=True,exist_ok=True)
        args.out.write_text(json.dumps(results,indent=2)+"\n",encoding="utf-8")

if __name__=="__main__":
    main()
