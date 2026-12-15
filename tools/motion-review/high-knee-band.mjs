import fs from 'node:fs';
import {setup} from './surface.mjs';
import {Vector3 as V, Quaternion, Triangle, Ray} from 'three';
const {geo,apply}=await setup();
const [old,frames,points,loop]=JSON.parse(fs.readFileSync(0,'utf8'));
const p=new V(),hit=new V(),tri=new Triangle();
const shapes=geo.map(({mesh,parts})=>{
  const ix=mesh.geometry.index.array, vertices=new Map(),faces=[];
  const pos=i=>{
    if(!vertices.has(i))vertices.set(i,new V());
    return vertices.get(i);
  };
  const limb=k=>/Shin|Foot|Toe|Thigh|Patella|Knee/.test(parts[k]);
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i],b=ix[i+1],c=ix[i+2];
    if(limb(a)||limb(b)||limb(c))faces.push([pos(a),pos(b),pos(c)]);
  }
  return {mesh,parts,vertices,faces};
});
function pose(f,x,z){
  apply(f);
  let shoe=1;
  for(const {mesh,parts,vertices} of shapes)for(const [i,v] of vertices){
    mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
    if(/^right(Foot|Toe)/.test(parts[i]))
      {
        const a=Math.max(x-v.x,v.x-x-.9),b=Math.max(z-v.z,v.z-z-.12);
        shoe=Math.min(shoe,Math.max(a,b)<0?Math.max(a,b):Math.hypot(Math.max(a,0),Math.max(b,0)));
      }
  }
  return shoe*1000;
}
// Capsule-to-mesh lower bound for each straight tube, radius in mm.
// A closest pair includes an endpoint, a triangle edge or an axis hit.
function clearance(start,end,radius=6.5) {
  const ray=new Ray(start,end.clone().sub(start).normalize()),length=start.distanceTo(end);
  const lo=start.clone().min(end).addScalar(-.02),hi=start.clone().max(end).addScalar(.02);
  let best=1;
  function edge(a,b){
    const d=ray.distanceSqToSegment(a,b,hit);
    if(d<best && start.distanceTo(hit)<=length)best=Math.max(0,d);
  }
  for(const {faces} of shapes)for(const [a,b,c] of faces){
    if(Math.max(a.x,b.x,c.x)<lo.x||Math.min(a.x,b.x,c.x)>hi.x||
       Math.max(a.y,b.y,c.y)<lo.y||Math.min(a.y,b.y,c.y)>hi.y||
       Math.max(a.z,b.z,c.z)<lo.z||Math.min(a.z,b.z,c.z)>hi.z)continue;
    if(ray.intersectTriangle(a,b,c,false,hit)&&hit.distanceTo(start)<=length)return -radius;
    tri.set(a,b,c);
    best=Math.min(best,tri.closestPointToPoint(start,p).distanceToSquared(start),
                  tri.closestPointToPoint(end,p).distanceToSquared(end));
    edge(a,b);edge(b,c);edge(c,a);
  }
  return Math.sqrt(best)*1000-radius;
}
function test(f){
  const shoe=pose(f,0,.4728);
  const path=points.map(({bone,offset})=>new V(...offset)
    .applyQuaternion(new Quaternion(...f.Q[bone]).normalize())
    .add(new V(...f.H[bone.replace('Foot','Ankle')])));
  const gaps=path.slice(1).map((b,i)=>clearance(path[i],b));
  return [shoe,Math.min(...gaps),Math.max(...gaps),gaps[8],
          path[8].distanceTo(path[9])*1000,Math.min(...path.map(p=>p.y))*1000-6.5];
}
function testLoop(f) {
  pose(f,0,0);
  const at=({bone,offset})=>new V(...offset).applyQuaternion(new Quaternion(...f.Q[bone]).normalize())
    .add(new V(...f.H[bone.replace('Foot','Ankle')]));
  return loop.map(({from,to,r})=>{
    const a=at(from),b=at(to);
    return [clearance(a,b,r*1000),1000*(Math.min(a.y,b.y)-r),1000*a.distanceTo(b)];
  });
}
console.log(JSON.stringify(loop?frames.map(testLoop):[pose(old,-.13,.515),frames.map(test)]));
