// Preserve the tucked right leg, including the fa1 ankle correction,
// the planted left foot, original chair and single 8-second repetition.
import previous from './h-chair-single-leg-hip-thrust-rr8-fa1.js';
import { keys } from './_home-armfix-r1.mjs';

const s = structuredClone(previous);
s.id = 'h-chair-single-leg-hip-thrust-r2';
s.revisionOf = previous.id;
s.alignBendPlanes = true;
const { base, deltas } = s.pose;

// Move the stance 35 mm away from the chair back. Keep the hands together
// above the chest so the elbows clear the side post during the entire lift.
base.pelvis[2] += .035;
deltas.up.pelvis[2] += .035;
base.feet.left.at[1] += .035;
const hand = sign => ({
  mode: 'free', frame: 'chest', relax: .2,
  wrist: [sign * .02935, 1.29, .225], finger: [0, .95, .72],
  normal: [-sign, 0, 0], poleUp: [sign * .35, 1, .15],
});
base.hands = { left: hand(1), right: hand(-1) };

// At first the back rests on the seat edge. As the trunk levels out the
// load moves onto the left shoulder blade. These three corrections in mm
// follow the V6 mesh at the seat edge, inner back and shoulder respectively.
// Smooth the transitions so the back does not jump between contact points.
const up = keys(s.timeline.tracks.up, s.timeline.duration);
const higher = (a, b) => (a + b + Math.hypot(a - b, 1)) / 2;
function heightCorrection(t) {
  const d = up(t);
  const edge = -2.91 - 19.16 * d;
  const back = -5.90 + 22.60 * (d - .5);
  const shoulder = -.23 + 36.35 * (d - .75);
  return (higher(higher(edge, back), shoulder) + .5) / 1000;
}
s.timeline.tracks.supportFix = s.timeline.tracks.supportFix.map(([t]) => [t, heightCorrection(t), 'linear']);
s.reviewed = false;
s.releaseEligible = false;
export default s;
