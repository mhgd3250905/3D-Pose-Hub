// CPU replay of the V5 leg mesh. The dumbbell dimensions match page/props.js.
// Inscribed cylinders confirm intersections. Enclosing spheres bound clearance
// against entire triangles, including triangles whose vertices lie outside.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {Vector3,Quaternion,Triangle} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {applyCrotchFixV5} from '../v5/runtime/crotchfix-v5-r1.js';
import {resolveCrotchFix,loadCrotchFix} from '../v5/crotchfix-default.mjs';

const [file,out]=process.argv.slice(2);
const raw=fs.readFileSync(file),data=JSON.parse(raw);
assert(data.mode==='v5' && data.dense && data.frames.length===data.N+1);
assert.equal(data.id,'h-db-squat-curl');
globalThis.self??=globalThis;
const glb=fs.readFileSync('tools/v5/runtime/model/coach-v3r3-wristfix.glb');
const {scene:root}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'');
const recipe=JSON.parse(fs.readFileSync(data.recipe));
const source=(await import(new URL('../../'+data.spec,import.meta.url))).default;
const cf=loadCrotchFix(resolveCrotchFix({id:data.id,recipe,source}).version);
if(cf)applyCrotchFixV5({root,patch:cf.patch});
const meshes=[],bones={},parents={};
root.updateMatrixWorld(true);
root.traverse(o=>{
  if(o.isBone)bones[o.name]=o;
  if(!o.isSkinnedMesh)return;
  const {skinIndex:si,skinWeight:sw}=o.geometry.attributes, idx=o.geometry.index.array;
  const mask=[],tri=[],points=new Map();
  for(let i=0;i<si.count;i++){
    let k=0;
    for(let j=1;j<4;j++)if(sw.getComponent(i,j)>sw.getComponent(i,k))k=j;
    mask[i]=/Thigh|Shin|pelvis|Patella/.test(o.skeleton.bones[si.getComponent(i,k)].name);
  }
  function point(i){
    if(!points.has(i))points.set(i,new Vector3());
    return points.get(i);
  }
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2];
    if(mask[a]||mask[b]||mask[c])tri.push(new Triangle(point(a),point(b),point(c)));
  }
  if(tri.length)meshes.push({o,tri,points});
});
assert(meshes.length>0);
for(const s of ['left','right'])for(const [k,p] of [['Thigh','pelvis'],['Shin',s+'Thigh'],['Patella',s+'Shin'],['Foot',s+'Shin']]){
  const bone=s+k;
  if(!bones[bone])continue;
  bones[p].attach(bones[bone]);
  parents[bone]=p;
}
const tmp=new Vector3(),q=new Quaternion(),cache=new Map();
const round=x=>+(x*1000).toFixed(3);
function scan(f){
  for(const n of ['pelvis',...Object.keys(parents)]){
    const b=bones[n],p=parents[n];
    if(!f.Q[n]){b.quaternion.identity();continue;}
    b.position.fromArray(f.J[n]);b.quaternion.fromArray(f.Q[n]).normalize();
    if(p){
      q.fromArray(f.Q[p]).normalize().invert();
      b.quaternion.premultiply(q);
      b.position.sub(tmp.fromArray(f.J[p])).applyQuaternion(q);
    }
  }
  root.updateMatrixWorld(true);
  for(const {o,points} of meshes)for(const [i,v] of points)o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld);
  let bound=Infinity,inside=0;
  for(const prop of data.props.filter(p=>p.type==='dumbbell')){
    const {offset,attach,length,rot,plate}=prop;
    const hand=new Quaternion(...f.Q[attach]).normalize();
    const c=new Vector3(...offset).applyQuaternion(hand).add(tmp.fromArray(f.J[attach]));
    const axis=new Vector3(1,0,0);
    for(const [a,deg] of rot)axis.applyAxisAngle(new Vector3(...a).normalize(),deg*Math.PI/180);
    axis.applyQuaternion(hand);
    const spheres=[];
    for(const g of [-1,1])spheres.push([c.clone().addScaledVector(axis,g*.37*length),Math.hypot(plate,.10*length)]);
    for(const k of [-2,-1,0,1,2])spheres.push([c.clone().addScaledVector(axis,k*.11*length),Math.hypot(.016,.055*length)]);
    for(const {points,tri} of meshes){
      for(const v of points.values()){
        tmp.subVectors(v,c);
        const h=Math.abs(tmp.dot(axis)),r2=tmp.lengthSq()-h*h;
        if(h>.27*length&&h<.47*length&&r2<.75*plate*plate)inside++;
      }
      for(const t of tri){
        // A separating coordinate excludes even very long triangles.
        if(Math.min(t.a.y,t.b.y,t.c.y)>c.y+.4 || Math.max(t.a.y,t.b.y,t.c.y)<c.y-.4)continue;
        for(const [u,r] of spheres)bound=Math.min(bound,t.closestPointToPoint(u,tmp).distanceTo(u)-r);
      }
    }
  }
  assert(Number.isFinite(bound));
  return {lowerBoundMm:round(bound),inside};
}
const frames=data.frames.map(f=>{
  const stamp=JSON.stringify([f.J,f.Q]);
  if(!cache.has(stamp))cache.set(stamp,scan(f));
  return cache.get(stamp);
});
console.log(data.spec,meshes.map(m=>m.tri.length),cache.size,'lower bound (mm)',Math.min(...frames.map(f=>f.lowerBoundMm)),'confirmed hit frames',frames.filter(f=>f.inside).length);
fs.writeFileSync(out,JSON.stringify({source:createHash('sha256').update(raw).digest('hex'),frames}),{flag:'wx'});
