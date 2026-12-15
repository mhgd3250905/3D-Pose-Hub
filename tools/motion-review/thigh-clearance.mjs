// Geometry-only regression for the thigh / trunk clearance of deep bends.
// Only test triangles wholly assigned to one region. Exclude the continuous
// strip of skin around the hip, where adjacent faces normally share edges.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Ray,Vector3} from 'three';
import {setup} from './surface.mjs';

const [file,output,region='trunk']=process.argv.slice(2);
assert(['trunk','arms'].includes(region));
const other=region==='arms'?/UpperArm|Forearm|Wrist|Hand/:/spine|torso/;
const bytes=fs.readFileSync(file);
const {frames,N,dense,mode,id}=JSON.parse(bytes);
assert(dense && mode==='v6' && frames.length===N+1);
const {apply,geo}=await setup();
const groups=[[],[]],vertices=[];
for(const {mesh,parts} of geo){
  const index=mesh.geometry.index.array;
  const region=parts.map(k=>/Thigh/.test(k)?0:other.test(k)?1:-1);
  const positions=[];
  function at(i){
    if(!positions[i]){
      positions[i]=new Vector3();
      vertices.push([mesh,i,positions[i]]);
    }
    return positions[i];
  }
  for(let i=0;i<index.length;i+=3){
    const a=index[i],b=index[i+1],c=index[i+2],g=region[a];
    if(g>=0 && g===region[b] && g===region[c])groups[g].push([at(a),at(b),at(c)]);
  }
}
assert(groups.every(g=>g.length>0));
const ray=new Ray(),d=new Vector3(),point=new Vector3();
function crosses(edges,face){
  for(let i=0;i<3;i++){
    const a=edges[i],b=edges[(i+1)%3];
    ray.set(a,d.subVectors(b,a).normalize());
    if(ray.intersectTriangle(face[0],face[1],face[2],false,point) &&
        point.distanceToSquared(a)>1e-14 && point.distanceToSquared(b)>1e-14 &&
        point.distanceToSquared(a)<a.distanceToSquared(b))return true;
  }
  return false;
}
// Index only nearby triangles for the narrow phase. Coincident edges
// and exact vertex contacts do not constitute penetration.
const cell=x=>Math.floor(x/.025);
function visit([a,b,c],fn){
  const X=cell(Math.max(a.x,b.x,c.x)),Y=cell(Math.max(a.y,b.y,c.y)),Z=cell(Math.max(a.z,b.z,c.z));
  for(let i=cell(Math.min(a.x,b.x,c.x));i<=X;i++)
    for(let j=cell(Math.min(a.y,b.y,c.y));j<=Y;j++)
      for(let k=cell(Math.min(a.z,b.z,c.z));k<=Z;k++)
        if(fn((i*256+j)*256+k))return true;
  return false;
}
function intersect(f){
  apply(f);
  for(const [mesh,i,v] of vertices)mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
  const bins=new Map();
  for(const leg of groups[0])visit(leg,k=>{
    if(!bins.has(k))bins.set(k,[]);
    bins.get(k).push(leg);
  });
  return groups[1].some(trunk=>visit(trunk,k=>
    bins.get(k)?.some(leg=>crosses(leg,trunk)||crosses(trunk,leg))));
}
const memo=new Map();
const overlap=frames.map((f,i)=>{
  assert.equal(f.f,i);
  const key=JSON.stringify([f.J,f.Q]);
  if(!memo.has(key))memo.set(key,intersect(f));
  return memo.get(key);
});
const source=createHash('sha256').update(bytes).digest('hex');
fs.writeFileSync(output,JSON.stringify({source,overlap,region}),{flag:'wx'});
console.log(id,frames.length,'frames',memo.size,'poses',Array.from(memo.values()).filter(Boolean).length,'overlapping poses');
