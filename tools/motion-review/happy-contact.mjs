// V6 hand / distal shin contact for the happy baby pose. Run from the
// checkout with a JSON array of measured frames on stdin. Units are mm.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const {Vector3}=await import(pathToFileURL(path.resolve('node_modules/three/build/three.module.js')));
const {setup} = await import(pathToFileURL(path.resolve('tools/motion-review/surface.mjs')));
const {apply,geo} = await setup();

// Signed separation along a radial axis through the ankle, tested in both
// directions to account for the different hand and leg mesh resolutions.
function cast(points,faces,sign) {
  const buckets = new Map();
  for (const face of faces) {
    const y = face.map(v=>Math.floor(v.y/8)), z = face.map(v=>Math.floor(v.z/8));
    for (let i=Math.min(...y);i<=Math.max(...y);i++) {
      for (let j=Math.min(...z);j<=Math.max(...z);j++) {
        const key=i*1024+j;
        if (!buckets.has(key)) buckets.set(key,[]);
        buckets.get(key).push(face);
      }
    }
  }
  let gap=Infinity, above=null;
  for (const p of points) {
    const key=Math.floor(p.y/8)*1024+Math.floor(p.z/8);
    for (const [a,b,c] of buckets.get(key)??[]) {
      const by=b.y-a.y,bz=b.z-a.z,cy=c.y-a.y,cz=c.z-a.z,d=by*cz-bz*cy;
      if (Math.abs(d)<1e-10) continue;
      const u=((p.y-a.y)*cz-(p.z-a.z)*cy)/d,v=(by*(p.z-a.z)-bz*(p.y-a.y))/d;
      if (u<0 || v<0 || u+v>1) continue;
      const diff=sign*(p.x-a.x-u*(b.x-a.x)-v*(c.x-a.x));
      if (diff<gap) { gap=diff; above=-p.y; }
    }
  }
  return {gap,above};
}
function contact(f,side) {
  const sign=side==='left'?1:-1;
  const ankle=new Vector3(...f.J[side+'Foot']);
  // The reference reaches from the outside, the revision from between the knees.
  const inward=sign*(f.J[side+'Hand'][2]-ankle.z)<0;
  const angle=inward?143*Math.PI/180:0, c=Math.cos(angle), s=Math.sin(angle);
  const points=[[],[]], faces=[[],[]], p=new Vector3();
  for (const {mesh,parts} of geo) {
    const positions=[], group=[];
    for (let i=0;i<parts.length;i++) {
      if (!parts[i].startsWith(side)) continue;
      const name=parts[i].slice(side.length);
      const g=name==='Hand'?0:/^(Shin|Foot|Toe)$/.test(name)?1:-1;
      if (g<0) continue;
      mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld).sub(ankle);
      if (Math.abs(p.y)>.195 || Math.abs(p.x)>.21 || Math.abs(p.z)>.21) continue;
      const q=new Vector3(sign*p.z*c+p.x*s,p.y,p.x*c-sign*p.z*s).multiplyScalar(1000);
      positions[i]=q; group[i]=g; points[g].push(q);
    }
    const idx=mesh.geometry.index.array;
    for (let j=0;j<idx.length;j+=3) {
      const i=idx[j],u=idx[j+1],v=idx[j+2];
      if (positions[i] && positions[u] && positions[v])
        faces[group[i]].push([positions[i],positions[u],positions[v]]);
    }
  }
  const a=cast(points[0],faces[1],1), b=cast(points[1],faces[0],-1);
  const hit=a.gap<b.gap?a:b;
  if (!Number.isFinite(hit.gap)) throw Error('No projected overlap for '+side+' at frame '+f.f);
  return {gap:+hit.gap.toFixed(3),above:+hit.above.toFixed(3)};
}
const cache=new Map();
const result=JSON.parse(fs.readFileSync(0,'utf8')).map(f=>{
  const key=JSON.stringify([f.J,f.Q]);
  if (!cache.has(key)) {
    apply(f);
    cache.set(key,{left:contact(f,'left'),right:contact(f,'right')});
  }
  return cache.get(key);
});
console.log(JSON.stringify(result));
