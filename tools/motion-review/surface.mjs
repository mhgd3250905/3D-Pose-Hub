// Replay measured V6 world transforms on the pinned rig, including corrective skins.
// Works without a browser. Report surface minima and their locations in millimetres.
import fs from 'node:fs';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {Vector3,Quaternion} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {installJointFix} from '../../drill-anim/models/coach-v6j-joint-r3/runtime/jointfix.js';
import {installWristFix} from '../../drill-anim/models/coach-v6j-joint-r3/runtime/wristfix-r3.js';
import {verifyV6Sources} from '../v6/render-masters-v6.mjs';

export async function setup(){
  const {dir}=verifyV6Sources();
  const read=name=>fs.readFileSync(new URL('../../'+dir+'/'+name,import.meta.url));
  const data=read('model/coach-v6j.glb');
  const rig=JSON.parse(read('rig.json'));
  globalThis.window??={};
  globalThis.self??=globalThis;
  const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'');
  const root=gltf.scene, bones={},meshes=[];
  root.updateMatrixWorld(true);
  root.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isSkinnedMesh)meshes.push(o);});
  const parents={...rig.parent};
  for(const {name,parent} of gltf.parser.json.extras.jointFix.helpers) parents[name]=parent;
  for(const name in bones){
    const match=/^(left|right)(ForearmTwist|WristBend)[1-8]$/.exec(name);
    if(match)parents[name]=match[1]+'Forearm';
  }
  for(const [name,parent] of Object.entries(parents)){
    if(bones[name].parent!==bones[parent])bones[parent].attach(bones[name]);
  }
  for(const b of Object.values(bones))b.quaternion.identity();
  root.updateMatrixWorld(true);
  const wrist=installWristFix({bones,renderer:{render(){}}});
  const joint=installJointFix({bones,renderer:{render(){}},skinned:meshes,json:gltf.parser.json});
  const v=new Vector3();
  function apply(frame){
    const world=Object.fromEntries(Object.entries(frame.Q).map(([k,q])=>[k,new Quaternion(...q).normalize()]));
    const loc={};
    for(const [name,q] of Object.entries(world)){
      const b=bones[name],p=parents[name];
      const offset=new Vector3(...frame.J[name]);
      b.quaternion.copy(q);
      if(p){
        const iq=world[p].clone().invert();
        b.quaternion.premultiply(iq);
        offset.sub(v.fromArray(frame.J[p])).applyQuaternion(iq);
      }
      b.position.copy(offset);
      if(name.endsWith('Scapula'))loc[name]=offset;
    }
    root.updateMatrixWorld(true);
    wrist.update();joint.update();
    for(const [name,p] of Object.entries(loc))bones[name].position.copy(p);
    root.updateMatrixWorld(true);
  }
  const geo=[];
  for(const mesh of meshes){
    const {skinIndex:si,skinWeight:sw,position}=mesh.geometry.attributes;
    const parts=[];
    for(let i=0;i<position.count;i++){
      let k=0;
      for(let j=1;j<4;j++)if(sw.getComponent(i,j)>sw.getComponent(i,k))k=j;
      parts.push(mesh.skeleton.bones[si.getComponent(i,k)].name);
    }
    geo.push({parts,mesh});
  }
  function scan(frame,match=()=>true){
    apply(frame);
    const min={};
    function save(key){
      if(v.y<(min[key]?.[1]??Infinity))min[key]=v.toArray();
    }
    for(const {parts,mesh} of geo){
      for(let i=0;i<parts.length;i++){
        const name=parts[i];
        if(!match(name))continue;
        mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
        save(name);
        if(/(Shin|Thigh|Knee|Patella)/.test(name)){
          const s=name.startsWith('left')?'left':'right';
          if(v.distanceToSquared(tmp.fromArray(frame.J[s+'Shin']))<.1**2)save(s+'KneeZone');
        }
      }
    }
    return Object.fromEntries(Object.entries(min).map(([k,p])=>[k,p.map(x=>+(x*1000).toFixed(3))]));
  }
  const tmp=new Vector3();
  return {apply,scan,geo,bones};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [, ,file,...keys]=process.argv;
  const data=JSON.parse(fs.readFileSync(file));
  if(data.mode!=='v6')throw Error('V6 measurement required');
  const {scan}=await setup();
  if(keys[0]==='--all'){
    if(!keys[1]||!data.dense||data.frames.length!==data.N+1)throw Error('Expected a dense cycle and output filename');
    const frames=[],cache=new Map();
    for(const frame of data.frames){
      const stamp=JSON.stringify([frame.J,frame.Q]);
      if(!cache.has(stamp)){
        const min=scan(frame);
        cache.set(stamp,Object.fromEntries(Object.entries(min).map(([n,p])=>[n,p[1]])));
      }
      frames.push(cache.get(stamp));
    }
    const source=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    fs.writeFileSync(keys[1],JSON.stringify({source,frames}),{flag:'wx'});
    console.log(data.id,frames.length,'frames including endpoint,',cache.size,'distinct poses');
  }else for(const k of keys){
    const out=scan(data.frames[+k]);
    console.log(k,JSON.stringify(Object.fromEntries(Object.entries(out).filter(([n,p])=>p[1]<50||n.endsWith('KneeZone')))));
  }
}
