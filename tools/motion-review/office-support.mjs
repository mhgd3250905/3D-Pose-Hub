// World-space support on the seated side and at both palms, in millimetres.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {Vector3} from 'three';
import {setup} from './surface.mjs';
import {seatProbe} from './chair-spacing.mjs';
import {gap} from './wrist-drill-contact.mjs';

const {geo,apply}=await setup(),seat=seatProbe({geo,apply});
const raw=fs.readFileSync(process.argv[2]),rec=JSON.parse(raw),p=rec.props[0];
const four=rec.id==='o-seated-fig4',knee=rec.id==='o-chair-knee-extension';
if(rec.mode!=='v6'||(!four&&!knee&&rec.id!=='o-seated-catcow'))throw Error('Unexpected action');
const c=knee?p:{at:p.at,width:.48,depth:.46,height:p.seatY,back:0};
const cache=new Map();
function support(f){
  const row=seat(f,c).slice(0,2),regions={},faces={};
  if(knee)return row;

  for(const {mesh,parts} of geo) {
   const vs=parts.map((k,i)=>{
    if(!k.match(/Hand|Thigh|Shin|Foot/))return null;
    const p=mesh.getVertexPosition(i,new Vector3()).applyMatrix4(mesh.matrixWorld);
    (regions[k]??=[]).push(p);return p;
   });
   const idx=mesh.geometry.index.array;
   for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2];if(!vs[a]||!vs[b]||!vs[c])continue;
    (faces[parts[a]]??=[]).push([vs[a],vs[b],vs[c]]);
   }
  }
  const test=(from,onto)=>gap(from.flatMap(k=>regions[k]),onto.flatMap(k=>faces[k]));
  for(const k of ['left','right'])row.push(test([k+'Hand'],four?['rightThigh','rightShin','rightFoot']:[k+'Thigh',k+'Shin']));
  if(four)row.push(test(['rightFoot','rightShin'],['leftThigh','leftShin']));
  return row;
}
const rows=rec.frames.map(f=>{
  const key=JSON.stringify([f.J,f.Q]);
  if(!cache.has(key))cache.set(key,support(f));
  return cache.get(key);
});
console.log(JSON.stringify({source:createHash('sha256').update(raw).digest('hex'),rows}));
