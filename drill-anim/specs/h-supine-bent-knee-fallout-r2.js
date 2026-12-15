// Supine bent-knee fallout: one 10-second pair, right side first.
import source from './h-supine-bent-knee-fallout.js';
import { build, keys, rot, norm, sub, DEG } from './_home-armfix-r1.mjs';

const s = structuredClone(source);
s.id = 'h-supine-bent-knee-fallout-r2';
s.revisionOf = source.id;
s.reviewed = false;
s.releaseEligible = false;
s.alignBendPlanes = true;
const base = s.pose.base;
const duration = s.timeline.duration;
const pulse = keys([[0,0], [.5,0], [2,1], [3,1], [4.5,0]], duration);

// The V6 hip blend rises slightly as the thigh opens. Settle the whole
// pelvis a few millimetres to keep the opposite side down. No hip roll.
const settle = t => Math.max(pulse(t), pulse(t-5));
base.pelvis[1] = t => .11625 - .0032*settle(t);
base.chest.waist[0][1] = t => .4 - .37*settle(t);
s.v5 = { headFlexDeg: -12.86 };

// The rolling contact moves from tread to sidewall on the V6 shoe.
// Integrate ankle height over roll to keep the outside edge from sliding.
const roll = 42, toe = 15, floor = .00025;
const bevel = Math.atan2(.0837 - .0818, .0634 - .0594);
const arc = (a,h,w) => h*Math.sin(a) + w*(1-Math.cos(a));
const offset = arc(bevel,.0837,.0594) - arc(bevel,.0818,.0634);
for (const side of ['left','right']) {
  const sign = side === 'left' ? -1 : 1;
  const hand = base.hands[side];
  hand.clear = sign < 0 ? .00485 : .00405;
  hand.at = [.0617, sign*.274];
  hand.upperArmTwist = sign*41;
  hand.elbowTwist = -sign*10;
  const open = t => pulse(t - (sign < 0 ? 5 : 0));
  const at = t => {
    const a = open(t)*roll*DEG;
    const shift = a <= bevel ? arc(a,.0837,.0594) : arc(a,.0818,.0634) + offset;
    return [.47 - Math.sin(toe*DEG)*shift, sign*(.104 + Math.cos(toe*DEG)*shift)];
  };
  // Recompute the hip-to-ankle axis as the shoe rolls, then revolve the
  // knee pole by 50 degrees about that axis, away from the midline.
  const pole = t => {
    const a = open(t)*roll*DEG;
    const hip = [.047591, base.pelvis[1](t) - .004532, sign*.081543];
    const [x,z] = at(t);
    const [h,w] = a <= bevel ? [.0837,.0594] : [.0818,.0634];
    const axis = norm(sub([x, h*Math.cos(a) + w*Math.sin(a) + floor, z], hip));
    const up = norm(sub([0,1,0], axis.map(v => v*axis[1])));
    return rot(up, axis, sign*50*open(t)).map((v,k) => hip[k] + .8*v);
  };
  base.feet[side] = {
    mode:'floor', at, floor, heading:90-sign*toe, pitch:0,
    roll:t => sign*roll*open(t), pole,
  };
}
const controls = build(duration, base, { open: s.timeline.tracks.open });
s.pose = { base:controls.base, deltas:controls.deltas };
s.timeline.tracks = controls.tracks;
export default s;
