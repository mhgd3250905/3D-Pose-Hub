// Evaluate the full right-side demonstration on the armfix skeleton with the actual recipe.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {Vector3} from 'three';
import {prepareRecipe} from '../action-completion-v3-r2/recipe.mjs';
import {createRigSampler} from './sample-rig.mjs';

const recipe=new URL('../../catalog/production/full-body-gaps-r1/recipes/h-self-resisted-row.json',import.meta.url);
const {spec,handSetup}=await prepareRecipe(fileURLToPath(recipe));
assert.deepEqual(handSetup.modes,{left:'assist',right:'relaxed'});
assert.equal(spec.props.length,0);
const {engine,sample}=await createRigSampler(), frames=[];
const v=p=>new Vector3(...p);
const dist=(a,b)=>v(a).distanceTo(v(b));
const degrees=(a,b)=>a.angleTo(b)*180/Math.PI;
const targetDistance=(A,B,P)=>{
  const line=v(B).sub(v(A));
  const t=Math.min(1,Math.max(0,v(P).sub(v(A)).dot(line)/line.lengthSq()));
  return v(A).addScaledVector(line,t).distanceTo(v(P));
};
for (let f=0;f<=240;f++) {
  const time=f/30, j=sample(spec,time), desc=engine.currentDescriptor;
  const upperArm=v(j.rightElbow).sub(v(j.rightShoulder)), leftUpperArm=v(j.leftElbow).sub(v(j.leftShoulder));
  const rightElbow=degrees(upperArm.clone().negate(),v(j.rightWrist).sub(v(j.rightElbow)));
  const leftElbow=degrees(leftUpperArm.negate(),v(j.leftWrist).sub(v(j.leftElbow)));
  const proximal=v(j.rightWrist).lerp(v(j.rightElbow),0.20).toArray();
  const palmToWrist=targetDistance(proximal,j.rightWrist,j.leftPalm);
  frames.push({j,upperArm,rightElbow,leftElbow,palmToWrist,
    targetError:Math.max(dist(j.rightWrist,desc.hands.right.wrist),dist(j.leftPalm,desc.hands.left.palmAt)),
    footTravel:f?Math.max(...['leftAnkle','rightAnkle','pelvis'].map(key=>dist(j[key],frames[0].j[key]))):0});
}
const range=key=>[Math.min(...frames.map(f=>f[key])),Math.max(...frames.map(f=>f[key]))];
const start=frames[0],top=frames[55],end=frames.at(-1);
const closure=Math.max(...Object.keys(start.j).filter(k=>Array.isArray(start.j[k])&&start.j[k].length===3).map(k=>dist(start.j[k],end.j[k])));
const result={id:spec.id,frames:frames.length,elbowDegrees:range('rightElbow'),assistElbowDegrees:range('leftElbow'),
  upperArmSweepDegrees:degrees(start.upperArm,top.upperArm),elbowBackTravelMm:(start.j.rightElbow[2]-top.j.rightElbow[2])*1000,
  wristBackTravelMm:(start.j.rightWrist[2]-top.j.rightWrist[2])*1000,palmToDistalForearmAxisMm:range('palmToWrist').map(x=>x*1000),
  targetErrorMm:range('targetError')[1]*1000,feetAndPelvisDriftMm:range('footTravel')[1]*1000,closureMm:closure*1000};
console.log(JSON.stringify(result,(k,v)=>typeof v==='number'?+v.toFixed(3):v));
assert(result.wristBackTravelMm>220 && result.elbowBackTravelMm>140 && result.upperArmSweepDegrees>35);
assert(result.targetErrorMm<0.5 && result.feetAndPelvisDriftMm<0.2 && result.closureMm<0.2);
assert(result.palmToDistalForearmAxisMm[0]>12 && result.palmToDistalForearmAxisMm[1]<48);
