import source from './h-seated-reachback.js';
import { build, keys } from './_home-armfix-r1.mjs';

const s = structuredClone(source);
s.id = 'h-seated-reachback-r2';
s.revisionOf = source.id;
s.fps = 30;
s.alignBendPlanes = true;
s.reviewed = false;
s.releaseEligible = false;
s.breath = 0;
// Preserve the published 15 cm slide and 2.2 s pause. The small
// chest opening happens during that pause without moving the hands.
const { duration, tracks:{slide} } = s.timeline;
const move = t => slide[Math.round(t*s.fps)%slide.length][1];
const open = keys([[0,0],[3,0],[4.1,1],[5.2,0]],duration);
const base = s.pose.base;
// Account for the change in the V6 glute surface as the knees bend.
base.pelvis = t => [0,.14760-.00028*move(t)+.00074*open(t),.15*move(t)];
base.chest = {waist:[[[1,0,0],t=>-5*move(t)-5*open(t)]]};
s.v5 = {headFlexDeg:15};
for(const [side,g] of [['left',1],['right',-1]]) {
  base.hands[side] = {
    mode:'fingertips', at:[g*.19,-.33], floor:0, clear:.0047,
    finger:[g*.15,0,-1], normal:[0,-1,0], pole:[g*.04,.2,-.41],
    elbowTwist:-g*48, upperArmTwist:-g*8,
  };
  // Allow both knees to pass beside the trunk, over the turned-out shoes.
  base.feet[side] = {
    mode:'floor', at:[g*.263,.488], floor:.0002, pitch:0, heading:g*13,
    pole:[g*.278,.7,.34],
  };
}
const motion = build(duration,base,{slide});
s.pose={base:motion.base,deltas:motion.deltas};
s.timeline.tracks=motion.tracks;
s.props[0].size = [.82,1.6,.006];
s.camera = { ...s.camera, k:.9, drift:0 };
s.stillAt = 4.1;
s.keyFrames = [.2,1.7,3,4.1,5.2,6.4,7.8];
export default s;
