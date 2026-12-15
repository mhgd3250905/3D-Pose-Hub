// Keep the published two 4 s repetitions and beginner lean. Drive the
// scapula offsets inside the arm solve so the extended wrists stay reachable.
import source from './t-pseudo-planche-pushup.js';
import { build, DEG } from './_home-armfix-r1.mjs';

const s = structuredClone(source);
s.id = 't-pseudo-planche-pushup-r2';
s.revisionOf = source.id;
s.alignBendPlanes = true;
s.solveShoulders = true;
s.reviewed = false;
s.releaseEligible = false;

const { base, deltas } = s.pose;
const { down } = source.timeline.tracks;
const roll = t => 76.2 + 13.8*down[Math.round(t*s.fps) % down.length][1];
// Keep the V6 toe segment planted at 54 degrees. Rotate the rest of
// the shoe around that joint, using its bind offset from the ankle.
const tip = t => 54 - roll(t);
function ankle(t) {
  const a = roll(t)*DEG;
  return [
    1.1515 - .06402077*Math.sin(a) + .1457756*Math.cos(a),
    .07568 + .06402077*Math.cos(a) + .1457756*Math.sin(a),
  ];
}

const feet = {};
deltas.down.hands = {};
for (const [side,g] of [['left',1],['right',-1]]) {
  // Fingers point out and 10 degrees toward the feet. Let the forearm
  // turn with the descending elbow instead of twisting the planted hand.
  base.hands[side] = {
    mode:'fingertips', at:[0,g*.21], floor:0, clear:.0047,
    finger:[.18,0,g], normal:[0,-1,0], pole:[.55,.26,g*.27],
    elbowTwist:-g*40,
  };
  deltas.down.hands[side] = { elbowTwist:-g*17 };
  feet[side] = {
    mode:'free', frame:'world', ankle:t=>[...ankle(t),g*.1],
    rot:[[[1,0,0],roll],[[0,1,0],-90]],
  };
}
for (const c of base.constraints) {
  if (c.type !== 'reach') continue;
  c.angle = 176.5;
  if (c.limb.endsWith('Leg')) c.weight = 8;
}
base.solve.reg = { px:.01, py:.01, h0:.0001 };
const motion = build(s.timeline.duration,{feet},{tip});
base.feet = motion.base.feet;
delete deltas.down.feet;
Object.assign(deltas,motion.deltas);
Object.assign(s.timeline.tracks,motion.tracks);
s.v6 = { forefoot:{left:'tip',right:'tip'} };
s.props[0].size = [1.93,.80,.006]; // Include both palms and fingertips.
export default s;
