"""Isolate helper storage, r7, and v3.1 using the same static-pose WebGL readback."""
import argparse
from pathlib import Path

from browser import R1,browser,save,sha
from compact_check import sources


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--mode",choices=("helper","r7","r7-helper","v31","exact"),required=True)
    p.add_argument("--suite",choices=("original","holdout"),required=True)
    p.add_argument("--raw",type=Path,required=True)
    a=p.parse_args()
    # This server interception applies only to the test page; both reference
    # and production files remain immutable. Each shadow actor changes one stage.
    js=(R1/"round5/audit/compact-check.mjs").read_text(encoding="utf-8")
    shader_only=a.mode=="v31"
    wasm_only=a.mode in ("r7","r7-helper")
    install="""
    const {installLayers}=await import('../../rig.mjs');
    next.layers=await installLayers(next.rig,next.scene);
    """
    if wasm_only:
        install="""
        const {createR7}=await import('../r7/runtime.mjs');
        const {applyCrotchFixV31}=await import('../../reference/crotchfix-v31.js');
        const r7=await createR7(next.rig), previous=next.scene.onBeforeRender;
        next.scene.onBeforeRender=function(...args){previous?.apply(this,args);r7.update();};
        const v31=applyCrotchFixV31({scene:next.scene,mesh:next.rig.pants});
        next.layers=[r7,v31];
        """
    if shader_only:
        install="""
        const {applyCrotchFix}=await import('../../reference/crotchfix.js');
        const {createV31}=await import('../v31/runtime.mjs');
        const {createR7}=await import('../r7/runtime.mjs');
        const r7=applyCrotchFix({scene:next.scene,mesh:next.rig.pants});
        // The GPU v3.1 history chooses its mask from the static r7 control map.
        // Obtain only that map from a temporary independent rig.
        const tmp=await loadActor('palm',renderer,camera,{baked:true});
        await createR7(tmp.rig);
        next.rig.pants.geometry.attributes.position.r7ControlIndices=tmp.rig.pants.geometry.attributes.position.r7ControlIndices;
        const v31=await createV31(next.rig,renderer), prev=next.scene.onBeforeRender;
        next.scene.onBeforeRender=function(...args){prev?.apply(this,args);v31.update();};
        next.layers=[r7,v31];
        """
    anchor="await installCompact(next,renderer);"
    assert js.count(anchor)==1
    js=js.replace(anchor,install)
    if a.mode not in ("helper","r7-helper"):
        anchor="const helpers=bones.filter(n=>!primaryJointNames.includes(n)).map(n=>next.rig.bones[n]);"
        assert js.count(anchor)==1
        js=js.replace(anchor,"const helpers=[];")
    before=sources()
    with browser(capture_dir=a.raw,max_frames=42 if a.suite=="original" else 96) as (page,_,ver):
        page.route("**/round5/audit/compact-check.mjs",lambda route:route.fulfill(body=js,content_type="text/javascript"))
        data=page.evaluate("""async args=>{
            const {check}=await import(new URL('round5/audit/compact-check.mjs',document.baseURI));
            return check(args);
        }""",dict(suite=a.suite))
    after=sources()
    data.update(browser=ver,sourceSha256=before,changedDuringCapture=[k for k in before if before[k]!=after[k]],
                isolation=a.mode,isolationSourceSha256=sha(Path(__file__)))
    save(a.raw/"capture.json",data)
    print(a.mode,a.suite,data["compared"],data["matrixPeak"],flush=True)


if __name__=="__main__":
    main()
