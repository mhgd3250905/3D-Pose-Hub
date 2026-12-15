// Compare the two facing surfaces along the lateral axis in millimeters.
// Limit the patches to the elbow and opposite knee (112 mm around each joint).
import fs from 'node:fs';
import {Vector3} from 'three';
import {setup} from './surface.mjs';
import {cast} from './mesh-gap.mjs';

const {apply,geo}=await setup();
const cache=new Map();
function gap(f){
  const sign=f.f<165?1:-1;
  const arm=sign>0?'right':'left', leg=sign>0?'left':'right';
  const elbow=new Vector3(...f.J[arm+'Forearm']),knee=new Vector3(...f.J[leg+'Shin']);
  if(elbow.distanceTo(knee)>.224)return null;
  const key=JSON.stringify([sign,f.J,f.Q]);
  if(cache.has(key))return cache.get(key);
  apply(f);
  const vertices=[[],[]],faces=[[],[]],v=new Vector3();
  for(const {mesh,parts} of geo){
    const p=[],group=[];
    for(let i=0;i<parts.length;i++){
      const n=parts[i];
      const g=n===arm+'Forearm'||n===arm+'UpperArm'?0:
        n===leg+'Thigh'||n===leg+'Shin'||n===leg+'Knee'||n===leg+'Patella'?1:-1;
      if(g<0)continue;
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
      if(v.distanceTo(g===0?elbow:knee)>.112)continue;
      p[i]=new Vector3(sign*v.z,v.x,v.y).multiplyScalar(1000);
      group[i]=g;
      vertices[g].push(p[i]);
    }
    const idx=mesh.geometry.index.array;
    for(let j=0;j<idx.length;j+=3){
      const a=idx[j],b=idx[j+1],c=idx[j+2];
      if(p[a]&&group[a]===group[b]&&group[a]===group[c])faces[group[a]].push([p[a],p[b],p[c]]);
    }
  }
  const d=Math.min(cast(vertices[0],faces[1],1).gap,cast(vertices[1],faces[0],-1).gap);
  const value=Number.isFinite(d)?+d.toFixed(3):null;
  cache.set(key,value);
  return value;
}
console.log(JSON.stringify(JSON.parse(fs.readFileSync(0,'utf8')).map(gap)));
