import * as THREE from 'three';
import {createCapture,visibleMeshes} from '/round4/audit/vertex-internals.mjs';
import {bindProbe,postSkinned,matrixComparison} from '/round5/audit/frozen-r5-probe.mjs';
import {loadAFModel,prepareRig,installToon,createAFPlayback} from '../../af-dev-r5-r1/runtime/index.mjs';
import {captureJoints} from '../../rig.mjs';

const assets='/af-dev-r5-r1/assets/',cfg='/_geometry/';
const json=async u=>(await fetch(u)).json();
async function hash(data) {
  const bytes=await crypto.subtle.digest('SHA-256',data);
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
async function attributeDigest(a) {
  if(!a)return null;
  const values=new Float64Array(a.count*a.itemSize);
  for(let i=0;i<a.count;i++)for(let k=0;k<a.itemSize;k++)values[i*a.itemSize+k]=a.getComponent(i,k);
  return hash(values);
}
function attributeDeltas(ref,next) {
  return ref.rig.meshes.map((left,j)=>{
    const right=next.rig.meshes[j],a=left.geometry.attributes,b=right.geometry.attributes,items={};
    for(const name of new Set([...Object.keys(a),...Object.keys(b)])){
      const x=a[name],y=b[name];
      if(!x||!y){items[name]={status:x?'removed':'added',vertices:(x??y).count};continue;}
      if(x.count!==y.count || x.itemSize!==y.itemSize){items[name]={status:'different layout'};continue;}
      let changed=0,maxComponent=0;
      for(let i=0;i<x.count;i++){
        let delta=0;
        for(let k=0;k<x.itemSize;k++)delta=Math.max(delta,Math.abs(x.getComponent(i,k)-y.getComponent(i,k)));
        if(!Number.isFinite(delta))throw Error('Nonfinite R6 vertex attribute '+name);
        if(delta){changed++;maxComponent=Math.max(maxComponent,delta);}
      }
      if(changed)items[name]={status:'changed',vertices:changed,maxComponent};
    }
    return {mesh:left.name,items};
  });
}
async function inventory(actor) {
  const rows=[];
  for(const mesh of actor.rig.meshes) {
    const g=mesh.geometry, attributes={};
    for(const name of Object.keys(g.attributes).sort())attributes[name]=await attributeDigest(g.attributes[name]);
    const inv=new Float64Array(mesh.skeleton.boneInverses.length*16+32);
    mesh.bindMatrix.toArray(inv,0);mesh.bindMatrixInverse.toArray(inv,16);
    mesh.skeleton.boneInverses.forEach((m,i)=>m.toArray(inv,32+16*i));
    rows.push({name:mesh.name,vertices:g.attributes.position.count,triangles:(g.index?.count??g.attributes.position.count)/3,
      boneNames:await hash(new TextEncoder().encode(JSON.stringify(mesh.skeleton.bones.map(b=>b.name)))),
      inverseBinds:await hash(inv),
      index:await attributeDigest(g.index),attributes,materialType:mesh.material.type,
      materialCompile:await hash(new TextEncoder().encode(mesh.material.onBeforeCompile.toString())),
      vertexShader:await hash(new TextEncoder().encode(mesh.material.vertexShader??'')),
      fragmentShader:await hash(new TextEncoder().encode(mesh.material.fragmentShader??''))});
  }
  const draw=[];
  actor.scene.traverseVisible(o=>{if(o.isMesh&&o.material.visible)
    draw.push({name:o.name,parent:o.parent?.name??'',material:o.material.name,registeredBody:actor.rig.meshes.includes(o),outline:!!o.userData.__outline,
      triangles:(o.geometry.index?.count??o.geometry.attributes.position.count)/3});});
  return {body:rows,visible:draw,bodyTriangles:rows.reduce((n,r)=>n+r.triangles,0),
    visibleSurfaceTriangles:draw.filter(r=>!r.outline).reduce((n,r)=>n+r.triangles,0),
    visibleTriangles:draw.reduce((n,r)=>n+r.triangles,0)};
}
function matrixPeak(rows) {
  return Object.fromEntries(Object.keys(rows[0]).map(k=>[k,Math.max(...rows.map(row=>row[k]))]));
}
function distance(a,b,camera) {
  const p=camera.projectionMatrix.elements;
  if(a.length!==b.length)throw Error('Changed base drawable layout');
  let sq=0;
  for(let j=0;j<a.length;j+=4){
    const dx=(a[j]-b[j])/p[0],dy=(a[j+1]-b[j+1])/p[5],dz=a[j+3]-b[j+3];
    const n=dx*dx+dy*dy+dz*dz;
    if(!Number.isFinite(n))throw Error('Nonfinite final shader position');
    sq=Math.max(sq,n);
  }
  return 1000*Math.sqrt(sq);
}
async function actor(cap,camera,input) {
  const scene=new THREE.Scene(),root=await loadAFModel();scene.add(root);
  const rig=prepareRig(root);
  await installToon({rig,scene,renderer:cap.renderer,camera});
  const player=await createAFPlayback({rig,renderer:cap.renderer,...input});
  return {scene,rig,layers:[],player};
}
export async function run({suite,control=false,count=null}) {
  const track=await json(assets+'breaking-airflare-r9f-r5.source.json');
  const cam=track.cams.v0,camera=new THREE.PerspectiveCamera(cam.f,1,.02,50);
  camera.position.fromArray(cam.p);camera.lookAt(...cam.t);camera.updateMatrixWorld(true);
  const cap=createCapture(), clipMode=suite==='tracks',surface=suite.endsWith('-surface');
  const poseSuite=suite.replace(/-surface$/,'');
  const source=clipMode?track:await json(cfg+poseSuite+'/track.json');
  const input=clipMode?{}:{track:source,helperTrack:{manifest:await json(cfg+poseSuite+'/helpers.json'),
    bytes:new Uint8Array(await (await fetch(cfg+poseSuite+'/helpers.bin')).arrayBuffer())}};
  const ref=await actor(cap,camera,input),next=await actor(cap,camera,input);
  const look=control?null:await (await import('../runtime/candidate-r6.mjs')).installR6(next.player,cap.renderer);
  const inventories={r5:await inventory(ref),r6:await inventory(next),attributeDeltas:attributeDeltas(ref,next)};
  const names=Object.keys(ref.rig.bones);
  if(names.length!==86 || names.some(n=>!next.rig.bones[n]))throw Error('R6 skeleton differs from frozen rig');
  const rest=matrixComparison(ref,next,names);
  const latest=[],frames=[],joints=[],draws=[];
  if(clipMode) {
    const l=visibleMeshes(ref),r=visibleMeshes(next);
    for(const [i,key] of ['full','loop'].entries()){
      const n=i?248:661;
      if(i){
        const lp=assets+'breaking-airflare-r9f-loop-r1-r5';
        const tr=await json(lp+'.source.json'),helper=await json(lp+'.helper.json');
        await ref.player.setTrack(tr,helper);await next.player.setTrack(tr,helper);
      }
      for(let f=0;f<n;f++) {
        ref.player.setFrame(f);next.player.setFrame(f);
        const row=matrixComparison(ref,next,names);
        latest.push(row);frames.push({clip:key,frame:f,...row});
        if([0,69,178,247,516,552,660].includes(f)) {
          cap.frame(ref,l,camera);cap.frame(next,r,camera);
          const surfaces=ref.rig.meshes.map((m,j)=>distance(l.get(m).output,r.get(next.rig.meshes[j]).output,camera));
          draws.push({clip:key,frame:f,r5Draws:l.size,r6Draws:r.size,bodyMaxMm:Math.max(...surfaces),perBodyMeshMm:surfaces});
        }
      }
    }
  } else if(surface) {
    const l=visibleMeshes(ref),r=visibleMeshes(next);
    for(let i=0;i<Math.min(count??source.frames.length,source.frames.length);i++) {
      const pose=source.frames[i];
      ref.player.setFrame(i);next.player.setFrame(i);
      cap.frame(ref,l,camera);cap.frame(next,r,camera);
      const perBodyMeshMm=ref.rig.meshes.map((m,j)=>distance(l.get(m).output,r.get(next.rig.meshes[j]).output,camera));
      draws.push({action:pose.actionId,frame:pose.frame,r5Draws:l.size,r6Draws:r.size,bodyMaxMm:Math.max(...perBodyMeshMm),perBodyMeshMm});
      frames.push({action:pose.actionId,frame:pose.frame});
      latest.push(matrixComparison(ref,next,names));
    }
  } else {
    const left=bindProbe(ref),right=bindProbe(next);
    for(let i=0;i<Math.min(count??source.frames.length,source.frames.length);i++){
      const pose=source.frames[i];
      ref.player.setFrame(i);next.player.setFrame(i);
      cap.frame(ref,left,camera);cap.frame(next,right,camera);
      await postSkinned(ref,left,'control',i);await postSkinned(next,right,'compact',i);
      frames.push({action:pose.actionId,frame:pose.frame});
      latest.push(matrixComparison(ref,next,names));joints.push(captureJoints(next.rig));
    }
  }
  const gl=cap.gl,ext=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
  const appearance=look?{version:look.version??null,stats:look.stats??null}:null;
  look?.dispose();ref.player.dispose();next.player.dispose();cap.renderer.dispose();
  return {suite,control,gpu,inventories,rest,matrixPeak:matrixPeak(latest),matrices:latest,frames,joints,draws,appearance};
}
