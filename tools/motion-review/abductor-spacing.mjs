// Replay the moving outer pad faces from drill-anim/page/props.js (padFollow: knee).
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {Vector3} from 'three';
import {v5} from './wrist-drill-contact.mjs';
import {seatProbe} from './chair-spacing.mjs';
const raw=fs.readFileSync(process.argv[2]), rec=JSON.parse(raw);
const rig=await v5(false),seat=seatProbe(rig);
const V=a=>new Vector3(...a), Y=V([0,1,0]);
const machine=rec.props[0], [z0,z1]=machine.seatZ;
if(machine.padFollow!=='knee'||rec.mode!=='v5')throw Error('Machine pad attachment');
const mats={height:machine.seatY,at:[0,0,(z0+z1)/2],width:.4,depth:z1-z0};
const ranges={pad:[],seat:[],back:[]}, seen=new Set();
const a=machine.back.tilt*Math.PI/180,plane=V([0,Math.sin(a),Math.cos(a)]);
for(const f of rec.frames){
  const key=JSON.stringify(['pelvis','torso','rightThigh','leftThigh','leftShin','rightShin'].map(k=>[f.J[k],f.Q[k]]));
  if(seen.has(key))continue;
  seen.add(key);
  ranges.seat.push(...seat(f,mats).slice(0,2));
  let back=Infinity;
  for(const [s,g] of [['left',1],['right',-1]]){
    const knee=V(f.J[s+'Shin']), axis=V(f.J[s+'Thigh']).sub(knee).normalize();
    const lat=Y.clone().cross(axis).normalize();
    if(lat.x*g<0)lat.negate();
    const up=axis.clone().cross(lat),mid=knee.addScaledVector(axis,machine.padUp);
    const p=new Vector3();
    let extent=-Infinity;
    for(const {mesh,parts} of rig.geo)for(let i=0;i<parts.length;i++){
      const k=parts[i],leg=k===s+'Thigh'||k===s+'Shin';
      if(!leg&&!(g===1&&/torso|spine|pelvis/.test(k)))continue;
      mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld);
      if(!leg){
        if(Math.abs(p.x)<.2 && p.y>machine.back.y-.19 && p.y<machine.back.y+.44)
          back=Math.min(back,p.sub(V([0,machine.back.y,machine.back.z])).dot(plane));
        continue;
      }
      p.sub(mid);
      if(Math.abs(p.dot(axis))<.07&&Math.abs(p.dot(up))<.08)extent=Math.max(extent,p.dot(lat));
    }
    ranges.pad.push(1000*(machine.padOut+machine.gap-extent));
  }
  ranges.back.push(1000*back);
}
const bounds=Object.fromEntries(Object.entries(ranges).map(([k,v])=>[k,[Math.min(...v),Math.max(...v)]]));
console.log(JSON.stringify({source:createHash('sha256').update(raw).digest('hex'),poses:seen.size,...bounds}));
