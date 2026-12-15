// Mesh separation in mm along the approach to the front of the deltoid.
// Cast both meshes against the other's triangles to resolve uneven tessellation.
import fs from 'node:fs';
import {Vector3} from 'three';
import {setup} from './surface.mjs';
import {cast} from './mesh-gap.mjs';

function surfaceGap(f,side,geo,forearm) {
  const other=side==='left'?'right':'left';
  const origin=new Vector3(...f.J[other+'UpperArm']);
  const points=[[],[]],faces=[[],[]],v=new Vector3();
  // Check the forearm vertically below the chest and the palm at 45° to the shoulder.
  for(const {mesh,parts} of geo) {
    const projected=[],group=[];
    for(let i=0;i<parts.length;i++) {
      const name=parts[i];
      const chest=name==='torso'||name==='neck'||name==='spineUpper';
      const shoulder=name.startsWith(other+'Shoulder')||name===other+'UpperArm';
      const g=name===side+(forearm?'Forearm':'Hand')?0:chest||(!forearm&&shoulder)?1:-1;
      if(g<0)continue;
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).sub(origin);
      if(!forearm&&(Math.abs(v.z)>.26||v.y<-.32||Math.abs(v.x)>.27))continue;
      const p=(forearm?new Vector3(-v.y,v.x,v.z):
        new Vector3((v.x-v.y)*Math.SQRT1_2,(v.y+v.x)*Math.SQRT1_2,v.z)).multiplyScalar(1000);
      projected[i]=p;group[i]=g;points[g].push(p);
    }
    const idx=mesh.geometry.index.array;
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i],b=idx[i+1],c=idx[i+2];
      if(projected[a]&&group[a]===group[b]&&group[a]===group[c])faces[group[a]].push([projected[a],projected[b],projected[c]]);
    }
  }
  const a=cast(points[0],faces[1],1),b=cast(points[1],faces[0],-1);
  const hit=a.gap<b.gap?a:b;
  return [hit.gap,hit.lateral];
}
const {apply,geo}=await setup();
const cache=new Map();
const measurements=JSON.parse(fs.readFileSync(0,'utf8')).map(f=>{
  const side=f.side??(f.f<120?'left':'right');
  const key=JSON.stringify([side,f.J,f.Q]);
  if(!cache.has(key)){
    apply(f);
    cache.set(key,[...surfaceGap(f,side,geo,false),surfaceGap(f,side,geo,true)[0]]);
  }
  return cache.get(key);
});
console.log(JSON.stringify(measurements));
