// Two rightward steps and two leftward steps, each followed by the other foot.
import source from './h-lateral-squat-walk.js';
import { build, keys, REST, TH, SH, sg, armDir, sub, rot } from './_home-armfix-r1.mjs';

const s = structuredClone(source);
s.id = 'h-lateral-squat-walk-r2';
s.revisionOf = source.id;
s.alignBendPlanes = true;
s.reviewed = false;
s.releaseEligible = false;

const { duration } = s.timeline;
const stride = .18, half = .101, inset = .039, floor = .00025;
const order = ['right','left','right','left','left','right','left','right'];
const stance = { left:half, right:-half };
const shifts = [[0,0]], leans = [[0,0]], steps = [];
for (const [i,side] of order.entries()) {
  const support = side === 'left' ? 'right' : 'left';
  const from = 12+i*30, direction = i < 4 ? -1 : 1;
  // Start transferring weight as the leading foot approaches the floor.
  // A small trunk lean brings the chest over the supporting shoe.
  const loadAt = (from + (i%2 ? 8 : 4)) / s.fps;
  shifts.push([loadAt, stance[support] - sg(support)*inset]);
  leans.push([loadAt, -sg(support)*5]);
  steps.push({side,from,direction});
  stance[side] += direction*stride;
  if (i === 3) {
    const mid = (from+21)/s.fps;
    shifts.push([mid, (stance.left+stance.right)/2]);
    leans.push([mid,0]);
  }
}

const center = keys(shifts,duration);
function footAt(side,t) {
  let x = sg(side)*half, h = 0;
  for (const step of steps) {
    if (side !== step.side) continue;
    const u = Math.max(0,Math.min(1,(t*s.fps-step.from)/12));
    x += step.direction*stride*(1-Math.cos(Math.PI*u))/2;
    h += .055*Math.sin(Math.PI*u)**2;
  }
  return [x,h];
}

const base = s.pose.base;
const hipY = .768, hipZ = -.077; // Original half-squat height and hip setback.
base.pelvis = t => [center(t),hipY,hipZ];
base.chest = { body:[[[0,0,1],keys(leans,duration)]] };
for (const side of ['left','right']) {
  const sign = sg(side);
  Object.assign(base.hands[side], {
    finger:armDir(side,94.5,-8), elbowTwist:-sign*40, upperArmTwist:-sign*15,
  });
  const hip = rot(sub(REST.hip(side),REST.pelvis),...base.hips.rot[0]);
  // Keep the stance knee close to the shoe line. Allow a small part
  // of the lateral reach at the knee, then solve the forward bend from
  // both bone lengths in the sagittal plane at that lateral position.
  const pole = t => {
    const [x,h] = footAt(side,t), y = .084021 + floor + h;
    const dx = center(t)+hip[0]-x, dy = hipY+hip[1]-y, dz = hipZ+hip[2];
    const e = dx*.16, l = Math.hypot(dy,dz);
    const p = (dx*dx+l*l+SH*SH-TH*TH-2*dx*e)/(2*l);
    const r = Math.sqrt(SH*SH-e*e-p*p);
    return [x+e, y+(dy*p-dz*r)/l, (dz*p+dy*r)/l];
  };
  base.feet[side] = {
    mode:'floor', floor, at:t=>[footAt(side,t)[0],0], lift:t=>footAt(side,t)[1],
    pitch:0, heading:0, pole,
  };
}
const motion = build(duration,base,{effort:s.timeline.tracks.effort});
s.pose = {base:motion.base,deltas:motion.deltas};
s.timeline.tracks = motion.tracks;
export default s;
