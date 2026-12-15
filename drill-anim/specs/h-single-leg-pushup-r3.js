// Keep the original two four-second repetitions and change feet at full height.
import old from './h-single-leg-pushup-r2.js';
import { depth } from './_pushup-advanced-r1.mjs';
import { build, keys, DEG } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH, UA, FA, sub, lerp } from './_fb4a-body.mjs';

const lift = keys([[0,0],[0.32,1],[3.55,1],[3.94,0]],4);
const leftLift = t => t < 4 ? lift(t) : 0;
const rightLift = t => t < 4 ? 0 : lift(t);
const hips = tilt => ({up:[-1,0,0], front:[0,-1,0], rot:[[[0,0,1],tilt]]});
const rest = bodyX([0,0,0],hips(0));
const H = rest.hip('left'), S = rest.shoulder('left'), trunk = sub(H,S);
const restAngle = Math.atan2(trunk[1],trunk[0]) / DEG;
const wx = 0.034, wy = 0.02978, wz = 0.217, az = 0.09;
const leg = Math.sqrt(reach(TH,SH,175)**2 - (az-H[2])**2);
const plank = Math.hypot(trunk[0],trunk[1]) + leg;

const poses = new Map();
function plankAt(t) {
  const a = depth(t);
  if (poses.has(a)) return poses.get(a);

  // Keep the V6 toe hinge planted and roll the ankle around it.
  const pitch = lerp(58,78,a), q = pitch*DEG;
  const ax = 1.223 + 0.1457756*Math.cos(q) - 0.0640207653*Math.sin(q);
  const ay = 0.02032 + 0.1457756*Math.sin(q) + 0.0640207653*Math.cos(q);

  // Intersect the wrist and ankle reach circles in side view. This keeps the
  // shoulders, hips and supporting ankle in line without twisting the pelvis.
  const dx = ax-wx, dy = ay-wy, d = Math.hypot(dx,dy);
  const armSq = reach(UA,FA,lerp(175,61,a))**2 - (wz-S[2])**2;
  const u = (armSq+d*d-plank*plank)/(2*d), v = Math.sqrt(armSq-u*u);
  const shoulder = [wx+(u*dx-v*dy)/d,wy+(u*dy+v*dx)/d,S[2]];
  const tilt = Math.atan2(ay-shoulder[1],ax-shoulder[0])/DEG - restAngle;
  const pelvis = sub(shoulder,bodyX([0,0,0],hips(tilt)).shoulder('left'));
  const hip = bodyX(pelvis,hips(tilt)).hip('left');
  const pose = {pelvis,hip,tilt,pitch,ay};
  poses.set(a,pose);
  return pose;
}

const hand = sign => ({
  mode:'free', frame:'world', wrist:[wx,wy,sign*wz],
  finger:[-1,sign===1 ? 0 : -0.004,sign*0.12], normal:[0,-1,0], relax:0,
  pole:[0.42,0.3,sign*0.52], upperArmTwist:sign*9, elbowTwist:sign*37,
});
const foot = (sign,raised) => ({
  mode:'free', frame:'world',
  ankle:t => {
    const {hip,ay} = plankAt(t);
    // Ankle lift includes the depth of the relaxed shoe. Keep a constant
    // hip-to-ankle reach even while changing support.
    const y = ay + 0.157*raised(t);
    return [hip[0]+Math.sqrt(leg*leg-(y-hip[1])**2),y,sign*az];
  },
  rot:[[[1,0,0],t => plankAt(t).pitch + 8*raised(t)],[[0,1,0],-90]],
  pole:[0.79,-0.3,sign*0.085],
});
const hinge = raised => t => -plankAt(t).pitch + 56*raised(t);
const motion = build(8,{
  pelvis:t => plankAt(t).pelvis, hips:hips(t => plankAt(t).tilt),
  hands:{left:hand(1),right:hand(-1)}, feet:{left:foot(1,leftLift),right:foot(-1,rightLift)},
  constraints:[], solve:{vars:[],reg:{}},
},{down:depth,leftLift,rightLift,hingeL:hinge(leftLift),hingeR:hinge(rightLift)});

export default {
  ...old, id:'h-single-leg-pushup-r3', revisionOf:old.id, alignBendPlanes:true,
  timeline:{duration:8,tracks:motion.tracks}, pose:{base:motion.base,deltas:motion.deltas},
  v6:{forefoot:{left:'hingeL',right:'hingeR'}},
  reviewed:false, releaseEligible:false,
};
