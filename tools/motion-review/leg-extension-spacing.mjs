// Reapply the measured moving roller and fixed handle coordinates to V6 vertices.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {Vector3} from 'three';
import {setup} from './surface.mjs';
import {seatProbe} from './chair-spacing.mjs';
const raw=fs.readFileSync(process.argv[2]),rec=JSON.parse(raw),m=rec.props[0];
if(m.type!=='legExtension'||rec.mode!=='v6')throw Error('Expected the V6 leg extension machine');
const rig=await setup(),seat=seatProbe(rig);
const [z0,z1]=m.seatZ;
const cushion={at:[0,0,(z0+z1)/2],width:.4,depth:z1-z0,height:m.seatY,back:0};
const B=m.back,a=B.tilt*Math.PI/180,p=new Vector3(),seen=new Set();
const distances={seat:[],back:[],handles:[],roller:[]};
for(const f of rec.frames){
  const key=JSON.stringify([f.J,f.Q,f.machine]);
  if(seen.has(key))continue;
  seen.add(key);
  distances.seat.push(...seat(f,cushion).slice(0,2));
  const [cx,cy,cz]=f.machine.roller,handles=[Infinity,Infinity],roller=[Infinity,Infinity];
  let back=Infinity;
  for(const {mesh,parts} of rig.geo)for(let i=0;i<parts.length;i++){
    const k=parts[i];
    if(!/spine|pelvis|torso|Hand|Shin|Foot|Toe/.test(k))continue;
    mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld);
    const side=+(p.x>0);
    if(/spine|pelvis|torso/.test(k) && Math.abs(p.x)<.19 && p.y>B.y-.19 && p.y<B.y+B.h-.22)
      back=Math.min(back,(p.y-B.y)*Math.sin(a)+(p.z-B.z)*Math.cos(a));
    if(k.endsWith('Hand')&&p.z>=m.handles.z[0]&&p.z<=m.handles.z[1])
      handles[side]=Math.min(handles[side],Math.hypot(Math.abs(p.x)-m.handles.x,p.y-m.handles.y)-.016);
    if(/Shin|Foot|Toe/.test(k)&&Math.abs(p.x-cx)<.2)
      roller[side]=Math.min(roller[side],Math.hypot(p.y-cy,p.z-cz)-m.rollerR);
  }
  distances.back.push(back*1000);
  for(const side of [0,1]){
    distances.handles.push(handles[side]*1000);
    distances.roller.push(roller[side]*1000);
  }
}
const bounds=Object.fromEntries(Object.entries(distances).map(([k,v])=>[k,[Math.min(...v),Math.max(...v)]]));
console.log(JSON.stringify({source:createHash('sha256').update(raw).digest('hex'),poses:seen.size,bounds}));
