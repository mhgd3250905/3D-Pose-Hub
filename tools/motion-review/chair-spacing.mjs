// Seat gaps in millimetres. Only count vertices over the actual seat,
// separating the two thighs for a forward seat and the seated side at 90°.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {Vector3} from 'three';
import {setup} from './surface.mjs';
import {v5} from './wrist-drill-contact.mjs';

export function seatProbe({geo,apply}){
  const point=new Vector3();
  const parts=geo.map(({mesh,parts})=>({mesh,indices:parts.flatMap((name,i)=>
    /Thigh|HipBlend|pelvis|spine|torso/.test(name)?[i]:[])}));
  return (f,seat)=>{
    apply(f);
    const [x,h,z]=seat.at;
    const top=h+seat.height,side=seat.yaw===90;
    if(seat.yaw&&!side)throw Error('Unsupported chair rotation');
    let lo=Infinity,hi=Infinity,back=Infinity;
    for(const {mesh,indices} of parts)for(const i of indices){
      mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
      const u=side?z-point.z:point.x-x,v=side?point.x-x:point.z-z;
      if(Math.abs(u)>seat.width/2)continue;
      if(Math.abs(v)<=seat.depth/2){
        if(u>0)hi=Math.min(hi,point.y-top);else lo=Math.min(lo,point.y-top);
      }
      const b=seat.back??.42;
      if(b>.01&&point.y>=top+.51*b&&point.y<=top+.93*b&&Math.abs(u)<seat.width/2-.01)
        back=Math.min(back,v+seat.depth/2-.038);
    }
    return [lo,hi,back].map(x=>Number.isFinite(x)?Math.round(x*1e6)/1000:null);
  };
}
if(import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  const rigs={};
  for(const file of process.argv.slice(2)){
    const raw=fs.readFileSync(file),rec=JSON.parse(raw),seat=rec.props.find(p=>p.type==='chair');
    const scan=rigs[rec.mode]??=seatProbe(rec.mode==='v5'?await v5(false):await setup());
    const cache=new Map();
    const rows=rec.frames.map(f=>{
      const key=JSON.stringify(['pelvis','torso','spineLower','spineUpper','leftThigh','rightThigh','leftShin','rightShin'].map(k=>[f.J[k],f.Q[k]]));
      if(!cache.has(key))cache.set(key,scan(f,seat));
      return cache.get(key);
    });
    console.log(JSON.stringify({source:createHash('sha256').update(raw).digest('hex'),rows}));
  }
}
