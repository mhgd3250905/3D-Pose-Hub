// Replay V6 skinned vertices against the original chair and wall meshes.
// Chair components are axis-aligned boxes. A hand must fit on its own seat.
import {setup} from './surface.mjs';
import * as T from 'three';
import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const {apply,geo}=await setup();
const scene=new T.Scene();
const ctx={window:{__toonT:T},flareInspector:{viewer:{scene}}};
for(const file of ['props.js','props-chair.js']){
  vm.runInNewContext(fs.readFileSync('drill-anim/page/'+file,'utf8'),ctx);
}
const p=new T.Vector3();
const mm=x=>+(x*1000).toFixed(3);
for(const file of process.argv.slice(2)){
  const source=fs.readFileSync(file);
  const rec=JSON.parse(source);
  assert(rec.id==='t-chair-support-hold' && rec.dense && rec.mode==='v6' && rec.frames.length===241);
  const boxes=[],seats={};
  for(const prop of rec.props){
    assert(!prop.yaw && ['chair','wall'].includes(prop.type));
    const group=ctx.window.__props.add({props:{base:'#999999',rim:'#dddddd'}},prop);
    group.updateMatrixWorld(true);
    group.traverse(o=>{
      if(!o.isMesh)return;
      const box=new T.Box3().setFromObject(o);
      if(prop.type==='chair' && Math.abs(box.max.y-prop.height)<1e-6)
        seats[prop.at[0]>0?'leftHand':'rightHand']=box;
      boxes.push({box,wall:prop.type==='wall'});
    });
  }
  assert(boxes.length===20 && seats.leftHand && seats.rightHand);
  let clearance=Infinity,wallGap=Infinity,edge=Infinity;
  const contact={leftHand:[],rightHand:[]}, seen=new Set();
  for(const f of rec.frames){
    const key=JSON.stringify([f.Q,f.J]);
    if(seen.has(key))continue;
    seen.add(key);
    apply(f);
    const low={leftHand:Infinity,rightHand:Infinity};
    for(const {mesh,parts} of geo){
      for(let i=0;i<parts.length;i++){
        mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld);
        const name=parts[i],seat=seats[name];
        if(seat){
          low[name]=Math.min(low[name],p.y-seat.max.y);
          edge=Math.min(edge,p.x-seat.min.x,seat.max.x-p.x,p.z-seat.min.z,seat.max.z-p.z);
        }
        for(const {box,wall} of boxes){
          if(box===seat)continue;
          const {min:a,max:b}=box;
          const margin=Math.max(a.x-p.x,p.x-b.x,a.y-p.y,p.y-b.y,a.z-p.z,p.z-b.z);
          if(wall)wallGap=Math.min(wallGap,margin);
          else clearance=Math.min(clearance,margin);
        }
      }
    }
    for(const side in low)contact[side].push(low[side]);
  }
  const heights=Object.values(contact).flat();
  console.log(JSON.stringify({source:createHash('sha256').update(source).digest('hex'),
    distinct:seen.size,handMin:mm(Math.min(...heights)),handMax:mm(Math.max(...heights)),
    edge:mm(edge),wallGap:mm(wallGap),clearance:mm(clearance)}));
}
