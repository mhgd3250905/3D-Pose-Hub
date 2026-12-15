// Replay the installed ankle ring and the finite chair back at every
// distinct position. Values reported in mm, including the radius of the band.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {setup} from './surface.mjs';

for(const path of process.argv.slice(2)){
  const raw=fs.readFileSync(path),rec=JSON.parse(raw);
  const {frames,props:[chair,post,anchor,strap,band]}=rec;
  assert(chair.yaw===0&&strap.side==='right'&&strap.toward===anchor.name&&band.sag===0);
  const {apply,geo,bones}=await setup(),p=bones.leftHand.position.clone();
  const A=bones.rightFoot.getWorldPosition(p.clone()),K=bones.rightShin.getWorldPosition(p.clone());
  const dir=K.sub(A).normalize(),mid=A.addScaledVector(dir,strap.up);
  let r=0;
  for(const {mesh,parts} of geo)for(let i=0;i<parts.length;i++){
    mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld).sub(mid);
    if(Math.abs(p.dot(dir))>strap.width/2+.008)continue;
    const radius=p.projectOnPlane(dir).length();
    if(radius<.085)r=Math.max(radius,r);
  }
  const target=p.clone().fromArray(anchor.at);
  const {height:h,width:w,depth:d,back:b,at:[x,,z]}=chair;
  const halfX=w/2-.027,halfZ=d/2-.027;
  const obstacles=[[x,h-.0225,z,w/2,.0225,d/2],
    [x,h-.06,z,w/2-.015,.03,d/2-.015],
    [x,h+b*.72,z-halfZ,w/2-.01,b*.21,.011]];
  for(const sign of [-1,1]){
    const leg=sign<0?h+b:h-.045;
    for(const sx of [-1,1])obstacles.push([x+sx*halfX,leg/2,z+sign*halfZ,.017,leg/2,.017]);
    obstacles.push([x,.16,z+sign*halfZ,w/2-.02,.01,.01]);
  }
  const gap=v=>Math.min(...obstacles.map(([a,b,c,i,j,k])=>Math.max(Math.abs(v.x-a)-i,Math.abs(v.y-b)-j,Math.abs(v.z-c)-k)));
  const seen=new Set();
  let palm=Infinity,bandGap=Infinity,shoe=Infinity,body=Infinity,min=Infinity,max=0;
  const temp=p.clone();
  for(const f of frames){
    const key=JSON.stringify([f.J.rightFoot,f.J.rightShin,f.Q.rightFoot]);
    if(seen.has(key))continue;
    seen.add(key);
    apply(f);
    A.fromArray(f.J.rightFoot);K.fromArray(f.J.rightShin);
    dir.subVectors(K,A).normalize();
    mid.copy(A).addScaledVector(dir,strap.up);
    mid.addScaledVector(p.subVectors(target,mid).projectOnPlane(dir).normalize(),r+strap.gap+.057);
    const axis=mid.clone().sub(target);
    min=Math.min(min,axis.length());max=Math.max(max,axis.length());
    for(let i=0;i<=500;i++)bandGap=Math.min(bandGap,gap(p.copy(target).addScaledVector(axis,i/500))-band.r);
    for(const {mesh,parts} of geo)for(let i=0;i<parts.length;i++){
      const part=parts[i];
      if(!/Foot|Toe|Shin|leftHand/.test(part))continue;
      mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld);
      if(part==='leftHand'){
        if(Math.abs(p.z-z+halfZ)<.011&&Math.abs(p.x-x)<w/2-.01)palm=Math.min(palm,p.y-h-b*.93);
      }else{
        shoe=Math.min(shoe,gap(p));
        if(part.startsWith('left')){
          const t=Math.max(0,Math.min(1,temp.subVectors(p,target).dot(axis)/axis.lengthSq()));
          body=Math.min(body,temp.copy(target).addScaledVector(axis,t).distanceTo(p)-band.r);
        }
      }
    }
  }
  const mm=v=>+(v*1000).toFixed(2);
  console.log(JSON.stringify({source:createHash('sha256').update(raw).digest('hex'),poses:seen.size,
    palm:mm(palm),band:mm(bandGap),shoe:mm(shoe),support:mm(body),stretch:mm(max-min)}));
}
