// One vertical dumbbell, supported from below by both palms. Keep the
// published two repetitions, with a 0.4 s hold in each deep squat.
import original from './h-db-sumo-squat.js';
import { build, DEG, sg } from './_home-armfix-r1.mjs';
import { REST, TH, SH, add, sub, mul, nrm, dot, cross, rotV, reach, bodyX } from './_fb4a-body.mjs';

const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
// At the bottom the knee is directly above the shoe centreline. Solve
// for its forward reach with the thigh level and both heels grounded.
const width = .310, yaw = 38, back = -.14;
const forward = rotV(Z, Y, yaw), lateral = rotV(X, Y, yaw);
const ankle = [width, .084171, 0], hipX = REST.hip('left')[0];
const diff = sub([width, 0, 0], [hipX, 0, back]);
const toeReach = Math.sqrt(TH ** 2 - dot(diff, lateral) ** 2) - dot(diff, forward);
const low = Math.sqrt((width - hipX) ** 2 + back ** 2 + SH ** 2 - toeReach ** 2);
const bottom = Math.acos((TH ** 2 + SH ** 2 - low ** 2) / (2 * TH * SH)) / DEG;
const top = 169;
function sample(u) {
  const lean = 1 + 11 * u, z = -.01 + (back + .01) * u;
  const L = reach(TH, SH, top + (bottom - top) * u);
  const hip = [hipX, ankle[1] + Math.sqrt(L ** 2 - (width - hipX) ** 2 - z ** 2), z];
  const offset = rotV(sub(REST.hip('left'), REST.pelvis), X, lean);
  const pelvis = sub(hip, offset);
  const axis = nrm(sub(ankle, hip));
  // Track the outward-facing foot. Gradually steer the bend plane to
  // the exact bottom target as the standing leg bends.
  const normal = nrm(cross(axis, lateral));
  const along = (TH ** 2 - SH ** 2 + L ** 2) / (2 * L);
  const center = add(hip, mul(axis, along));
  const bottomKnee = add(ankle, add(mul(forward, toeReach), mul(Y, Math.sqrt(SH ** 2 - toeReach ** 2))));
  const guide = nrm(sub(bottomKnee, center));
  const pole = add(hip, add(mul(normal, 1 - u), mul(guide, u)));
  const B = bodyX(pelvis, { up: Y, front: Z, rot: [[X, lean]] });
  return { pelvis, lean, pole, shoulder: B.shoulder('left') };
}

const { duration, tracks: { squat } } = original.timeline;
const poses = squat.map(([, u]) => sample(u));
const at = t => poses[Math.round(t * 30) % poses.length];
const foot = side => ({
  mode: 'floor', at: [sg(side) * width, 0], heading: sg(side) * yaw, pitch: 0, lift: .00015,
  pole: t => {
    const [x, y, z] = at(t).pole;
    return [sg(side) * x, y, z];
  },
});

// The shoulders and the load move together. Soft elbows put the forearms
// under the plate and share the roll instead of bending the wrists sharply.
const hand = side => {
  const g = sg(side);
  return {
    mode: 'free', frame: 'world',
    wrist: t => [.089 * g, at(t).shoulder[1] - .365, at(t).shoulder[2] + .178],
    pole: t => [g * (at(t).shoulder[0] + .60), at(t).shoulder[1] - .30, at(t).shoulder[2] - .70],
    elbowTwist: -74 * g,
    finger: [-.12 * g, .06, 1], normal: [0, 1, -.25],
  };
};
const motion = build(duration, {
  pelvis: t => at(t).pelvis,
  hips: { up: Y, front: Z, rot: [[X, t => at(t).lean]] },
  chest: { waist: [] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { squat });

// Right-hand local transform of the vertical bell. World centre is 61 mm
// below and 70 mm ahead of the wrist midpoint. Plate underside is 81 mm
// above the centre, with the 32 mm shaft between the palms.
const bell = {
  ...original.props[0],
  offset: [-.0855745623, .0704281753, -.0652599909],
  rot: [[[.4650992198, -.5299327989, -.7091219531], 114.91429349]],
};
export default {
  ...original, id: 'h-db-sumo-squat-r2', revisionOf: original.id, breath: 0,
  alignBendPlanes: true, props: [bell],
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  reviewed: false, releaseEligible: false,
};
