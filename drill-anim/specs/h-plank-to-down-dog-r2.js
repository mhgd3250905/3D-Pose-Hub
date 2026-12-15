import old from './h-plank-to-down-dog.js';
import { build, DEG } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH, UA, FA, sub, lerp } from './_fb4a-body.mjs';

const hips = tilt => ({ up:[-1,0,0], front:[0,-1,0], rot:[[[0,0,1],tilt]] });
const rest = bodyX([0,0,0],hips(0));
const H = rest.hip('left'), S = rest.shoulder('left'), trunk = sub(H,S);
const restAngle = Math.atan2(trunk[1],trunk[0]);
const wz = .192, wy = .02978, az = .09;
const arm = Math.sqrt(reach(UA,FA,176)**2 - (wz-S[2])**2);
const leg = Math.sqrt(reach(TH,SH,174)**2 - (az-H[2])**2);
const back = Math.hypot(trunk[0],trunk[1]);
const {dog} = old.timeline.tracks;
const depth = t => dog[Math.round(t*30)%dog.length][1];
const poses = new Map();
function poseAt(t) {
  const a = depth(t);
  if (poses.has(a)) return poses.get(a);
  // Roll the ankle about the fixed forefoot, holding the toe pad level.
  const pitch = lerp(56,30,a), q = pitch*DEG;
  const ax = 1.202 + .1457756*Math.cos(q) - .0640207653*Math.sin(q);
  const ay = .02073 + .1457756*Math.sin(q) + .0640207653*Math.cos(q);

  // Fold the shoulder-hip-ankle triangle around the hip. Locate its
  // shoulder by intersecting the arm and shoulder-to-ankle reach circles.
  const fold = a*83.9*DEG, x = back+leg*Math.cos(fold), y = leg*Math.sin(fold);
  const d = Math.hypot(ax,ay-wy);
  const u = (arm*arm+d*d-x*x-y*y)/(2*d), v = Math.sqrt(arm*arm-u*u);
  const sx = (u*ax-v*(ay-wy))/d, sy = wy+(u*(ay-wy)+v*ax)/d;
  const tilt = (Math.atan2(ay-sy,ax-sx)+Math.atan2(y,x)-restAngle)/DEG;
  const pelvis = sub([sx,sy,S[2]],bodyX([0,0,0],hips(tilt)).shoulder('left'));
  const pose = {pelvis,tilt,ax,ay,pitch};
  poses.set(a,pose);
  return pose;
}

const hand = sign => ({
  mode:'free', frame:'world', wrist:[0,wy,sign*wz],
  finger:[-1,sign===1 ? 0 : -.004,-sign*.12], normal:[0,-1,0], relax:0,
  pole:[.4,.3,sign*.65], upperArmTwist:sign*9,
  elbowTwist:t => sign*lerp(34,3,depth(t)**2.4),
});
const foot = sign => ({
  mode:'free', frame:'world', ankle:t => [poseAt(t).ax,poseAt(t).ay,sign*az],
  rot:[[[1,0,0],t => poseAt(t).pitch],[[0,1,0],-90]], pole:[.45,.16,sign*.085],
});
const motion = build(6,{
  pelvis:t => poseAt(t).pelvis, hips:hips(t => poseAt(t).tilt),
  hands:{left:hand(1),right:hand(-1)}, feet:{left:foot(1),right:foot(-1)},
  constraints:[], solve:{vars:[],reg:{}},
},{dog,hinge:t => -poseAt(t).pitch});

export default {
  ...old, id:'h-plank-to-down-dog-r2', revisionOf:old.id, alignBendPlanes:true,
  timeline:{duration:6,tracks:motion.tracks}, pose:{base:motion.base,deltas:motion.deltas},
  v6:{forefoot:{left:'hinge',right:'hinge'}},
  reviewed:false, releaseEligible:false,
};


