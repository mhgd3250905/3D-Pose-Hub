// Measure opposing hands in the chest frame. A positive separating
// distance excludes crossings even when the trunk turns in world space.
import {setup} from './surface.mjs';
import {Vector3,Quaternion} from 'three';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const [file,out]=process.argv.slice(2);
const bytes=fs.readFileSync(file),data=JSON.parse(bytes);
assert(data.mode==='v6'&&data.dense&&data.frames.length===data.N+1);
const {geo,apply}=await setup();
const hands=['leftHand','rightHand'].map(key=>geo.flatMap(({mesh,parts})=>
  parts.flatMap((name,i)=>name===key?[[mesh,i]]:[])));
assert(hands.every(g=>g.length>0));
const point=new Vector3();
function distance(f){
  apply(f);
  const origin=new Vector3(...f.J.torso);
  const inv=new Quaternion(...f.Q.torso).normalize().invert();
  const edge=hands.map((vertices,s)=>{
    let best=Infinity;
    for(const [m,i] of vertices){
      m.getVertexPosition(i,point).applyMatrix4(m.matrixWorld).sub(origin).applyQuaternion(inv);
      best=Math.min(best,point.x*(s?-1:1));
    }
    return best;
  });
  return +(1000*(edge[0]+edge[1])).toFixed(4);
}
const gap=data.frames.map(distance);
const source=createHash('sha256').update(bytes).digest('hex');
fs.writeFileSync(out,JSON.stringify({source,gap}),{flag:'wx'});
console.log(data.id,gap.length,Math.min(...gap),Math.max(...gap));
