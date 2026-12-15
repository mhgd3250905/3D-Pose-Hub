import old from './h-catcow-quad-r2-gc1.js';
import { support } from './_quad-support-r3.mjs';
import { build, keys, SH } from './_home-armfix-r1.mjs';
import { bodyX, sub, add, bisect, UA, FA, reach } from './_fb4a-body.mjs';

const {base,body,leg} = support(.0568);
// Center each wrist under the shoulder's small fore-aft excursion.
const hand = (side,sign) => ({
  ...base.hands[side],
  wrist:[-.013,.02978,sign*.188],finger:[1,sign===1?-.004:0,sign*.12],
  pole:[-.5,.4,sign*.568],elbowTwist:-sign*32,
});
// As in h-donkey-kick-r3, hinge the toes so the shin can rest at knee height.
const forefoot = -78;
function foot(side) {
  const f = leg(side), [x,y,z] = f.pole;
  f.ankle = [x-Math.sqrt(SH**2-(.17605-y)**2),.17605,z];
  f.rot[0][1] = -forefoot;
  return f;
}
const hip = body.hip('left');
const z = [0,0,1];
// Preserve both four-second cycles and the 0.6 s holds in the original.
const bow = keys([[0,0],[1,-38],[1.6,-38],[2.8,38],[3.4,38]],4);
// Protract the shoulder blades as the hands press into the floor.
const round=t=>Math.max(0,-bow(t)/38)**2;
const arc=t=>bow(t)-10*round(t);
const shift=t=>[0,.016*round(t),.023*round(t)];
const nod=keys([[0,0],[1,19],[1.6,19],[2.8,-19],[3.4,-19]],4);
const head=Array.from({length:240},(_,i)=>[nod(i/30),0,0]);
const hips = pitch => ({...base.hips,rot:[[z,pitch]]});
const pelvis = pitch => sub(hip,bodyX([0,0,0],hips(pitch)).hip('left'));
// Tilt the pelvis about the two fixed hips with a steady 175 degree elbow.
const wrist = hand('left',-1).wrist;
const pitch = t => bisect(a => {
  const upper=bodyX(pelvis(a),hips(a),[[z,arc(t)]]);
  const shoulder=add(upper.shoulder('left'),upper.dirUp(shift(t)));
  return Math.hypot(...sub(shoulder,wrist))-reach(UA,FA,175);
},-45,50,24);
const g = build(8,{
  ...base,
  shoulders:{shift},
  pelvis:t=>pelvis(pitch(t)),
  hips:hips(pitch),
  chest:{waist:[[z,arc]]},
  hands:{left:hand('left',-1),right:hand('right',1)},
  feet:{left:foot('left'),right:foot('right')},
},{cat:old.timeline.tracks.cat,toe:()=>forefoot,segmentedSpine:()=>.7});

export default {
  ...old,id:'h-catcow-quad-r5',revisionOf:old.id,alignBendPlanes:true,solveShoulders:true,
  v5:{scapulaShift:true,segmentedSpine:true,segmentedSpineAnchor:'chest'},
  v5r2:{head,fps:30},
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:8,tracks:g.tracks},
  v6:{forefoot:{left:'toe',right:'toe'}},
  reviewed:false,releaseEligible:false,userAccepted:false,
};
