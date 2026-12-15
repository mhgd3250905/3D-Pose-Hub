// V6 seated motion. Inspect only the part of the thighs over the cushion.
// Cast vertical rays from the hand vertices to the upper surface of the legs.
import {setup} from './surface.mjs';
import {Vector3} from 'three';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const [, ,file,output]=process.argv;
const data=fs.readFileSync(file), rec=JSON.parse(data);
const seat=rec.props.find(p=>p.type==='chair');
assert(seat && !seat.yaw && rec.dense && rec.mode==='v6' && rec.N+1===rec.frames.length);
const {apply,geo}=await setup();
const sides=['left','right'];
const key=(x,z)=>Math.floor(100*x)*1024+Math.floor(100*z);
function scan(f){
  apply(f);
  const gap=[Infinity,Infinity], hands=[],bins=new Map();
  for(const {mesh,parts} of geo){
    const cache=[];
    const get=i=>cache[i]??=mesh.getVertexPosition(i,new Vector3()).applyMatrix4(mesh.matrixWorld);
    const leg=parts.map(k=>/Thigh|HipBlend|pelvis|Knee|Patella/.test(k));
    for(const [i,k] of parts.entries()){
      if(k.endsWith('Hand'))hands.push([get(i),k.startsWith('left')?0:1]);
      if(!leg[i])continue;
      const p=get(i);
      if(Math.abs(p.x-seat.at[0])<=seat.width/2 && Math.abs(p.z-seat.at[2])<=seat.depth/2){
        const side=p.x>seat.at[0]?0:1;
        gap[side]=Math.min(gap[side],1000*(p.y-seat.height-seat.at[1]));
      }
    }
    const ix=mesh.geometry.index.array;
    for(let i=0;i<ix.length;i+=3){
      if(!(leg[ix[i]]||leg[ix[i+1]]||leg[ix[i+2]]))continue;
      const a=get(ix[i]), b=get(ix[i+1]), c=get(ix[i+2]);
      const x0=Math.min(a.x,b.x,c.x), x1=Math.max(a.x,b.x,c.x);
      const z0=Math.min(a.z,b.z,c.z), z1=Math.max(a.z,b.z,c.z);
      if(z1<.03 || Math.max(a.y,b.y,c.y)<seat.height)continue;
      const tri=[a,b,c];
      for(let x=Math.floor(100*x0);x<=Math.floor(100*x1);x++)
        for(let z=Math.floor(100*z0);z<=Math.floor(100*z1);z++){
          const k=x*1024+z;
          if(!bins.has(k))bins.set(k,[]);
          bins.get(k).push(tri);
        }
    }
  }
  const hand=[Infinity,Infinity], hits=[0,0];
  for(const [p,s] of hands){
    let top=-Infinity;
    for(const [a,b,c] of bins.get(key(p.x,p.z))??[]){
      const bx=b.x-a.x,bz=b.z-a.z,cx=c.x-a.x,cz=c.z-a.z,det=bx*cz-cx*bz;
      if(Math.abs(det)<1e-12)continue;
      const u=((p.x-a.x)*cz-(p.z-a.z)*cx)/det,v=(bx*(p.z-a.z)-bz*(p.x-a.x))/det;
      if(u<0||v<0||u+v>1)continue;
      top=Math.max(top,a.y+u*(b.y-a.y)+v*(c.y-a.y));
    }
    if(!Number.isFinite(top))continue;
    hits[s]++;
    hand[s]=Math.min(hand[s],1000*(p.y-top));
  }
  // The box squat starts standing in front of the chair. A missing
  // projection over the seat is different from an actual seat contact.
  if(!['h-pistol-box-squat','h-single-leg-chair-sit-to-stand'].includes(rec.id))assert(gap.every(Number.isFinite));
  const measured=v=>Number.isFinite(v)?v:null;
  return {gap:gap.map(measured),hand:hand.map(measured),hits};
}
const cache=new Map();
const frames=rec.frames.map((f,i)=>{
  assert.equal(f.f,i);
  const stamp=JSON.stringify([f.J,f.Q]);
  if(!cache.has(stamp))cache.set(stamp,scan(f));
  return {index:f.f,...cache.get(stamp)};
});
const source=createHash('sha256').update(data).digest('hex');
fs.writeFileSync(output,JSON.stringify({source,frames},(k,v)=>typeof v==='number'?+v.toFixed(4):v),{flag:'wx'});
console.log(rec.id,frames.length,'frames including endpoint',cache.size,'unique');
for(const k of ['gap','hand','hits'])console.log(k,...sides.map((s,i)=>{
  const v=frames.map(f=>f[k][i]).filter(x=>x!==null);
  return [v.length,Math.min(...v),Math.max(...v)];
}));
