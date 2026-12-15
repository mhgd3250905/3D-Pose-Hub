import source from './h-step-down-heel-tap.js';
import { build, keys, DEG, armDir, armWrist, sg } from './_home-armfix-r1.mjs';

const { duration } = source.timeline;
const height = source.props[0].size[1];
const down = keys([[0,0],[.4,0],[2,1],[2.35,1],[3.65,0]],4);
// Keep the two four-second cycles. The support knee still pauses at
// depth, but the free heel only skims the ground at frames 65 and 185.
const rebound = keys([[0,0],[1.5,0],[2,.0045],[65/30,0],[2.35,.0045],[2.85,0]],4);
const feet = {
  left: {
    mode:'floor', at:[.13,0], floor:height+.0002, heading:4, pitch:0,
    // Ease the knee toward the turned-out toe line during the descent.
    pole:t=>[.072+.075*down(t)/(down(t)+.25),.65,.62],
  },
  right: {
    mode:'floor', at:[-.056,.11], floor:.0002, heading:0,
    pitch:t=>-8-8*down(t), lift:t=>(height+.022)*(1-down(t)**1.7)+rebound(t),
    pole:[-.144,.60,.8],
  },
};
function hand(side) {
  const angle = t=>16+52*down(t), g=sg(side);
  return {
    mode:'free', frame:'chest',
    wrist:t=>armWrist(side,angle(t),14,.477),
    finger:t=>armDir(side,angle(t)+11,19), normal:[-g,0,0],
    poleUp:t=>[.34*g,1.36-Math.sin(angle(t)*DEG),-Math.cos(angle(t)*DEG)],
    elbowTwist:-g*20,
  };
}
const motion = build(duration,{
  pelvis:t=>[.080+.01*down(t),.99,-.02-.085*down(t)],
  hips:{up:[0,1,0],front:[0,0,1],rot:[[[1,0,0],t=>4+19*down(t)]]},
  // A small trunk lean centers the chest over the tread without a hip drop.
  chest:{waist:[[[0,0,1],t=>-8+2*down(t)]]},
  hands:{left:hand('left'),right:hand('right')}, feet,
  constraints:[{type:'reach',limb:'leftLeg',angle:t=>166-67*down(t),weight:8}],
  solve:{vars:['py'],reg:{py:.015}},
},{down});
export default {
  ...source, id:'h-step-down-heel-tap-r2', revisionOf:source.id,
  alignBendPlanes:true, breath:0,
  timeline:{duration,tracks:motion.tracks},
  pose:{base:motion.base,deltas:motion.deltas},
  stillAt:65/30, keyFrames:[0,.4,1.15,2,65/30,2.35,3,3.65],
  reviewed:false, releaseEligible:false,
};
