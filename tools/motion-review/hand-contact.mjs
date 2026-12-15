// Reuse the V5 player's own per-finger vertex assignments and deformations.
// The normal browser QA only reports the minimum for the whole hand.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {Vector3,Quaternion,Matrix4} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

globalThis.self=globalThis;
const sha=b=>createHash('sha256').update(b).digest('hex');
const sides=['left','right'];
export async function contacts(id,localPivots=false){
  const b=fs.readFileSync('tools/v5/runtime/model/coach-v3r3-wristfix.glb');
  const {scene:root}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
  root.updateMatrixWorld(true);
  const fitness=id==='t-kneeling-fingertip-plank'||id==='h-side-lying-neck-lift';
  const player=localPivots?'tools/motion-review/finger-pivots-r1/v5r2-ext.js':
    'tools/'+(fitness?'fitness-b2-hark':'flare2-moves-r3')+'/v5/v5r2-ext.js';
  const src=fs.readFileSync(player,'utf8').replaceAll('\r\n','\n');
  assert.equal(sha(src),localPivots?'2d5cef5029962d98120e3d949a696b31250cb0e0a9e1f66b964bb42cec18fd62':
    fitness?'7f929aa036e3eecd4585d08e49ec551a313f0c2f4b717b91cc7b542f0efa105b':
    '9f211a87c868a3c803061ad24dc6acc1e2293719a5087bfe76c98c60502796e6');
  // Export the player's existing classifier for this process only.
  const code=src.replace("from 'three'",'from '+JSON.stringify(import.meta.resolve('three')))
    .replace('info.handVerts =','window.classifier=rigs; window.deform=applyHand; info.handVerts =');
  const {installR2}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
  globalThis.window={__v5:{root,pose(){return {};}}};
  const hands=Object.fromEntries(sides.map(s=>[s,[Array(19).fill(0)]]));
  installR2({hands});
  const {classifier,deform}=window;
  const p=new Vector3(),q=new Quaternion(),world=new Matrix4(),one=new Vector3(1,1,1);
  const groups={};
  for(const side of sides){
    const rig=classifier[side];
    groups[side]=rig.sets.map(set=>{
      const inv=set.toM.clone().invert();
      const tags=set.wts.map((weights,k)=>{
        const i=weights.reduce((a,b)=>a[1]>b[1]?a:b)[0];
        const axis=i===4?rig.T:rig.F[i];
        const u=set.rest[k].clone().sub(i===4?axis.C:axis.M).dot(axis.D);
        return [i, u>(i===4 ? .055 : axis.L-.015),u<.013];
      });
      return {set,inv,tags};
    });
  }
  return (frame,side,values=frame.fingers[side],visit)=>{
    deform(side,values);
    const bone=side+'Hand';
    world.compose(p.fromArray(frame.J[bone]),q.fromArray(frame.Q[bone]).normalize(),one);
    const tip=Array(5).fill(Infinity),base=tip.slice(),all=tip.slice();
    const sole=Array(5).fill(null);
    for(const {set,inv,tags} of groups[side]){
      const transform=world.clone().multiply(inv);
      for(let k=0;k<tags.length;k++){
        const [i,isTip,isBase]=tags[k];
        const y=1000*p.fromBufferAttribute(set.P,set.idx[k]).applyMatrix4(transform).y;
        if(visit)visit(p);
        all[i]=Math.min(all[i],y);
        if(isTip && y<tip[i]){
          tip[i]=y;
          sole[i]=[p.x*1000,p.z*1000];
        }
        if(isBase)base[i]=Math.min(base[i],y);
      }
    }
    return {tip,base,all,sole};
  };
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const input=fs.readFileSync(process.argv[2]);
  const {id,mode,frames,floorY,recipe}=JSON.parse(input);
  assert.equal(mode,'v5');
  assert.equal(floorY,0);
  const deps=JSON.parse(fs.readFileSync(recipe)).r2DepsSha256Lf??{};
  const measure=await contacts(id,!!deps['tools/motion-review/finger-pivots-r1/v5r2-ext.js']);
  const samples=frames.map(f=>Object.fromEntries(sides.map(s=>[s,measure(f,s)])));
  console.log(JSON.stringify({source:sha(input),samples},(_,v)=>{
    if(typeof v!=='number')return v;
    assert(Number.isFinite(v));
    return +v.toFixed(3);
  }));
}
