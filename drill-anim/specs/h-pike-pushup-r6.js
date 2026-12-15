// Keep the original elbow range and both four-second repetitions.
import old from './h-pike-pushup-r5.js';
import { build, DEG } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH, UA, FA, sub, lerp } from './_fb4a-body.mjs';

const hips = tilt => ({up:[-1,0,0], front:[0,-1,0], rot:[[[0,0,1],tilt]]});
const rest = bodyX([0,0,0],hips(0));
const H = rest.hip('left'), S = rest.shoulder('left'), trunk = sub(H,S);
const restAngle = Math.atan2(trunk[1],trunk[0])/DEG;
const wz = .192, wy = .02978, az = .09;
const leg = Math.sqrt(reach(TH,SH,174)**2 - (az-H[2])**2);
const back = Math.hypot(trunk[0],trunk[1]);
const { down } = old.timeline.tracks;
const depth = t => down[Math.round(t*30)%down.length][1];

const poses = new Map();
function pikeAt(t) {
  const a = depth(t);
  if (poses.has(a)) return poses.get(a);

  // Roll the ankle around a fixed V6 forefoot contact. Raising the heels as
  // the head moves forward keeps the hips high without dragging the shoes.
  const pitch = lerp(16,58,a), q = pitch*DEG;
  const ax = .753 + .1457756*Math.cos(q) - .0640207653*Math.sin(q);
  const ay = .02073 + .1457756*Math.sin(q) + .0640207653*Math.cos(q);

  // Move the shoulders past the wrists as the elbows bend. Intersect
  // shoulder and ankle reach circles at the higher of the two hip positions.
  const sx = lerp(.094,-.131,a*(.48+.52*a));
  const sy = wy + Math.sqrt(reach(UA,FA,lerp(176,96,a))**2 - (wz-S[2])**2 - sx*sx);
  const dx = ax-sx, dy = ay-sy, d = Math.hypot(dx,dy);
  const u = (back*back+d*d-leg*leg)/(2*d), v = Math.sqrt(back*back-u*u);
  const tilt = Math.atan2(u*dy+v*dx,u*dx-v*dy)/DEG - restAngle;
  const pelvis = sub([sx,sy,S[2]],bodyX([0,0,0],hips(tilt)).shoulder('left'));
  const pose = {pelvis,tilt,ax,ay,pitch};
  poses.set(a,pose);
  return pose;
}

const hand = sign => ({
  mode:'free', frame:'world', wrist:[0,wy,sign*wz],
  finger:[-1,sign===1 ? 0 : -.004,-sign*.12], normal:[0,-1,0], relax:0,
  pole:[.4,.3,sign*.65], upperArmTwist:sign*9,
  elbowTwist:t => sign*lerp(29,66,depth(t)),
});
const foot = sign => ({
  mode:'free', frame:'world', ankle:t => [pikeAt(t).ax,pikeAt(t).ay,sign*az],
  rot:[[[1,0,0],t => pikeAt(t).pitch],[[0,1,0],-90]], pole:[.45,.16,sign*.085],
});
const motion = build(8,{
  pelvis:t => pikeAt(t).pelvis, hips:hips(t => pikeAt(t).tilt),
  hands:{left:hand(1),right:hand(-1)}, feet:{left:foot(1),right:foot(-1)},
  constraints:[], solve:{vars:[],reg:{}},
},{down,hinge:t => -pikeAt(t).pitch});

export default {
  ...old, id:'h-pike-pushup-r6', revisionOf:old.id, fps:30, alignBendPlanes:true,
  timeline:{duration:8,tracks:motion.tracks}, pose:{base:motion.base,deltas:motion.deltas},
  v6:{forefoot:{left:'hinge',right:'hinge'}},
  reviewed:false, releaseEligible:false,
};
