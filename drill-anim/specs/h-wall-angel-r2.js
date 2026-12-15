import source from './h-wall-angel.js';
import {build, keys} from '../lib/home-anim.mjs';

const duration = 8;
const slide = keys([[0,0],[.3,0],[1.8,1],[2.3,1],[3.8,0],[4.3,0],[5.8,1],[6.3,1],[7.8,0]], duration);
const wallZ = -.148;
const pelvis = [0,.942,-.035];
const chest = {body:[[[1,0,0],5.5]],waist:[[[1,0,0],-8.5]]};
const shoulder = [.187907,1.3477,-.0506];
const upperLength = .25678051;
const lowerLength = .22804654;
const deg = Math.PI / 180;

function arm(sign, time) {
  const q = slide(time);
  const a = (78 + 58*q)*deg;
  const b = (171 - 20*q)*deg;
  const elbowZ = -.100;
  const wristZ = -.123;
  const upper = Math.sqrt(upperLength**2 - (elbowZ-shoulder[2])**2);
  const lower = Math.sqrt(lowerLength**2 - (wristZ-elbowZ)**2);
  const elbow = [sign*(shoulder[0] + upper*Math.sin(a)), shoulder[1]-upper*Math.cos(a), elbowZ];
  const fingers = [sign*lower*Math.sin(b), -lower*Math.cos(b), wristZ-elbowZ];
  return {elbow, fingers, wrist:elbow.map((value, i)=>value + fingers[i])};
}

const hand = sign => ({
  mode:'free',frame:'world',relax:0,normal:[0,0,1],
  wrist:t=>arm(sign,t).wrist,finger:t=>arm(sign,t).fingers,pole:t=>arm(sign,t).elbow,
  upperArmTwist:-sign*6.72,
  elbowTwist:t=>-sign*(20 - 16*slide(t) + 24*slide(t)**2),
});
const foot = sign => ({mode:'floor',at:[sign*.098,.069],heading:sign*5,pole:[sign*.101,.5,.38]});
const pose = build(duration,{
  pelvis,hips:{up:[0,1,0],front:[0,0,1]},chest,
  feet:{left:foot(1),right:foot(-1)},
  hands:{left:hand(1),right:hand(-1)},
},{slide});

export default {...source,id:'h-wall-angel-r2',revisionOf:'h-wall-angel-kn1',fps:30,
  alignBendPlanes:true,breath:0,
  timeline:{duration,tracks:pose.tracks},pose:{base:pose.base,deltas:pose.deltas},
  props:[{...source.props[0],at:[0,0,wallZ]}],
};



