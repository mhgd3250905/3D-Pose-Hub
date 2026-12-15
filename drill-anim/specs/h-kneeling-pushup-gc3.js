// Preserve the two eight-second-cycle push-ups and their original pauses.
import old from './h-kneeling-pushup-gc2.js';
import { build, DEG } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH, UA, FA, add, sub, rotV, lerp } from './_fb4a-body.mjs';

const hips = tilt => ({up:[-1,0,0], front:[0,-1,0], rot:[[[0,0,1],tilt]]});
const rest = bodyX([0,0,0],hips(0));
const H = rest.hip('left'), S = rest.shoulder('left');
const trunk = sub(H,S);
const wx = .010, wy = .02978, wz = .23, az = .085;
const thigh = Math.sqrt(TH**2 - (az-H[2])**2);
// The neutral head-to-hip line is 1.65° above the shoulder-to-hip line.
const heading = Math.atan2(trunk[1],trunk[0])/DEG + 1.65;
const straight = add(trunk,rotV([thigh,0,0],[0,0,1],heading));
const plank = Math.hypot(straight[0],straight[1]);
const startAngle = Math.atan2(straight[1],straight[0])/DEG;

// The V6 forefoot stays flat while the heel is lifted. Fix both ankles in space.
const pitch = 78;
const ay = .02032 + .1457756*Math.sin(pitch*DEG) + .0640207653*Math.cos(pitch*DEG);
const ax = .81 + Math.sqrt(SH**2-(ay-.0547)**2);
const { down } = old.timeline.tracks;
const poses = new Map();
function plankAt(t) {
  const a = down[Math.round(t*old.fps)%down.length][1];
  if (poses.has(a)) return poses.get(a);

  // The contact point rolls along the V6 kneecap. The knee center follows the
  // shin arc around the fixed ankle so the skin stays on top of the mat.
  const y = .0534 - .0009*a + .0034*Math.max(0,(a-.46)/.54)**1.25;
  const x = ax - Math.sqrt(SH**2-(ay-y)**2);

  // Intersect the elbow reach circle with the rigid shoulder-to-knee arc.
  const dx = x-wx, dy = y-wy, d = Math.hypot(dx,dy);
  const armSq = reach(UA,FA,lerp(175,64,a))**2 - (wz-S[2])**2;
  const u = (armSq+d*d-plank*plank)/(2*d), v = Math.sqrt(armSq-u*u);
  const shoulder = [wx+(u*dx-v*dy)/d,wy+(u*dy+v*dx)/d,S[2]];
  const tilt = Math.atan2(y-shoulder[1],x-shoulder[0])/DEG - startAngle;
  const pelvis = sub(shoulder,bodyX([0,0,0],hips(tilt)).shoulder('left'));
  const pose = {pelvis,tilt};
  poses.set(a,pose);
  return pose;
}

const hand = sign => ({
  mode:'free', frame:'world', wrist:[wx,wy,sign*wz],
  finger:[-1,sign===1 ? 0 : -.004,sign*.02], normal:[0,-1,0], relax:0,
  pole:[.42,.3,sign*.47], upperArmTwist:sign*9, elbowTwist:sign*49,
});
const foot = sign => ({
  mode:'free', frame:'world', ankle:[ax,ay,sign*az],
  rot:[[[1,0,0],pitch],[[0,1,0],-90]], pole:[.81,.0547,sign*az],
});
const motion = build(8,{
  pelvis:t => plankAt(t).pelvis, hips:hips(t => plankAt(t).tilt),
  hands:{left:hand(1),right:hand(-1)}, feet:{left:foot(1),right:foot(-1)},
  constraints:[], solve:{vars:[],reg:{}},
},{down,hinge:()=>-pitch});

export default {
  ...old, id:'h-kneeling-pushup-gc3', revisionOf:old.id, alignBendPlanes:true,
  timeline:{duration:8,tracks:motion.tracks}, pose:{base:motion.base,deltas:motion.deltas},
  v6:{forefoot:{left:'hinge',right:'hinge'}},
  reviewed:false, releaseEligible:false,
};
