import fs from 'node:fs';
import {Vector3} from 'three';
import {setup} from './surface.mjs';
const {geo,apply}=await setup();

// Signed lateral gap in mm. Cast from both surfaces so the result does not
// depend on which part has the denser triangulation.
function gap(points,triangles,sign) {
  const grid=new Map();
  for(const tri of triangles) {
    const y=tri.map(v=>Math.floor(v.y/8)),z=tri.map(v=>Math.floor(v.z/8));
    for(let i=Math.min(...y);i<=Math.max(...y);i++)for(let j=Math.min(...z);j<=Math.max(...z);j++) {
      const key=i*1024+j;
      if(!grid.has(key))grid.set(key,[]);
      grid.get(key).push(tri);
    }
  }
  let min=Infinity,near=0;
  for(const p of points) {
    let nearest=Infinity;
    for(const [a,b,c] of grid.get(Math.floor(p.y/8)*1024+Math.floor(p.z/8))??[]) {
      const by=b.y-a.y,bz=b.z-a.z,cy=c.y-a.y,cz=c.z-a.z,d=by*cz-bz*cy;
      if(Math.abs(d)<1e-10)continue;
      const u=((p.y-a.y)*cz-(p.z-a.z)*cy)/d,v=(by*(p.z-a.z)-bz*(p.y-a.y))/d;
      if(u<0||v<0||u+v>1)continue;
      nearest=Math.min(nearest,sign*(p.x-a.x-u*(b.x-a.x)-v*(c.x-a.x)));
    }
    if(nearest<3)near++;
    min=Math.min(min,nearest);
  }
  return {min,near};
}
function scan(f){
  apply(f);
  const partsOf=k=>k==='rightHand'?'hand':/^right(WristBend|Forearm)/.test(k)?'arm':/^right(Foot|Shin|Toe)/.test(k)?'leg':null;
  const points={hand:[],arm:[],leg:[]},tri={hand:[],arm:[],leg:[]};
  for(const {parts,mesh} of geo) {
    const p=[],group=[];
    for(let i=0;i<parts.length;i++) {
      const k=partsOf(parts[i]);
      if(!k)continue;
      const v=mesh.getVertexPosition(i,new Vector3()).applyMatrix4(mesh.matrixWorld);
      if(Math.abs(v.y-f.J.rightFoot[1])>.16||Math.abs(v.z-f.J.rightFoot[2])>.18)continue;
      p[i]=v.multiplyScalar(1000);group[i]=k;points[k].push(p[i]);
    }
    const idx=mesh.geometry.index.array;
    for(let j=0;j<idx.length;j+=3) {
      const i=idx[j],u=idx[j+1],v=idx[j+2];
      if(!p[i]||!p[u]||!p[v])continue;
      for(const k of new Set([group[i],group[u],group[v]]))tri[k].push([p[i],p[u],p[v]]);
    }
  }
  const pair=k=>[gap(points[k],tri.leg,1),gap(points.leg,tri[k],-1)];
  const hand=pair('hand'),arm=pair('arm');
  return {palm:Math.min(...hand.map(v=>v.min)),near:hand[0].near,wrist:Math.min(...arm.map(v=>v.min))};
}
console.log(JSON.stringify(JSON.parse(fs.readFileSync(0,'utf8')).map(scan)));
