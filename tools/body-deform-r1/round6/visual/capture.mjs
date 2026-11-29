import * as THREE from 'three';
import {loadAFModel, prepareRig, installToon, createAFPlayback} from '../../af-dev-r5-r1/runtime/index.mjs';
import {primaryJointNames} from '../../af-dev-r5-r1/runtime/rig.mjs';

export const shots = [
  ...[122,178,348,368,426].map(frame=>({id:'af-'+frame,group:'af',frame,label:'Air Flare',view:'v0'})),
  ...[0,41,62,81,121,161].map((frame,i)=>({id:'flare-'+frame,group:'fixture',frame,index:8+i,label:'Flare',view:'three-quarter'})),
  {id:'press-48',group:'fixture',index:0,frame:48,label:'站姿哑铃推举',view:'three-quarter'},
  {id:'pushup-63',group:'fixture',index:1,frame:63,label:'跪姿俯卧撑',view:'side-quarter'},
  {id:'squat-57',group:'fixture',index:2,frame:57,label:'深蹲',view:'side-quarter'},
  ...['front','side','back'].map(view=>({id:'rest-'+view,group:'rest',label:'中立姿',view}))
];
const value=url=>fetch(url).then(r=>{if(!r.ok)throw Error(r.status+' '+url);return r.json();});

export async function openCapture(model){
  const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(1);renderer.setSize(900,900,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
  document.body.append(renderer.domElement);
  const camera=new THREE.PerspectiveCamera(30,1,.02,50);
  const scene=new THREE.Scene();scene.background=new THREE.Color('#f4efe6');
  const root=await loadAFModel();scene.add(root);const rig=prepareRig(root);
  await installToon({rig});
  const player=await createAFPlayback({rig,renderer});
  if(model==='r6'){
    const candidate=await import('../runtime/candidate-r6.mjs');
    await candidate.installR6({rig,scene,player},renderer);
  }else if(model!=='r5')throw Error('Unexpected model '+model);
  const sourceCamera=player.track.cams.v0;
  const maps={front:[0,0,1],side:[1,0,0],back:[0,0,-1],'three-quarter':[.28,.20,1],'side-quarter':[.95,.23,.48]};
  const p=new THREE.Vector3();
  function aim(view){
    camera.fov=view==='v0'?sourceCamera.f:30;
    let target;
    if(view==='v0'){
      camera.position.fromArray(sourceCamera.p);
      target=new THREE.Vector3().fromArray(sourceCamera.t);
    }else{
      const points=primaryJointNames.map(k=>rig.bones[k].getWorldPosition(new THREE.Vector3()));
      const box=new THREE.Box3().setFromPoints(points);
      target=box.getCenter(new THREE.Vector3());
      const dir=new THREE.Vector3(...maps[view]).normalize();
      const right=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),dir).normalize();
      const up=new THREE.Vector3().crossVectors(dir,right);
      let dist=0;
      const tangent=Math.tan(camera.fov*Math.PI/360);
      for(const v of points){
        const d=v.clone().sub(target),width=Math.abs(d.dot(right))+.17,height=Math.abs(d.dot(up))+.20;
        dist=Math.max(dist,d.dot(dir)+Math.max(width,height)/tangent);
      }
      camera.position.copy(target).addScaledVector(dir,dist*1.32);
    }
    camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  }
  let active='af';
  const fixture=await value('/__r6fixture/track.json');
  const helper=await value('/__r6fixture/helpers.json');
  const bytes=await fetch('/__r6fixture/helpers.bin').then(r=>r.arrayBuffer());
  const neutral=await value('/__r6neutral/track.json');
  const neutralHeader=await value('/__r6neutral/helpers.json');
  const neutralBytes=await fetch('/__r6neutral/helpers.bin').then(r=>r.arrayBuffer());
  const original=shots;
  const pluginInfo=renderer.getContext().getExtension('WEBGL_debug_renderer_info');
  const backend=pluginInfo?renderer.getContext().getParameter(pluginInfo.UNMASKED_RENDERER_WEBGL):null;
  return {backend,order:original.map(s=>s.id),async capture(id){
    const s=shots.find(s=>s.id===id);
    if(s.group==='af'){
      if(active!=='af')throw Error('AF captures must precede static fixture captures');
      player.setFrame(s.frame);
    }else if(s.group==='fixture'){
      if(active!=='fixture'){await player.setTrack(fixture,{manifest:helper,bytes});active='fixture';}
      player.setFrame(s.index);
    }else{
      if(active!=='rest'){
        await player.setTrack(neutral,{manifest:neutralHeader,bytes:neutralBytes});active='rest';
      }
      player.setFrame(0);
    }
    aim(s.view);
    renderer.render(scene,camera);
    const joints={};
    for(const k of primaryJointNames){
      const v=rig.bones[k].getWorldPosition(p).project(camera);
      joints[k]=[(1+v.x)*450,(1-v.y)*450];
    }
    return {shot:s,camera:new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray(),
      joints,hair:!!rig.bones.head.getObjectByName('hair-spiky'),png:renderer.domElement.toDataURL('image/png')};
  }};
}
