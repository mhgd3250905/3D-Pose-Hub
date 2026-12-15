// Measure the left ankle and shoe against the right thigh in a moving frame.
// Invoke from the checkout with an array of measured V6 frames on stdin.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const {setup} = await import(pathToFileURL(path.resolve('tools/motion-review/surface.mjs')));
const {apply,geo,bones} = await setup();
const vector = a => bones.pelvis.position.clone().fromArray(a);

// Cast along the radial direction from the thigh axis toward the ankle.
// The two other coordinates are distance above the knee and distance across
// the local tangent plane. Negative separation indicates overlap in mm.
function radialGap(points,triangles,sign) {
  const buckets = new Map();
  for (const tri of triangles) {
    const [a,b,c] = tri;
    const by=b[1]-a[1], bz=b[2]-a[2], cy=c[1]-a[1], cz=c[2]-a[2];
    const det=by*cz-bz*cy;
    if (Math.abs(det)<1e-10) continue;
    const t={x:a[0],y:a[1],z:a[2],dx:b[0]-a[0],ex:c[0]-a[0],by:by/det,bz:bz/det,cy:cy/det,cz:cz/det};
    const lowY=Math.floor(Math.min(a[1],b[1],c[1])/8), highY=Math.floor(Math.max(a[1],b[1],c[1])/8);
    const lowZ=Math.floor(Math.min(a[2],b[2],c[2])/8), highZ=Math.floor(Math.max(a[2],b[2],c[2])/8);
    for (let i=lowY;i<=highY;i++) for (let j=lowZ;j<=highZ;j++) {
      const key=i*1024+j;
      if (!buckets.has(key)) buckets.set(key,[]);
      buckets.get(key).push(t);
    }
  }
  let min=Infinity, aboveKnee=null, near=0;
  for (const [x,y,z] of points) {
    let nearest=Infinity;
    for (const t of buckets.get(Math.floor(y/8)*1024+Math.floor(z/8))??[]) {
      const u=(y-t.y)*t.cz-(z-t.z)*t.cy, v=(z-t.z)*t.by-(y-t.y)*t.bz;
      if (u<0 || v<0 || u+v>1) continue;
      nearest=Math.min(nearest,sign*(x-t.x-u*t.dx-v*t.ex));
    }
    if (nearest<3) near++;
    if (nearest<min) {min=nearest;aboveKnee=y;}
  }
  return {gap:min,aboveKnee,near};
}

function scan(f) {
  apply(f);
  const knee=vector(f.J.rightShin), axis=vector(f.J.rightThigh).sub(knee).normalize();
  const radial=vector(f.J.leftFoot).sub(knee).projectOnPlane(axis).normalize();
  const transverse=radial.clone().cross(axis).normalize(), v=knee.clone();
  const points={shoe:[],shin:[],thigh:[]}, triangles={shoe:[],shin:[],thigh:[]};
  for (const {parts,mesh} of geo) {
    const pos=[], tags=[], idx=mesh.geometry.index.array;
    for (let i=0;i<parts.length;i++) {
      const n=parts[i], part=/^right(Shin|Patella|Knee|Thigh)/.test(n)?'thigh':
        /^left(Foot|Toe)/.test(n)?'shoe':/^leftShin/.test(n)?'shin':null;
      if (!part) continue;
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).sub(knee);
      const x=v.dot(radial)*1000, y=v.dot(axis)*1000, z=v.dot(transverse)*1000;
      if (y< -75 || y>245 || Math.abs(z)>160 || Math.abs(x)>250) continue;
      pos[i]=[x,y,z]; tags[i]=part; points[part].push(pos[i]);
    }
    for (let i=0;i<idx.length;i+=3) {
      const a=idx[i], b=idx[i+1], c=idx[i+2];
      if (!pos[a] || !pos[b] || !pos[c]) continue;
      const tri=[pos[a],pos[b],pos[c]];
      for (const name of new Set([tags[a],tags[b],tags[c]])) triangles[name].push(tri);
    }
  }
  function pair(name) {
    const a=radialGap(points[name],triangles.thigh,1);
    const b=radialGap(points.thigh,triangles[name],-1);
    return a.gap<b.gap?a:b;
  }
  return {shoe:pair('shoe'),shin:pair('shin')};
}

const entries=new Map();
const samples=JSON.parse(fs.readFileSync(0,'utf8')).map(f=>{
  const mark=JSON.stringify([f.J,f.Q]);
  if (!entries.has(mark)) entries.set(mark,scan(f));
  return entries.get(mark);
});
console.log(JSON.stringify(samples));
