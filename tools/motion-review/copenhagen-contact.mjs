// Replay R3 against the bench geometry in drill-anim/page/props.js.
// The pad, centre rail and posts are separate boxes. All distances in mm.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {setup} from './surface.mjs';
import {cast} from './mesh-gap.mjs';

const record=JSON.parse(fs.readFileSync(process.argv[2]));
const {frames,props}=record;
assert(record.id==='adductors-B' && record.mode==='v6' && record.dense && frames.length===241);
const bench=props.find(p=>p.type==='bench');
assert(bench.yaw===90 && bench.at[1]===0);
const [X,,Z]=bench.at.map(x=>x*1000),L=bench.length*1000,W=(bench.width??.29)*1000,H=bench.height*1000;
const frame=[[X,H-80,Z,25,20,L*.43]];
for(const dir of [-1,1]){
  const z=Z+dir*L*.36;
  frame.push([X,(H-60)/2,z,25,(H-100)/2,25],[X,20,z,W/2+60,20,30]);
}
const {apply,geo}=await setup(),v=new Vector3();
function check(f){
  apply(f);
  const hand=[],body=[],knee=new Vector3(...f.J.rightShin).multiplyScalar(1000);
  let pad=Infinity,lower=Infinity,steel=Infinity;
  for(const {mesh,parts} of geo){
    const points=[];
    for(let i=0;i<parts.length;i++){
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).multiplyScalar(1000);
      const {x,y,z}=v,k=parts[i];
      // Project the right palm down onto skin, using height as the cast axis.
      if(/^right(Hand|Wrist)/.test(k))hand.push({x:y,y:x,z});
      if(/torso|spine|pelvis|Hip|Thigh/.test(k))points[i]={x:y,y:x,z};
      if(x>X+W/2+65)continue;
      const edge=Math.max(Math.abs(x-X)-W/2,Math.abs(z-Z)-L/2);
      if(edge<=0 && k.startsWith('right') && v.distanceToSquared(knee)<100**2)pad=Math.min(pad,y-H);
      const dist=Math.max(edge,Math.abs(y-H+30)-30);
      if(!k.startsWith('right'))lower=Math.min(lower,dist);
      assert(dist>=0,'Vertex inside bench pad at '+f.f);
      for(const [cx,cy,cz,rx,ry,rz] of frame)
        steel=Math.min(steel,Math.max(Math.abs(x-cx)-rx,Math.abs(y-cy)-ry,Math.abs(z-cz)-rz));
    }
    const ix=mesh.geometry.index.array;
    for(let i=0;i<ix.length;i+=3){
      const a=points[ix[i]],b=points[ix[i+1]],c=points[ix[i+2]];
      if(a&&b&&c)body.push([a,b,c]);
    }
  }
  return {pad,lower,steel,hand:cast(hand,body,1).gap};
}
const poses=new Map();
frames.forEach((f,i)=>{
  assert.equal(f.f,i);
  const key=JSON.stringify([f.J,f.Q]);
  if(!poses.has(key))poses.set(key,check(f));
});
const summary={frames:frames.length,poses:poses.size};
for(const key of ['pad','lower','steel','hand']){
  const series=Array.from(poses.values(),p=>p[key]);
  summary[key]=[Math.min(...series),Math.max(...series)];
}
console.log(summary);
assert(summary.pad[0]>=0 && summary.pad[1]<1.5);
assert(summary.steel[0]>0 && summary.lower[0]>5);
assert(summary.hand[0]>0 && summary.hand[1]<4);
