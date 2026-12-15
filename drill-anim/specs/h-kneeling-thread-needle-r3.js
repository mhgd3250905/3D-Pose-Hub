import old from './h-kneeling-thread-needle-r2-gc1-hp2.js';
import { support } from './_quad-support-r3.mjs';
import { build, keys, SH } from './_home-armfix-r1.mjs';
import { bodyX, sub, bisect, UA, FA, reach, lerp, add, rotV } from './_fb4a-body.mjs';

const {base,leg} = support(.0568);
const forefoot = -78;
function foot(side) {
  const f = leg(side), [x,y,z] = f.pole;
  f.ankle = [x-Math.sqrt(SH**2-(.17605-y)**2),.17605,z];
  f.rot[0][1] = -forefoot;
  return f;
}
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const wrist=[.055,.02978,-.188];
const left = {
  ...base.hands.left,wrist,finger:[1,0,-.12],
  pole:[-.5,.4,-.568],elbowTwist:t=>34-10*turn(t),
};
// Roll the chest and drop the right shoulder without pulling the left palm off the mat.
function pose(u) {
  const roll=56*u,yaw=5*u;
  const body=a=>bodyX(base.pelvis,base.hips,[[X,roll],[Z,a],[Y,yaw]]);
  const pitch=bisect(a=>Math.hypot(...sub(body(a).shoulder('left'),wrist))-reach(UA,FA,175),-55,65,24);
  const d=Math.sin(Math.PI*u);
  const hand=add(lerp([.015,.02978,.188],[-.163,.02065,-.307],u),[-.053*d,.095*d,0]);
  // Supinate through a thumb-up position during the crossing.
  const normal=rotV(rotV([0,-1,0],X,180*u),Y,90*u);
  const finger=rotV([1,-.004*(1-u),.12*(1-u)],Y,90*u);
  return {roll,yaw,pitch,hand,normal,finger,pole:[-.5,.4,.568],twist:-32-15*d+37*u*u};
}
const turn = keys([[0,0],[1,0],[3,1],[5,1],[7,0]],8);
const frames=Array.from({length:240},(_,i)=>pose(turn(i/30)));
const at=k=>t=>frames[Math.round(t*30)%240][k];
const g=build(8,{
  ...base,
  chest:{waist:[[X,at('roll')],[Z,at('pitch')],[Y,at('yaw')]]},
  hands:{left,right:{...base.hands.right,wrist:at('hand'),normal:at('normal'),
    finger:at('finger'),pole:at('pole'),elbowTwist:at('twist')}},
  feet:{left:foot('left'),right:foot('right')},
},{thread:turn,toe:()=>forefoot});
export default {
  ...old,id:'h-kneeling-thread-needle-r3',revisionOf:old.id,alignBendPlanes:true,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:8,tracks:g.tracks},
  props:[{type:'mat',at:[-.45,0,-.1],size:[1.83,.9,.006]}],
  v6:{forefoot:{left:'toe',right:'toe'}},
  reviewed:false,releaseEligible:false,userAccepted:false,
};
