// CPU-only checks of the arms, leg paths and skin contact on the selected armfix rig.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Vector3, Ray, Triangle} from 'three';
import {createRigSampler} from '../full-body-gaps-r1/sample-rig.mjs';
import {createSideLyingSupportCpu} from '../action-completion-v3-r2/side-lying-support-cpu-r3.mjs';
import {createNativeHandSurfaceCpu} from '../action-completion-v3-r2/native-hand-surface-cpu-r1.mjs';
import {prepareRecipe} from '../action-completion-v3-r2/recipe.mjs';

const rig=await createRigSampler();
const surface=await createSideLyingSupportCpu();
const hands=createNativeHandSurfaceCpu({model:rig.scene,motion:rig.motion});
const limbs=surface.model.getObjectByName('CPU_Limbs');
const geometry=JSON.parse(fs.readFileSync(new URL('../../drill-anim/models/training-human-v2plus-limbs-base.json',import.meta.url)));
const bytes=Buffer.from(geometry.index.u16,'base64');
const faces=new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.length/2);
const v=a=>new Vector3(...a);
const dist=(a,b)=>v(a).distanceTo(v(b));
const range=a=>[Math.min(...a),Math.max(...a)];
const angle=(a,b,c)=>v(a).sub(v(b)).angleTo(v(c).sub(v(b)))*180/Math.PI;
const sides=['left','right'];
const meshFrames=new Set([0,23,37,50,62,74,150,243,266,288,300]);

function owners(mesh){
  const a=mesh.geometry.attributes;
  return Array.from({length:a.position.count},(_,i)=>{
    let best=0;
    for(let k=1;k<4;k++) if(a.skinWeight.getComponent(i,k)>a.skinWeight.getComponent(i,best)) best=k;
    return mesh.skeleton.bones[a.skinIndex.getComponent(i,best)].name;
  });
}
const limbOwner=owners(limbs), handOwner=owners(hands.mesh);
function shinContact(j,handSide,legSide){
  const palm=v(j[handSide+'Palm']), knee=v(j[legSide+'Knee']);
  const axis=v(j[legSide+'Ankle']).sub(knee).normalize();
  const names=new Set(['Shin','Patella','Foot'].map(name=>legSide+name));
  const nearby=[];
  for(let i=0;i<limbOwner.length;i++){
    if(!names.has(limbOwner[i])) continue;
    const p=limbs.getVertexPosition(i,new Vector3()).applyMatrix4(limbs.matrixWorld);
    if(p.distanceToSquared(palm)<0.19**2) nearby[i]=p;
  }
  const triangles=[];
  for(let i=0;i<faces.length;i+=3){
    const a=nearby[faces[i]], b=nearby[faces[i+1]], c=nearby[faces[i+2]];
    if(a&&b&&c) triangles.push(new Triangle(a,b,c));
  }
  // Each cross-section is measured radially from the shin axis against real skin
  // triangles. Positive separation is an air gap; a negative value enters the skin.
  let min=Infinity, nearest=Infinity;
  const point=new Vector3(), hit=new Vector3();
  for(let i=0;i<handOwner.length;i+=13){
    if(!handOwner[i].startsWith(handSide)&&!handOwner[i].startsWith('v2p_'+handSide[0].toUpperCase()+'_')) continue;
    hands.mesh.getVertexPosition(i,point).applyMatrix4(hands.mesh.matrixWorld);
    if(point.distanceToSquared(palm)>0.10**2) continue;
    const along=point.clone().sub(knee).dot(axis);
    if(along<0.012||along>0.40) continue;
    const centre=knee.clone().addScaledVector(axis,along);
    const radial=point.clone().sub(centre);
    const radius=radial.length();
    radial.normalize();
    const ray=new Ray(centre.clone().addScaledVector(radial,0.24),radial.clone().negate());
    let skinRadius=-1;
    for(const tri of triangles){
      if(ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit)) skinRadius=Math.max(skinRadius,hit.sub(centre).dot(radial));
    }
    if(skinRadius>0){
      const gap=radius-skinRadius;
      min=Math.min(min,gap); nearest=Math.min(nearest,Math.abs(gap));
    }
  }
  assert(Number.isFinite(min),'The hand and lower-leg surfaces must be measurable');
  return {min,nearest};
}

for(const id of ['h-supine-knee-to-opposite-shoulder','h-happy-baby']){
  const {spec,handSetup}=await prepareRecipe(fileURLToPath(new URL('../../catalog/production/home-essentials-r3/recipes/'+id+'.json',import.meta.url)));
  assert.deepEqual(handSetup.modes,{left:'assist',right:'assist'});
  const happy=id==='h-happy-baby', all=[], skin=[];
  let fixed=0,handError=0,hold=0,closure=0;
  for(let frame=0;frame<=300;frame++){
    const j=rig.sample(spec,frame/30);
    assert(Object.values(j).flat().every(Number.isFinite));
    if(frame){
      const pinned=happy?['leftHip','rightHip','leftShoulder','rightShoulder']:['leftHip','rightHip','leftShoulder','rightShoulder','leftAnkle'];
      fixed=Math.max(fixed,...pinned.map(key=>dist(j[key],all[0].j[key])));
      if(frame>75&&frame<=225) hold=Math.max(hold,...Object.keys(j).map(key=>dist(j[key],all[75].j[key])));
      if(frame===300) closure=Math.max(...Object.keys(j).map(key=>dist(j[key],all[0].j[key])));
    }
    for(const side of sides){
      handError=Math.max(handError,dist(j[side+'Palm'],rig.engine.currentDescriptor.hands[side].palmAt));
    }
    const shin=v(j.rightAnkle).sub(v(j.rightKnee)).normalize();
    const soleUp=v([0,-1,0]).applyQuaternion(rig.scene.getObjectByName('rightFoot').getWorldQuaternion(rig.scene.quaternion.clone())).y;
    all.push({j,kneeAngle:angle(j.rightHip,j.rightKnee,j.rightAnkle),ankleVertical:shin.y,soleUp,
      toOpposite:dist(j.rightKnee,j.leftShoulder),kneeWidth:j.leftKnee[2]-j.rightKnee[2]});
    if(meshFrames.has(frame)){
      const regions=surface.sample(rig.motion.capturePose()).regions;
      hands.sample(handSetup.modes);
      const contact=sides.map(side=>shinContact(j,side,happy?side:'right'));
      skin.push({floor:Math.min(...Object.values(regions).map(r=>r.minY)),headGap:regions.CPU_P2_Head.minY-spec.props[1].at[1],
        backGap:regions['CPU_Torso:torso'].minY,min:Math.min(...contact.map(c=>c.min)),nearest:Math.max(...contact.map(c=>c.nearest))});
    }
  }
  const start=all[0], peak=all[150];
  assert(fixed<0.0003 && handError<0.0003 && hold<0.0001 && closure<0.0001);
  assert(Math.min(...skin.map(f=>f.floor))>-0.002 && Math.max(...skin.map(f=>f.backGap))<0.006);
  assert(skin.every(f=>f.headGap>-0.002 && f.headGap<0.004 && f.min>-0.004 && f.nearest<0.005));
  const extra=happy?{kneeWidthMm:[start.kneeWidth*1000,peak.kneeWidth*1000],
    shinFromVerticalDegrees:range(all.map(a=>Math.acos(a.ankleVertical)*180/Math.PI)),minUpwardSoleDot:Math.min(...all.map(a=>a.soleUp))}:
    {crossMidlineMm:[start.j.rightKnee[2]*1000,peak.j.rightKnee[2]*1000],closerToOppositeShoulderMm:(start.toOpposite-peak.toOpposite)*1000};
  if(happy) assert(peak.kneeWidth-start.kneeWidth>0.14 && extra.shinFromVerticalDegrees[1]<12 && extra.minUpwardSoleDot>0.97);
  else assert(start.j.rightKnee[2]<-0.04 && peak.j.rightKnee[2]>0.07 && extra.closerToOppositeShoulderMm>150);
  const report={id,frames:all.length,holdSeconds:5,kneeDegrees:range(all.map(f=>f.kneeAngle)),...extra,
    handTargetErrorMm:handError*1000,anchorDriftMm:fixed*1000,holdDriftMm:hold*1000,closureMm:closure*1000,
    skinSamplePoses:skin.length,maxHandSkinGapMm:Math.max(...skin.map(f=>f.nearest))*1000,deepestHandSkinMm:Math.min(...skin.map(f=>f.min))*1000,
    maxUpperBackGapMm:Math.max(...skin.map(f=>f.backGap))*1000};
  console.log(JSON.stringify(report,(k,n)=>typeof n==='number'?+n.toFixed(3):n));
}
