import old from './h-quadruped-open-gc2-ht1.js';
import { support } from './_quad-support-r3.mjs';
import { build, keys, SH } from './_home-armfix-r1.mjs';
import { bodyX, sub, bisect, UA, FA, reach, add, mul, rotV } from './_fb4a-body.mjs';

const {base,leg} = support(.0568);
const forefoot = -78;
function foot(side) {
  const f = leg(side), [x,y,z] = f.pole;
  f.ankle = [x-Math.sqrt(SH**2-(.17605-y)**2),.17605,z];
  f.rot[0][1] = -forefoot;
  return f;
}
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const wrist=[.018,.02978,-.172];
const left = {
  ...base.hands.left,wrist,finger:[1,0,-.12],
  pole:[-.5,.4,-.568],elbowTwist:t=>35-4*turn(t)**2,
};
// Solve chest pitch at each turn to keep the left wrist planted.
function pose(u) {
  const roll=-74*u,yaw=12*u;
  const body=a=>bodyX(base.pelvis,base.hips,[[X,roll],[Z,a],[Y,yaw]]);
  const pitch=bisect(a=>Math.hypot(...sub(body(a).shoulder('left'),wrist))-reach(UA,FA,175),-55,65,24);
  const shoulder=body(pitch).shoulder('right');
  // Sweep the right arm and its elbow guide together, unfolding the wrist.
  const angle=153*u;
  const sweep=v=>rotV(rotV(v,X,-angle),Y,24*u);
  const arm=sweep([0,-1,0]);
  const hand=add(shoulder,mul(arm,reach(UA,FA,172-6*Math.sin(Math.PI*u))));
  const tip=90*(1-(1-u)**2.4);
  const orient=v=>sweep(rotV(v,Z,-tip));
  const finger=orient([1,-.004*(1-u),.12*(1-u)]);
  const normal=orient([0,-1,0]);
  const pole=add(shoulder,sweep([-.50,-.1,.38]));
  return {roll,yaw,pitch,hand,normal,finger,pole,twist:-32-11*Math.min(1,3*u)};
}
const turn = keys([[0,0],[.1,0],[2.5,1],[3.5,1],[5.9,0]],8);
const follow=keys([[0,0],[.65,1],[5.35,1],[6,0]],8);
const frames=Array.from({length:240},(_,i)=>pose(turn(i/30)));
const at=k=>t=>frames[Math.round(t*30)%240][k];
const g=build(8,{
  ...base,
  chest:{waist:[[X,at('roll')],[Z,at('pitch')],[Y,at('yaw')]]},
  hands:{left,right:{...base.hands.right,wrist:at('hand'),normal:at('normal'),
    finger:at('finger'),pole:at('pole'),elbowTwist:at('twist')}},
  feet:{left:foot('left'),right:foot('right')},
},{open:turn,toe:()=>forefoot});
export default {
  ...old,id:'h-quadruped-open-r3',revisionOf:old.id,alignBendPlanes:true,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:8,tracks:g.tracks},
  // The V6 pose driver inherits the neck/head track from the V5 player.
  v5r2:{fps:30,head:frames.map(({roll},i)=>{
    const u=-roll/74;
    const look=follow(i/30);
    return [6+16*look-40*u*u+9*Math.sin(1.4*Math.PI*u)*(1-u),15*u*u,-Math.min(60,20*look+40*u+12*Math.sin(Math.PI*u))];
  })},
  v6:{forefoot:{left:'toe',right:'toe'}},
  reviewed:false,releaseEligible:false,userAccepted:false,
};
