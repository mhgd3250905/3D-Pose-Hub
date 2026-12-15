// Slide both heels on one plane with a small, constant knee bend.
// Roll each leg segment into the plane defined by the leg and world up.
import old from './n-passive-middle-split.js';
import { build, DEG, keys, lerp } from './_home-armfix-r1.mjs';
import { add, sub, mul, dot, cross, nrm, bodyX, rotV, midJoint, TH, SH, reach, sg } from './_fb4a-body.mjs';

const { duration } = old.timeline;
const opening = keys([[0, 0], [.27, 0], [1.93, 1], [3.47, 1], [5.13, 0]], duration);
const pitch = t => lerp(17, 24, opening(t));
const pelvis = t => [0, lerp(.19, .155, opening(t)), .036 * opening(t)];
const X = [1,0,0], Y = [0,1,0];
const hips = a => ({ up: Y, front: [0,0,1], rot: [[X,a]] });
const heading = t => lerp(52,76,opening(t));
const length = reach(TH,SH,174);

function leg(side) {
  const sign = sg(side);
  function at(t) {
    const hip = bodyX(pelvis(t), hips(pitch(t))).hip(side);
    const y = .06375 - hip[1], r = Math.sqrt(length ** 2 - y ** 2);
    const a = sign * heading(t) * DEG;
    const ankle = add(hip,[r*Math.sin(a), y, r*Math.cos(a)]);
    const pole = add(hip,Y);
    const knee = midJoint(hip,ankle,TH,SH,pole);
    const thigh = nrm(sub(knee,hip)), shin = nrm(sub(ankle,knee));
    const normal = nrm(cross(thigh,shin));
    // R3 thigh and shin bind directions include different forward offsets.
    function roll(v,bind) {
      const from = rotV(nrm(bind),X,pitch(t));
      const u = cross(from,v), w = cross(u,X);
      const lateral = add(add(X,w),mul(cross(u,w),1/(1+dot(from,v))));
      return Math.atan2(dot(cross(lateral,normal),v),dot(lateral,normal))/DEG;
    }
    return { ankle, pole, thigh: roll(thigh,[sign*.001029,-.999995,.002965]),
      shin: roll(shin,[sign*.002093,-.998097,-.061633]) };
  }
  return {
    mode: 'free', frame: 'world', ankle: t => at(t).ankle, pole: t => at(t).pole,
    rot: [[X,-78],[Y,t => sign*heading(t)]],
    thighTwist: t => at(t).thigh, kneeTwist: t => at(t).shin,
  };
}
function hand(sign) {
  return {
    mode: 'free', frame: 'world', wrist: [sign*.16,sign > 0 ? .02975 : .029,.35],
    normal: [0,-1,0], finger: [sign*.25,0,1], pole: [sign*.22,.7,-.35], relax: 0,
    elbowTwist: t => -sign * lerp(2,19,opening(t)),
  };
}
const motion = build(duration, {
  pelvis, hips: hips(pitch),
  chest: { waist: [[X,36]] },
  hands: { left: hand(1), right: hand(-1) },
  feet: { left: leg('left'), right: leg('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { opening });
export default {
  ...old, id: 'n-passive-middle-split-r2', revisionOf: old.id,
  pose: { base: motion.base, deltas: motion.deltas },
  timeline: { duration, tracks: motion.tracks },
  reviewed: false, releaseEligible: false,
};
