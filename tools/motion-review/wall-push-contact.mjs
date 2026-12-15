// Replay the R3 surface against the visible face of the push-up wall.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { Vector3 } from 'three';
import { setup } from './surface.mjs';

const raw=fs.readFileSync(process.argv[2]);
const data=JSON.parse(raw);
const [wall]=data.props;
if(data.id!=='h-wall-pushup'||data.mode!=='v6'||!data.dense||wall.yaw!==90 ||
    wall.at.some(Boolean)||wall.type!=='wall') throw Error('Expected wall at x=0');
const {geo,apply}=await setup();
const point=new Vector3();
let body=Infinity,hand=Infinity,far=0,face=Infinity,chest=Infinity;
const seen=new Set();
for(const f of data.frames){
  const key=JSON.stringify([f.J,f.Q]);
  if(seen.has(key)) continue;
  seen.add(key);
  apply(f);
  const palms=[Infinity,Infinity];
  for(const {mesh,parts} of geo) for(let i=0;i<parts.length;i++){
    mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
    const {x,y,z}=point,mm=x*1000;
    const region=parts[i];
    if(region.endsWith('Hand')){
      if(y<0||y>wall.size[1]||Math.abs(z)>wall.size[0]/2) throw Error('Off wall');
      const side=region.startsWith('left')?0:1;
      palms[side]=Math.min(palms[side],mm);
    }else{
      body=Math.min(body,mm);
      if(region==='head')face=Math.min(face,mm);
      if(region==='torso')chest=Math.min(chest,mm);
    }
  }
  hand=Math.min(hand,...palms);
  far=Math.max(far,...palms);
}
console.log(JSON.stringify({source:createHash('sha256').update(raw).digest('hex'),frames:data.frames.length,
  distinct:seen.size,body,hand,far,face,chest}));
