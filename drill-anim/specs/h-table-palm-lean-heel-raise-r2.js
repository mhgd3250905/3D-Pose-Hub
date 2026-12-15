// Hands remain on the original 76 cm table. Press over 1.5 s, hold
// for one second and rock back over two seconds.
import source from './h-table-palm-lean-heel-raise.js';
import { build, DEG } from './_home-armfix-r1.mjs';
import { REST, TH, SH, UA, FA, add, sub, mul, nrm, sg, cross, rotV, reach, lerp } from './_fb4a-body.mjs';

const { duration, tracks: { press } } = source.timeline;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const [desk] = source.props;
const width = .10, hipX = REST.hip('left')[0];
const wrist = [.19, desk.height + .0281, .318];
const torso = sub(REST.shoulder('left'), REST.hip('left'));
const arm = Math.sqrt(reach(UA, FA, 172) ** 2 - (wrist[0] - REST.shoulder('left')[0]) ** 2);

function sample([, u]) {
  // Keep the toe joint over a fixed point while the heels rise. The V6
  // forefoot bends independently, keeping the whole pad on the floor.
  const pitch = 30 * u, a = pitch * DEG;
  const pad = .02015 + .00048 * Math.sin(Math.PI * pitch / 62);
  const ankle = [width, pad + .0640208 * Math.cos(a) + .1457756 * Math.sin(a),
    -.37 + .1457756 * (1 - Math.cos(a)) + .0640208 * Math.sin(a)];
  const tilt = 34 + 4 * u;
  const leg = Math.sqrt(reach(TH, SH, lerp(173, 175, u)) ** 2 - (width - hipX) ** 2);
  const shoulder = rotV(torso, X, tilt);
  // In the sagittal plane intersect the ankle-centred leg circle with
  // the arm circle translated from shoulder space back to hip space.
  const [, dy, dz] = sub(sub(wrist, shoulder), ankle);
  const span = Math.hypot(dy, dz);
  const center = (leg * leg - arm * arm + span * span) / (2 * span);
  const height = Math.sqrt(leg * leg - center * center);
  const hip = [hipX, ankle[1] + (center * dy + height * dz) / span,
    ankle[2] + (center * dz - height * dy) / span];
  const pelvis = sub(hip, rotV(sub(REST.hip('left'), REST.pelvis), X, tilt));
  const knee = add(hip, nrm(cross(sub(ankle, hip), X)));
  return { ankle, pitch, pelvis, knee, tilt };
}

const poses = press.map(sample);
const at = t => poses[Math.round(t * 30) % poses.length];
const hands = {}, feet = {};
for (const side of ['left', 'right']) {
  const g = sg(side);
  const mirror = ([x, y, z]) => [g * x, y, z];
  // The V6 palms differ slightly. Align the heel of the hand, thumb
  // pad and little-finger side with the same horizontal surface.
  const orient = v => rotV(rotV(v, X, g > 0 ? 3.25 : 3.75), Z, g > 0 ? -10 : 9.75);
  hands[side] = {
    mode: 'free', frame: 'world', relax: 0,
    wrist: mirror(wrist), finger: orient([g * .05, 0, 1]), normal: orient([0, -1, 0]),
    pole: [g * .45, 1, -.032], elbowTwist: 20 * g,
  };
  feet[side] = {
    mode: 'free', frame: 'world', ankle: t => mirror(at(t).ankle),
    pole: t => mirror(at(t).knee), rot: [[X, t => at(t).pitch]],
  };
}
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips: { up: Y, front: Z, rot: [[X, t => at(t).tilt]] },
  chest: { waist: [] }, hands, feet,
  constraints: [], solve: { vars: [], reg: {} },
}, { press, hinge: t => -at(t).pitch });

export default {
  ...source, id: 'h-table-palm-lean-heel-raise-r2', revisionOf: source.id,
  alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'hinge', right: 'hinge' } },
  reviewed: false, releaseEligible: false,
};
