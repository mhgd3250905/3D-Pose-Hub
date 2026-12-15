import {setup} from './surface.mjs';
import {Vector3} from 'three';
import fs from 'node:fs';
import assert from 'node:assert/strict';
// Inspect the rear shoe inside the seat footprint. A global minimum can
// be in front of the seat. For the hands, intersect lateral rays with the
// posed torso and thighs, using a 1 cm grid to prune triangle candidates.
const {geo,apply}=await setup();
const data=JSON.parse(fs.readFileSync(process.argv[2]));
assert.equal(data.id,'h-couch-stretch');
assert.equal(data.mode,'v6');
assert.equal(data.frames.length,data.N+1);
assert.deepEqual(data.props[1],{type:'chair',at:[.05,0,-.465],yaw:0,height:.34,width:.42,depth:.38,back:0});
const out=[], cache=new Map();
for(let index=0;index<data.frames.length;index++){
 const frame=data.frames[index];
 const hash=JSON.stringify([frame.Q,frame.J]);
 if(cache.has(hash)){
   out.push({...cache.get(hash),index});
   continue;
 }
 apply(frame);
 const pts=[],body=[],bins=new Map();let shoe=10,closest=null,backShoe=10,anterior=10;
 for(const {parts,mesh} of geo){
   const cache=[],v=i=>cache[i]??=mesh.getVertexPosition(i,new Vector3()).applyMatrix4(mesh.matrixWorld);
   const idx=mesh.geometry.index.array;
   for(let i=0;i<parts.length;i++){
    if(/Hand/.test(parts[i]))pts.push(v(i));
    if(!/^left(Foot|Toe|Shin)/.test(parts[i]))continue;
    const p=v(i);
    if(p.z<-.655 || p.x<-.16 || p.x>.26)continue;
    if(p.z<=-.275 && p.y<shoe){shoe=p.y;closest=p.toArray();}
    if(p.z<=-.30 && p.y<backShoe)backShoe=p.y;
    if(p.y<.34 && p.z<anterior)anterior=p.z;
   }
   for(let i=0;i<idx.length;i+=3){
    if(!/^(torso|spine|pelvis|.*HipBlend|.*Thigh)/.test(parts[idx[i]]))continue;
    const a=v(idx[i]),b=v(idx[i+1]),c=v(idx[i+2]);
    if(Math.max(Math.abs(a.x),Math.abs(b.x),Math.abs(c.x))<.045)continue;
    body.push([a,b,c,Math.min(a.y,b.y,c.y),Math.max(a.y,b.y,c.y),Math.min(a.z,b.z,c.z),Math.max(a.z,b.z,c.z)]);
   }
 }
 for(const tri of body){
  for(let j=Math.floor(100*tri[3]);j<=Math.floor(100*tri[4]);j++){
    for(let k=Math.floor(100*tri[5]);k<=Math.floor(100*tri[6]);k++){
      const key=1000*j+k;
      if(!bins.has(key))bins.set(key,[]);
      bins.get(key).push(tri)
    }
  }
 }
 let g=[1,1],hits=[0,0];
 for(const p of pts){
   const k=p.x>0?0:1;
   for(const [a,b,c,y0,y1,z0,z1] of bins.get(1000*Math.floor(p.y*100)+Math.floor(p.z*100))??[]){
     if(p.y<y0||p.y>y1||p.z<z0||p.z>z1)continue;
     const by=b.y-a.y,bz=b.z-a.z,cy=c.y-a.y,cz=c.z-a.z,D=by*cz-cy*bz;
     if(Math.abs(D)<1e-12)continue;
     const u=((p.y-a.y)*cz-(p.z-a.z)*cy)/D,v=(by*(p.z-a.z)-bz*(p.y-a.y))/D;
     if(u<0||v<0||u+v>1)continue;
     const x=a.x+u*(b.x-a.x)+v*(c.x-a.x);
     if(x*p.x>0){g[k]=Math.min(g[k],Math.abs(p.x)-Math.abs(x));hits[k]++}
   }
 }
 const values={index,shoe,closest,backShoe,anterior,g,hits};out.push(values);cache.set(hash,values);
}
const sha=(await import('node:crypto')).createHash('sha256').update(fs.readFileSync(process.argv[2])).digest('hex');
fs.writeFileSync(process.argv[3],JSON.stringify({source:sha,frames:out}),{flag:'wx'});
console.log(out.length);
