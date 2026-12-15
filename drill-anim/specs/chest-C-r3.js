import original from './chest-C-lfx2.js';
import { build, keys } from './_home-armfix-r1.mjs';
import { REST, UA, FA, add, sub, mul, nrm, cross, dot, lerp, midJoint, reach } from './_fb3h-body.mjs';

const desc = structuredClone(original.pose.base);
const press = keys(original.timeline.tracks.press, 8);
const end = add(REST.shoulder('right'), mul(nrm([0, -.06, 1]), reach(UA, FA, 168)));
// The handle follows the forearm through the entire press. Keep a small
// bend at full extension so the elbow plane never collapses at lockout.
function arm(side, t) {
  const h = original.pose.base.hands[side], g = side === 'right' ? -1 : 1;
  const wrist = g < 0 ? lerp(h.wrist, end, press(t)) : h.wrist;
  const poleUp = g < 0 ? lerp(h.poleUp, [-.6, -.8, 0], press(t)) : h.poleUp;
  const elbow = midJoint(REST.shoulder(side), wrist, UA, FA, poleUp);
  const x = mul(nrm(sub(wrist, elbow)), g);
  const y = nrm(sub(mul(h.normal, -1), mul(x, -dot(h.normal, x))));
  const z = cross(x, y);
  const apply = (a,b,c) => add(add(mul(x,a*g),mul(y,b)),mul(z,c));
  return { wrist, poleUp, finger: apply(.98253144,.05483374,.17783482),
    normal: apply(.06068526,-.99777448,-.02762938) };
}
Object.assign(desc.hands.left, arm('left', 0));
for (const key of ['wrist', 'poleUp', 'finger', 'normal']) desc.hands.right[key] = t => arm('right', t)[key];
desc.hands.right.elbowTwist = 55;
const {base, deltas, tracks} = build(8, desc, {press});
export default { ...original, id: 'chest-C-r3', revisionOf: original.id,
  pose: {base, deltas}, timeline: {duration: 8, tracks} };
