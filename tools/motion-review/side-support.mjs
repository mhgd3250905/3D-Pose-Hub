// Vertical clearances at stacked limbs, in millimetres. Use the measured
// head rotation, including V5R2 neck motion, rather than the unposed head.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {v5} from './wrist-drill-contact.mjs';
import {cast} from './mesh-gap.mjs';
import {contacts} from './hand-contact.mjs';
export async function fingerGap(){
  const fingers=await contacts('h-side-lying-neck-lift');
  const {geo,apply}=await v5(false);
  const swap=p=>({x:p.y*1000,y:p.x*1000,z:p.z*1000});
  return f=>{
    apply(f);
    const hand=[],faces=[];
    for(const {mesh,parts} of geo){
      const idx=mesh.geometry.index?.array,p=mesh.position.clone();
      const verts=parts.map((name,i)=>swap(mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld)));
      for(let i=0;i<(idx?.length??parts.length);i+=3){
        const a=idx?.[i]??i,b=idx?.[i+1]??i+1,c=idx?.[i+2]??i+2;
        if(parts[a]==='pelvis'||parts[a]==='rightThigh')faces.push([verts[a],verts[b],verts[c]]);
      }
    }
    fingers(f,'right',f.fingers.right,p=>hand.push(swap(p)));
    return cast(hand,faces,1).gap;
  };
}

export async function sideSupports(){
  const {geo,apply}=await v5(false);
  return (f,roller)=>{
    apply(f);
    const sets={},triangles={};
    for(const {mesh,parts} of geo){
      const p=mesh.position.clone(),index=mesh.geometry.index?.array;
      const vertices=parts.map((name,i)=>{
        mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld);
        const v={x:1000*p.y,y:1000*p.x,z:1000*p.z};
        (sets[name]??=[]).push(v);
        return v;
      });
      for(let i=0;i<(index?.length??parts.length);i+=3){
        const a=index?.[i]??i,b=index?.[i+1]??i+1,c=index?.[i+2]??i+2;
        if(!/^left(Foot|Shin|UpperArm|Thigh)/.test(parts[a]))continue;
        (triangles[parts[a]]??=[]).push([vertices[a],vertices[b],vertices[c]]);
      }
    }
    const lo=k=>Math.min(...sets[k].map(v=>v.x));
    const gap=(top,bottom)=>cast(sets[top],triangles[bottom],1).gap;
    return {hip:lo('leftThigh'),upper:lo('leftUpperArm'),elbow:lo('leftForearm'),
      foot:lo('leftFoot'),feet:gap('rightFoot','leftFoot'),shins:gap('rightShin','leftShin'),
      thighs:gap('rightThigh','leftThigh'),
      head:roller?Math.min(...sets.head.map(p=>Math.hypot(p.y-1000*roller.at[0],p.x-1000*roller.at[1])-1000*roller.r)):gap('head','leftUpperArm')};
  };
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const check=await sideSupports();
  for(const file of process.argv.slice(2)){
    const raw=fs.readFileSync(file),data=JSON.parse(raw);
    const roll=data.props.find(p=>p.type==='foamRoller');
    const frames=roll?[0,105]:[0];
    const contact=roll?await fingerGap():null;
    console.log(JSON.stringify({source:createHash('sha256').update(raw).digest('hex'),
      rows:frames.map(i=>({...check(data.frames[i],roll),
        ...(contact?{fingers:contact(data.frames[i])}:{})}))}));
  }
}
