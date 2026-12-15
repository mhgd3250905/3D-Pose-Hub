import old from './h-bear-bird-dog.js';
import { support, forefoot } from './_quad-support-r3.mjs';
import { build, DEG, keys, TH, SH } from './_home-armfix-r1.mjs';

const {base,body,leg,pitch} = support(.091);
const cycle = t => keys([[0,0],[t,0],[t+.95,1],[t+1.7,1],[t+2.6,0]],6);
const first = cycle(.2), second = cycle(3.1);

// Rotate the elbow guide with the arm so its bend plane never flips.
function reach(side, sign, lift) {
  const a = t => (90+pitch)*DEG*lift(t);
  return {
    ...base.hands[side],
    wrist: t => [.48445*Math.sin(a(t)),.5142-.48445*Math.cos(a(t))+.0026*Math.sin(2*a(t)),sign*.175],
    normal: t => [0,-1,sign*.48*lift(t)**2],
    pole: t => [-.41*Math.cos(a(t)),.5142-.41*Math.sin(a(t)),sign*.28],
  };
}

// Swing the thigh while folding the lower leg clear of the mat.
// Stop just short of locking the knee, aligned with the trunk.
function kick(side, lift) {
  const rest = leg(side), [x,y,z] = body.hip(side);
  const start = Math.asin((rest.ankle[1]-rest.pole[1])/SH);
  return {
    ...rest,
    pole: [x,-.8,z],
    ankle(t) {
      const u = lift(t), thigh = (-90+(90-pitch-1.5)*u)*DEG;
      const shin = start*(1-u)+(1.5-pitch)*DEG*u+13*DEG*Math.sin(Math.PI*u);
      return [x-TH*Math.cos(thigh)-SH*Math.cos(shin),y+TH*Math.sin(thigh)+SH*Math.sin(shin),z];
    },
    rot: [[[1,0,0], t => -forefoot + (90+forefoot)*lift(t)], [[0,1,0],90]],
  };
}
const g = build(6,{
  ...base,
  hands:{left:reach('left',-1,first),right:reach('right',1,second)},
  feet:{left:kick('left',second),right:kick('right',first)},
},{
  ext:t=>first(t)+second(t),
  toeL:t=>forefoot*(1-second(t)),toeR:t=>forefoot*(1-first(t)),
});
export default {
  ...old,id:'h-bear-bird-dog-r2',revisionOf:old.id,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:6,tracks:g.tracks},
  v6:{forefoot:{left:'toeL',right:'toeR'}},
  reviewed:false,releaseEligible:false,userAccepted:false,
};
