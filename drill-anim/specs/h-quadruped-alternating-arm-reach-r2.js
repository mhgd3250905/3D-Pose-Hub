import old from './h-quadruped-alternating-arm-reach.js';
import { support, forefoot } from './_quad-support-r3.mjs';
import { build, DEG, keys } from './_home-armfix-r1.mjs';

const { base, leg } = support(.0568);
const cycle = t => keys([[0,0],[t+.3,0],[t+1.5,1],[t+2.9,1],[t+3.9,0]],8);
const first = cycle(0), second = cycle(4);

// Swing about the shoulder, rolling the palm inward to finish thumb up.
function reach(side, sign, lift) {
  const a = t => 90*DEG*lift(t);
  return {
    ...base.hands[side],
    wrist: t => [.48445*Math.sin(a(t)),.5142-.48445*Math.cos(a(t))+.0006*Math.sin(2*a(t)),sign*.175],
    normal: t => [0,-Math.cos(a(t)),-sign*Math.sin(a(t))],
    finger: t => [1,0,-sign*.12*(1-lift(t))],
    upperArmTwist: t => sign*110*lift(t),
    elbowTwist: t => sign*110*lift(t),
    pole: t => [-.41*Math.cos(a(t)),.5142-.41*Math.sin(a(t)),sign*.28],
  };
}
const g = build(8,{
  ...base,
  hands:{left:reach('left',-1,first),right:reach('right',1,second)},
  feet:{left:leg('left'),right:leg('right')},
},{
  reachL:first,reachR:second,reach:t=>first(t)+second(t),toe:()=>forefoot,
});
export default {
  ...old,id:'h-quadruped-alternating-arm-reach-r2',revisionOf:old.id,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:8,tracks:g.tracks},
  v6:{forefoot:{left:'toe',right:'toe'}},
  reviewed:false,releaseEligible:false,userAccepted:false,
};
