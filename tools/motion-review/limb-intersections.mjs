// Check triangle intersections for the close passes in the thread and kick-through.
// Classify skin by the strongest bone, as in surface.mjs. For the two legs,
// omit the continuous cloth around the hip seams (130 mm from either hip).
import fs from 'node:fs';
import {Ray,Vector3} from 'three';
import {setup} from './surface.mjs';
const {geo,apply}=await setup();
const data=JSON.parse(fs.readFileSync(process.argv[2]));
const thread=data.id==='h-kneeling-thread-needle';
const pivot=data.id==='obliques-A';
const stacked=['h-standing-band-hip-adduction','h-side-lying-elbow-push-reach','h-side-plank-hip-dip'].includes(data.id);
if(!thread&&!pivot&&!stacked)throw Error('Unexpected limb measurement');
const ray=new Ray(),tmp=new Vector3(),v=new Vector3();
function group(name){
  if(thread){
    if(/head/i.test(name))return 2;
    if(!/UpperArm|Forearm|Hand|Wrist/.test(name))return -1;
  }else if(!/Thigh|Shin|Foot|Toe/.test(name))return -1;
  return name.startsWith('left')?0:1;
}
function edges(face,tri){
  for(let i=0;i<3;i++){
    const a=face[i],b=face[(i+1)%3];
    ray.origin.copy(a);
    ray.direction.subVectors(b,a).normalize();
    if(ray.intersectTriangle(tri[0],tri[1],tri[2],false,tmp)&&tmp.distanceToSquared(a)<a.distanceToSquared(b))return true;
  }
  return false;
}
function check(f){
  apply(f);
  const cells=new Map(), hits=[0,0,0], counts=[0,0,0];
  const plant=f.f<120?'right':'left';
  const z=plant==='right'?155:-155;
  let pivotGap=Infinity;
  for(const {parts,mesh} of geo){
    const points=[],labels=[];
    for(let i=0;i<parts.length;i++){
      const k=parts[i],g=group(k);
      if(g===-1)continue;
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
      if(k.endsWith('Thigh')&&v.distanceToSquared(tmp.fromArray(f.J[k]))<.13**2)continue;
      labels[i]=g;
      points[i]=v.clone().multiplyScalar(1000);
      if(pivot&&k===plant+'Toe'&&Math.hypot(points[i].x+850,points[i].z-z)<12)
        pivotGap=Math.min(pivotGap,points[i].y);
    }
    const idx=mesh.geometry.index.array;
    for(let j=0;j<idx.length;j+=3){
      const [a,b,c]=[points[idx[j]],points[idx[j+1]],points[idx[j+2]]];
      const g=labels[idx[j]];
      if(!a||!b||!c||labels[idx[j+1]]!==g||labels[idx[j+2]]!==g)continue;
      counts[g]++;
      const tri=[a,b,c];
      const x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x);
      const y0=Math.min(a.y,b.y,c.y),y1=Math.max(a.y,b.y,c.y);
      const z0=Math.min(a.z,b.z,c.z),z1=Math.max(a.z,b.z,c.z);
      const entry={g,tri,x0,x1,y0,y1,z0,z1};
      for(let x=Math.floor(x0/32);x<=Math.floor(x1/32);x++)
       for(let y=Math.floor(y0/32);y<=Math.floor(y1/32);y++)
        for(let z=Math.floor(z0/32);z<=Math.floor(z1/32);z++){
          const key=x*1e6+y*1e3+z;
          let cell=cells.get(key);
          if(!cell)cells.set(key,cell=[[],[],[]]);
          for(let other=0;other<(thread?3:2);other++){
            if(other===g)continue;
            for(const q of cell[other]){
              if(q.x1<x0||q.x0>x1||q.y1<y0||q.y0>y1||q.z1<z0||q.z0>z1)continue;
              if(edges(tri,q.tri)||edges(q.tri,tri))hits[other+g-1]++;
            }
          }
          cell[g].push(entry);
        }
    }
  }
  if(counts.slice(0,thread?3:2).some(v=>v<100))throw Error('Missing limb geometry');
  return {hits,pivotGap};
}
const cache=new Map(),collisions=[];
let maxGap=0;
for(const frame of data.frames){
  const key=JSON.stringify(stacked ? ['left','right'].flatMap(s=>
    ['Thigh','Shin','Foot','Toe'].map(k=>[frame.J[s+k],frame.Q[s+k]])) : [frame.J,frame.Q]);
  if(!cache.has(key))cache.set(key,check(frame));
  const {hits,pivotGap}=cache.get(key);
  if(hits.some(Boolean))collisions.push([frame.f,hits]);
  if(pivot)maxGap=Math.max(maxGap,pivotGap);
}
console.log(JSON.stringify({frames:data.frames.length,poses:cache.size,collisions,maxGap}));
if(collisions.length||maxGap>2)process.exitCode=1;
