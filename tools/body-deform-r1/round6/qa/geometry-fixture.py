"""Recreate frozen isolated-pose helper samples in the same Chrome/Three driver as round five."""
import argparse
import base64
from compression import zstd
import hashlib
import json
from pathlib import Path
import sys

QA=Path(__file__).resolve().parent
R1=QA.parents[1]
sys.path.insert(0,str(R1/"round5/audit"))
from browser import browser,save,sha


def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument("out",type=Path)
    out=parser.parse_args().out
    with browser() as (page,_,version):
        for suite,name in (("original","motion-samples.json"),("holdout","round3/holdout-samples.json")):
            result=page.evaluate("""async ({suite,name})=>{
              const THREE=await import('three');
              const {loadActor,loadAirFlare}=await import('/round3/playback.mjs');
              const {installCompact}=await import('/round5/compact.mjs');
              const {createDriver}=await import('/variants.mjs');
              const {applySample,primaryJointNames,captureJoints}=await import('/rig.mjs');
              const {createCapture,visibleMeshes}=await import('/round4/audit/vertex-internals.mjs');
              const full=await loadAirFlare(),cam=full.cams.v0;
              const camera=new THREE.PerspectiveCamera(cam.f,1,.02,50);
              camera.position.fromArray(cam.p);camera.lookAt(...cam.t);camera.updateMatrixWorld(true);
              const cap=createCapture(),a=await loadActor('palm',cap.renderer,camera,{baked:true});
              await installCompact(a,cap.renderer);
              a.scene.traverse(o=>{if(o.isMesh && o!==a.rig.pants)o.visible=false;});
              const draw=visibleMeshes(a);
              const driver=await createDriver('palm',THREE,a.rig.root,async f=>(await fetch('/'+f)).json());
              const names=Object.keys(a.rig.bones).filter(n=>!primaryJointNames.includes(n));
              const poses=(await(await fetch('/'+name)).json()).samples;
              const raw=new Float32Array(poses.length*names.length*10);
              for(let i=0;i<poses.length;i++){
                applySample(a.rig,poses[i]);driver.update({discontinuity:true});
                for(let j=0;j<names.length;j++){
                  const b=a.rig.bones[names[j]],k=10*(i*names.length+j);
                  b.position.toArray(raw,k);b.quaternion.toArray(raw,k+3);b.scale.toArray(raw,k+7);
                  b.position.fromArray(raw,k);b.quaternion.fromArray(raw,k+3);b.scale.fromArray(raw,k+7);
                }
                a.rig.root.updateMatrixWorld(true);cap.frame(a,draw,camera);captureJoints(a.rig);
              }
              cap.renderer.dispose();
              const bytes=new Uint8Array(raw.buffer),chunks=[];
              for(let o=0;o<bytes.length;o+=8192)chunks.push(String.fromCharCode(...bytes.subarray(o,o+8192)));
              return {raw:btoa(chunks.join('')),order:JSON.stringify(names),
                      text:JSON.stringify({id:'qa-'+suite,fps:120,frames:poses})};
            }""",{"suite":suite,"name":name})
            raw=base64.b64decode(result["raw"]);text=result["text"].encode()
            track=json.loads(text)
            digest=lambda b:hashlib.sha256(b).hexdigest()
            meta=json.loads((R1/"af-dev-r5-r1/assets/breaking-airflare-r9f-r5.helper.json").read_bytes())
            if digest(result["order"].encode())!=meta["orderSha256"]:raise ValueError("Different helper order")
            packed=zstd.compress(raw,3)
            meta.update(action=track["id"],frames=len(track["frames"]),fps=120,trackContentSha256=digest(text),
                        sourceSha256=digest(text),file=dict(path="helpers.bin",bytes=len(packed),sha256=digest(packed),
                                                           decodedSha256=digest(raw)))
            folder=out/suite;folder.mkdir(exist_ok=True,parents=True)
            (folder/"track.json").write_bytes(text);(folder/"helpers.bin").write_bytes(packed)
            save(folder/"helpers.json",meta)
            save(folder/"fixture.json",dict(suite=suite,browser=version,samples=meta["frames"],poseBytesSha256=sha(R1/name),
                rawHelpersSha256=digest(raw),inputModelSha256=meta["modelSha256"],sourceDriverSha256=meta["driverSha256"]))


if __name__=="__main__":
    main()
