// Minimum distance to the front face. The wall behind the athlete faces
// +Z, and the front support for knee dorsiflexion faces -Z.
import {setup} from './surface.mjs';
import {Vector3} from 'three';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const {geo,apply}=await setup();
const v=new Vector3(),knee=new Vector3();
function clearance(frame,wall){
  apply(frame);
  const facing=wall.yaw===180;
  if(facing)knee.fromArray(frame.J.leftShin);
  const gap=facing?{all:Infinity,knee:Infinity,shoe:Infinity,other:Infinity}
                  :{all:Infinity,back:Infinity,hips:Infinity};
  const [x,y,z]=wall.at;
  const [width,height]=wall.size;
  for(const {parts,mesh} of geo){
    for(let i=0;i<parts.length;i++){
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
      if(v.y<y||v.y>y+height||Math.abs(v.x-x)>width/2)continue;
      const dz=1000*(facing?z-v.z:v.z-z);
      gap.all=Math.min(gap.all,dz);
      if(facing){
        const front=/^left(Shin|Thigh|Knee|Patella)/.test(parts[i])&&v.distanceToSquared(knee)<.10**2;
        const part=front?'knee':/^left(Foot|Toe)/.test(parts[i])?'shoe':'other';
        gap[part]=Math.min(gap[part],dz);
        continue;
      }
      if(/ShoulderBlend|torso/.test(parts[i]))gap.back=Math.min(gap.back,dz);
      if(/HipBlend|pelvis/.test(parts[i]))gap.hips=Math.min(gap.hips,dz);
    }
  }
  assert(Object.values(gap).every(Number.isFinite));
  return gap;
}
for(const file of process.argv.slice(2)){
  const src=fs.readFileSync(file);
  const data=JSON.parse(src);
  const walls=data.props.filter(p=>p.type==='wall');
  assert(data.mode==='v6' && data.dense && data.frames.length===data.N+1);
  assert(file.endsWith('-v6.json') && walls.length===1);
  assert.equal(walls[0].yaw,data.id==='h-knee-wall-dorsiflexion-native'?180:0);
  const cache=new Map();
  const frames=data.frames.map(f=>{
    const key=JSON.stringify([f.J,f.Q]);
    if(!cache.has(key)) cache.set(key,clearance(f,walls[0]));
    return cache.get(key);
  });
  const source=createHash('sha256').update(src).digest('hex');
  const out=file.replace(/-v6\.json$/,'-wall.json');
  fs.writeFileSync(out,JSON.stringify({source,frames}),{flag:'wx'});
  console.log(data.id, cache.size, frames[0],frames[60]);
}
