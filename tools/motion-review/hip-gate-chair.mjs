// Clip the supporting hand triangles to the top of the backrest. The fingers
// hang below the panel on either side, so the hand AABB is insufficient.
import fs from 'node:fs';
import {Vector3} from 'three';
import {setup} from './surface.mjs';
const {geo,apply}=await setup();
const rec=JSON.parse(fs.readFileSync(process.argv[2]));
const [seat]=rec.props;
const hand=rec.id==='h-hip-gate'?'left':rec.id==='h-chair-side-sit-hip-flexor-stretch'?'right':null;
if(!hand||seat.yaw!==90||rec.mode!=='v6')throw Error('Chair setup');
const x=seat.at[0]-seat.depth/2+.027,top=seat.height+seat.back*.93;
function clip(points,axis,dir,bound){
  const out=[];
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length];
    const u=dir*(a[axis]-bound),v=dir*(b[axis]-bound);
    if(u>=0)out.push(a);
    if((v<0)!==(u<0))out.push(a.clone().lerp(b,u/(u-v)));
  }
  return out;
}
const seen=new Set(),gaps=[];
for(const f of rec.frames){
  const key=JSON.stringify([f.J[hand+'Hand'],f.Q[hand+'Hand'],f.Q[hand+'Forearm']]);
  if(seen.has(key))continue;
  seen.add(key);apply(f);
  let lower=Infinity;
  for(const {mesh,parts} of geo){
    const points=[];
    for(const [i,name] of parts.entries())if(name===hand+'Hand')
      points[i]=mesh.getVertexPosition(i,new Vector3()).applyMatrix4(mesh.matrixWorld);
    const idx=mesh.geometry.index.array;
    for(let i=0;i<idx.length;i+=3){
      const a=points[idx[i]],b=points[idx[i+1]],c=points[idx[i+2]];
      if(!a||!b||!c)continue;
      if(Math.max(Math.abs(a.z-seat.at[2]),Math.abs(b.z-seat.at[2]),Math.abs(c.z-seat.at[2]))>=seat.width/2-.044)throw Error('Check chair posts');
      for(const p of clip(clip([a,b,c],'x',1,x-.011),'x',-1,x+.011))lower=Math.min(lower,p.y);
    }
  }
  gaps.push((lower-top)*1000);
}
console.log(JSON.stringify([Math.min(...gaps),Math.max(...gaps)]));
