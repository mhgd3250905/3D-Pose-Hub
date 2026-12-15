// The two shoes roll onto their sides. Test actual shoe and support-hand
// vertices against the mat and reject intersecting shoe projections.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {setup} from './surface.mjs';
const {geo,apply}=await setup();
const data=JSON.parse(fs.readFileSync(process.argv[2]));
assert.equal(data.id,"t-straight-arm-side-plank-switch");
assert.equal(data.mode,"v6");
const frames=data.frames;
assert.equal(frames.length,361);
const v=geo[0].mesh.position.clone(),cache=new Map();
let gap=Infinity,margin=Infinity;
const inspect=geo.map(({parts,mesh})=>({mesh,points:parts.flatMap((k,i)=>/(Foot|Toe|Hand)$/.test(k)?[[i,k.startsWith('left')?0:1,k.endsWith('Hand')]]:[])}));
for(const [i,f] of frames.entries()){
  const side=i<180?0:1;
  const key=JSON.stringify([side,f.J,f.Q]);
  if(cache.has(key))continue;
  cache.set(key,true);
  apply(f);
  let left=Infinity,right=-Infinity;
  for(const {mesh,points} of inspect)for(const [index,s,hand] of points){
    mesh.getVertexPosition(index,v).applyMatrix4(mesh.matrixWorld);
    if(hand && s!==side && v.y>.005)continue;
    margin=Math.min(margin,.305-Math.abs(v.z),.915-Math.abs(v.x-.55));
    if(!hand){
      if(s===0)left=Math.min(left,v.z);
      else right=Math.max(right,v.z);
    }
  }
  gap=Math.min(gap,left-right);
}
console.log(JSON.stringify({shoeGapMm:gap*1000,matMarginMm:margin*1000}));
assert(gap>.004 && margin>.003);
