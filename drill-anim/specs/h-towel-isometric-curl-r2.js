// A static eight-second contraction. Keep the rolled towel, its turns
// around both shoes and the planted heels. Each free end follows the
// handle axis of the corresponding V5 grip.
import source from './h-towel-isometric-curl-rr1-kn1.js';
import { add, sub, mul, nrm, dot, cross, UA, FA, bodyX, sg } from './_fb4a-body.mjs';

const s = structuredClone(source);
s.id = 'h-towel-isometric-curl-r2';
s.revisionOf = source.id;
s.alignBendPlanes = true;
s.breath = 0;
s.reviewed = s.releaseEligible = false;
const base = s.pose.base;
base.pelvis[1] += s.timeline.tracks.kn1y[0][1];
s.timeline.tracks = { hold: source.timeline.tracks.hold };
s.pose.deltas = {};
const rig = bodyX(base.pelvis, base.hips);
const grasp = { cx: -.09564, cy: -.02992, r: .015, thumbXs: -.06, thumbLift: .006, dumbbell: false };
s.v5 = { grip: { ...grasp, side: 'right' }, grip2: { ...grasp, side: 'left' } };

for (const side of ['left', 'right']) {
  const g = sg(side), end = s.props[g > 0 ? 20 : 40];
  const shoulder = rig.shoulder(side);
  const arm = nrm([g * .07, -1, -.05]);
  const elbow = add(shoulder, mul(arm, UA));
  const direction = nrm([g * .07, 0, 1]);
  const forearm = nrm(sub(direction, mul(arm, dot(arm, direction))));
  const wrist = add(elbow, mul(forearm, FA));
  // Solve for the centre line through the curled fingers. In the hand
  // frame the grip is parallel to Z and the thumb is at the upper end.
  let z = nrm(sub(wrist, end.from)), x, y, center;
  for (let i = 0; i < 8; ++i) {
    x = mul(nrm(sub(forearm, mul(z, dot(forearm, z)))), g);
    y = cross(z, x);
    center = add(wrist, add(mul(x, -g * grasp.cx), mul(y, grasp.cy)));
    z = nrm(sub(center, end.from));
  }
  const orient = (a, b, c) => add(add(mul(x, g * a), mul(y, b)), mul(z, c));
  end.to = add(center, mul(z, .074));
  base.hands[side] = {
    mode: 'free', frame: 'world', relax: 0, wrist, pole: elbow,
    finger: orient(.98253144, .05483374, .17783482),
    normal: orient(.06068526, -.99777448, -.02762938),
  };
}
export default s;
