import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {Vector3} from 'three';
import {prepareRecipe} from '../action-completion-v3-r2/recipe.mjs';
import {createSideLyingSupportCpu} from '../action-completion-v3-r2/side-lying-support-cpu-r3.mjs';
import {createRigSampler} from '../full-body-gaps-r1/sample-rig.mjs';

const {spec,handSetup}=await prepareRecipe(fileURLToPath(new URL('../../catalog/production/home-essentials-r2/recipes/h-prone-pec-stretch.json',import.meta.url)));
assert.deepEqual(handSetup.modes,{left:'support',right:'support'});
const rig=await createRigSampler(), mesh=await createSideLyingSupportCpu();
const vec=a=>new Vector3(...a);
const dist=(a,b)=>vec(a).distanceTo(vec(b));
const jointAngle=(a,b,c)=>vec(a).sub(vec(b)).angleTo(vec(c).sub(vec(b)))*180/Math.PI;
const level=(a,b)=>Math.atan2(a[1]-b[1],Math.hypot(a[0]-b[0],a[2]-b[2]))*180/Math.PI;
const samples=[], skin=[];
let fixedDrift=0,holdDrift=0,closure=0;
for(let frame=0;frame<=spec.timeline.duration*spec.fps;frame++){
  const t=frame/spec.fps, j=rig.sample(spec,t);
  assert(Object.values(j).flat().every(Number.isFinite));
  if(frame){
    const first=samples[0].j;
    fixedDrift=Math.max(fixedDrift,...['leftPalm','rightPalm','leftAnkle','rightAnkle'].map(k=>dist(first[k],j[k])));
    if(frame>=76 && frame<=225) holdDrift=Math.max(holdDrift,...Object.keys(j).map(k=>dist(samples[75].j[k],j[k])));
    if(frame===300) closure=Math.max(...Object.keys(j).map(k=>dist(first[k],j[k])));
  }
  samples.push({j,shoulders:level(j.leftShoulder,j.rightShoulder),hips:level(j.leftHip,j.rightHip),
    elbow:jointAngle(j.rightShoulder,j.rightElbow,j.rightWrist), assistElbow:jointAngle(j.leftShoulder,j.leftElbow,j.leftWrist)});
  if(frame%10===0){
    const {regions}=mesh.sample(rig.motion.capturePose());
    const floor=Math.min(...Object.values(regions).map(r=>r.minY));
    const bodyContact=Math.min(regions['CPU_Torso:torso'].minY,regions.rightThigh.minY,regions.leftThigh.minY,regions['CPU_Limbs:rightForearm'].minY);
    skin.push({floor,head:regions.CPU_P2_Head.minY,bodyContact});
  }
}
const range=(rows,key)=>[Math.min(...rows.map(r=>r[key])),Math.max(...rows.map(r=>r[key]))];
const result={id:spec.id,frames:samples.length,holdSeconds:5,shoulderRollDegrees:range(samples,'shoulders'),hipRollDegrees:range(samples,'hips'),
  stretchElbowDegrees:range(samples,'elbow'),assistElbowDegrees:range(samples,'assistElbow'),maxPinnedDriftMm:fixedDrift*1000,holdDriftMm:holdDrift*1000,closureMm:closure*1000,
  meshSamples:skin.length,meshFloorMinMm:range(skin,'floor')[0]*1000,minHeadClearanceMm:range(skin,'head')[0]*1000,maxNearestBodyContactMm:range(skin,'bodyContact')[1]*1000};
console.log(JSON.stringify(result,(k,v)=>typeof v==='number'?+v.toFixed(3):v));
assert(result.shoulderRollDegrees[0]<7 && result.shoulderRollDegrees[1]>33 && result.hipRollDegrees[1]<14);
assert(result.stretchElbowDegrees[0]>149 && result.assistElbowDegrees[1]-result.assistElbowDegrees[0]>34);
assert(result.maxPinnedDriftMm<0.3 && result.holdDriftMm<0.1 && result.closureMm<0.1);
assert(result.meshFloorMinMm>-2 && result.minHeadClearanceMm>0 && result.maxNearestBodyContactMm<8);

const calfRecipe=await prepareRecipe(fileURLToPath(new URL('../../catalog/production/home-essentials-r2/recipes/h-seated-towel-calf-stretch.json',import.meta.url)));
const calf=calfRecipe.spec;
assert.deepEqual(calfRecipe.handSetup.modes,{left:'fixed-grasp',right:'fixed-grasp'});
const strands=calf.props.filter(p=>p.from?.bone?.endsWith('Hand') && p.to?.bone==='rightFoot');
const wraps=calf.props.filter(p=>p.from?.bone==='rightFoot' && p.to?.bone==='rightFoot');
assert.equal(strands.length,2);
assert.equal(wraps.length,6);
const gripLocal=(await import('../action-completion-v3-r2/fixed-bar-grip-r1.mjs')).G;
const ankles=[], lengthSamples=[], calfSkin=[];
const rightFoot=rig.scene.getObjectByName('rightFoot');
const soles=rig.scene.getObjectByName('Coach_Soles');
rig.motion.reset(); rig.scene.updateMatrixWorld(true); soles.skeleton.update();
let soleBottom=Infinity;
for(let i=0; i<soles.geometry.attributes.position.count; i++){
  const p=soles.getVertexPosition(i,new Vector3()).applyMatrix4(soles.matrixWorld);
  if(p.x>=0) continue;
  rightFoot.worldToLocal(p);
  if(Math.abs(p.z-0.142)<0.018) soleBottom=Math.min(soleBottom,p.y);
}
const under=wraps.find(p=>p.to.offset[0]===-0.002);
const clothSoleGap=soleBottom-under.to.offset[1]-under.r;
assert(Math.abs(clothSoleGap)<0.002,'Towel must touch the sole under the forefoot');
let axisError=0, hipDrift=0, heelGap=0, towelClosure=0, towelHold=0;
const pt=p=>rig.scene.getObjectByName(p.bone).localToWorld(vec(p.offset));
for(let frame=0;frame<=300;frame++){
  const j=rig.sample(calf,frame/30);
  assert(Object.values(j).flat().every(Number.isFinite));
  const knee=jointAngle(j.rightHip,j.rightKnee,j.rightAnkle);
  const ankle=jointAngle(j.rightKnee,j.rightAnkle,j.rightToe);
  ankles.push({knee,ankle,j});
  for(const [index,side] of ['left','right'].entries()){
    const strand=strands[index];
    assert.equal(strand.from.bone,side+'Hand');
    assert.deepEqual(strand.from.offset,gripLocal[side].c);
    assert.equal(strand.to.bone,'rightFoot');
    assert(Math.abs(strand.to.offset[2]-0.142)<1e-6);
    assert(Math.sign(strand.to.offset[0])===(side==='left'?1:-1));
    const from=pt(strand.from), to=pt(strand.to);
    lengthSamples.push({length:from.distanceTo(to)});
    const bone=rig.scene.getObjectByName(side+'Hand');
    const axis=vec(gripLocal[side].a).applyQuaternion(bone.getWorldQuaternion(bone.quaternion.clone()));
    axisError=Math.max(axisError,axis.angleTo(to.sub(from))*180/Math.PI);
  }
  const footQ=rightFoot.getWorldQuaternion(rightFoot.quaternion.clone());
  const ankleY=j.rightAnkle[1], heel=rig.engine.footPts.right.reduce((m,p)=>Math.min(m,p.clone().applyQuaternion(footQ).y+ankleY),Infinity);
  heelGap=Math.max(heelGap,Math.abs(heel));
  hipDrift=Math.max(hipDrift,dist(j.pelvis,ankles[0].j.pelvis));
  if(frame>=73 && frame<=228) towelHold=Math.max(towelHold,...Object.keys(j).map(k=>dist(j[k],ankles[72].j[k])));
  if(frame===300) towelClosure=Math.max(...Object.keys(j).map(k=>dist(j[k],ankles[0].j[k])));
  if(frame%10===0){
    const {regions}=mesh.sample(rig.motion.capturePose());
    const minFloor=Math.min(...Object.values(regions).map(r=>r.minY));
    const shorts=rig.scene.getObjectByName('Coach_Training_Shorts');
    shorts.skeleton.update();
    let seated=Infinity;
    for(let i=0;i<shorts.geometry.attributes.position.count;i++){
      const p=shorts.getVertexPosition(i,new Vector3()).applyMatrix4(shorts.matrixWorld);
      if(Math.abs(p.x)<0.16 && p.z<0.16) seated=Math.min(seated,p.y);
    }
    calfSkin.push({minFloor,seated});
  }
}
const lengthRange=range(lengthSamples,'length');
const calfResult={id:calf.id,frames:ankles.length,holdSeconds:5.2,kneeDegrees:range(ankles,'knee'),ankleDegreesStartToPeak:[ankles[0].ankle,ankles[150].ankle],
  ankleExcursionDegrees:ankles[0].ankle-ankles[150].ankle,towelSideLengthMm:lengthRange.map(n=>n*1000),maxGripAxisErrorDegrees:axisError,
  soleTowelGapMm:clothSoleGap*1000,matHeelGapMm:heelGap*1000,seatedClearanceMm:range(calfSkin,'seated').map(n=>n*1000),
  minMeshFloorMm:range(calfSkin,'minFloor')[0]*1000,pelvisDriftMm:hipDrift*1000,holdDriftMm:towelHold*1000,closureMm:towelClosure*1000};
console.log(JSON.stringify(calfResult,(k,v)=>typeof v==='number'?+v.toFixed(3):v));
assert(calfResult.kneeDegrees[0]>169 && calfResult.kneeDegrees[1]-calfResult.kneeDegrees[0]<2);
assert(calfResult.ankleExcursionDegrees>16 && calfResult.ankleExcursionDegrees<21);
assert(lengthRange[1]-lengthRange[0]<0.0003 && axisError<0.06 && heelGap<0.002);
assert(calfResult.seatedClearanceMm[0]>-1 && calfResult.seatedClearanceMm[1]<5);
assert(calfResult.minMeshFloorMm>-2 && hipDrift<0.0001 && towelClosure<0.0001 && towelHold<0.0001);
