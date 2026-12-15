// Check the seat footprint and the palm clearance over the thigh triangles.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {setup} from './surface.mjs';
import {Vector3} from 'three';
const {apply,geo}=await setup();
const raw=fs.readFileSync(process.argv[2]),s=JSON.parse(raw);
if(s.id!=='h-seated-band-hip-external-rotation'||!s.dense||s.mode!=='v6')throw Error('Wrong source');
const chair=s.props[0],p=new Vector3(),rows=[],seen=new Set();
for(const f of s.frames){
  const key=JSON.stringify([f.J,f.Q]);
  if(seen.has(key))continue;
  seen.add(key);
  apply(f);
  for (const side of ['left', 'right']) {
    let seat = Infinity, gap = Infinity;
    const hands = [], triangles = [];
    for (const { mesh, parts } of geo) {
      const coords = [];
      for (let j=0; j<parts.length; j++) {
        if (!parts[j].startsWith(side)) continue;
        mesh.getVertexPosition(j, p).applyMatrix4(mesh.matrixWorld);
        if (Math.abs(p.x-chair.at[0])<chair.width/2 && Math.abs(p.z-chair.at[2])<chair.depth/2)
          seat = Math.min(seat, p.y-chair.height);
        if (p.y<.7 && /Hand|WristBend/.test(parts[j])) hands.push(p.clone());
        if (p.y>.47 && /Thigh|HipBlend|Shin/.test(parts[j])) coords[j] = p.clone();
      }
      const idx = mesh.geometry.index.array;
      for (let j=0; j<idx.length; j+=3) {
        const a=coords[idx[j]], b=coords[idx[j+1]], c=coords[idx[j+2]];
        if (!a || !b || !c) continue;
        const u=b.clone().sub(a), v=c.clone().sub(a);
        const det=u.x*v.z-u.z*v.x;
        if (Math.abs(det)<1e-12) continue;
        triangles.push({a,u,v,det});
      }
    }
    // Skip palm vertices outside each triangle's projected bounds.
    hands.sort((a,b)=>a.x-b.x);
    for(const {a,u,v,det} of triangles) {
        const lo=a.x+Math.min(0,u.x,v.x)-1e-9,hi=a.x+Math.max(0,u.x,v.x)+1e-9;
        const back=a.z+Math.min(0,u.z,v.z)-1e-9,front=a.z+Math.max(0,u.z,v.z)+1e-9;
        if(!hands.length||hi<hands[0].x||lo>hands.at(-1).x)continue;
        let left=0,right=hands.length;
        while(left<right){
          const mid=(left+right)>>1;
          if(hands[mid].x<lo)left=mid+1;
          else right=mid;
        }
        for (let j=left;j<hands.length&&hands[j].x<=hi;j++) {
          const hand=hands[j];
          if(hand.z<back||hand.z>front)continue;
          const dx=hand.x-a.x, dz=hand.z-a.z;
          const l=(dx*v.z-dz*v.x)/det, r=(dz*u.x-dx*u.z)/det;
          if (l>=0 && r>=0 && l+r<=1) gap=Math.min(gap,hand.y-(a.y+l*u.y+r*v.y));
        }
    }
    rows.push({i:f.f,side,seat:seat*1000,gap:gap*1000});
  }
}
const bounds=k=>[Math.min(...rows.map(r=>r[k])),Math.max(...rows.map(r=>r[k]))];
console.log(JSON.stringify({source:createHash('sha256').update(raw).digest('hex'),frames:s.frames.length,poses:seen.size,seat:bounds('seat'),hand:bounds('gap')}));
