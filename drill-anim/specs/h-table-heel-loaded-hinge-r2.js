// Left heel on the table, left hand loaded. Keep both V5 shoe anchors,
// the original table, grip and dumbbell, and the 3 + 1 + 2 second cycle.
import old from './h-table-heel-loaded-hinge.js';
import { build, keys } from './_home-armfix-r1.mjs';
import { add, sub, bodyX, reach, rotV, TH, SH, UA, FA } from './_fb4a-body.mjs';

const x = [1, 0, 0], up = [0, 1, 0], front = [0, 0, 1];
const depth = keys([[0, 0], [3, 1], [4, 1]], 6);
const lean = t => 5 + 40 * depth(t), turn = t => -6 - 17 * depth(t);
const hips = (pitch, yaw) => ({ up, front, rot: [[x, pitch], [up, yaw]] });
const poseAt = t => hips(lean(t), turn(t));
const heel = [.146, .574410, .750], stance = [-.121, .084021, -.107];

// The torso turns with the pelvis. For each knee angle the pelvis lies
// on a sphere about the corresponding ankle minus the posed hip offset.
// Take the upper intersection of both arcs at the chosen lateral offset.
function pelvis(t) {
  const frame = bodyX([0, 0, 0], poseAt(t));
  const a = sub(heel, frame.hip('left')), b = sub(stance, frame.hip('right'));
  const px = -.065;
  const l = reach(TH, SH, 169 + 7 * depth(t)) ** 2 - (a[0] - px) ** 2;
  const r = reach(TH, SH, 169 - 15 * depth(t)) ** 2 - (b[0] - px) ** 2;
  const dy = a[1] - b[1], dz = a[2] - b[2], d = Math.hypot(dy, dz);
  const u = (r - l + d * d) / (2 * d), v = Math.sqrt(r - u * u);
  return [px, b[1] + (u * dy + v * dz) / d, b[2] + (u * dz - v * dy) / d];
}

// Local hand Z is the shaft. Keep it horizontal and guide its centre
// just in front of the standing leg, leaving clearance for the rear plate.
const shoulder = t => bodyX(pelvis(t), poseAt(t)).shoulder('left');
const grip = v => rotV(rotV(v, front, -109), up, 26);
const offset = grip(old.props[1].offset);
const finger = grip([.98253144, .05483374, .17783482]);
const normal = grip([.06068526, -.99777448, -.02762938]);
function wrist(t) {
  const s = shoulder(t), dx = -.116 - s[0] - offset[0];
  const dz = .188 - .215 * depth(t) - offset[2];
  return add(s, [dx, -Math.sqrt(reach(UA, FA, 171) ** 2 - dx ** 2 - dz ** 2), dz]);
}

const g = build(6, {
  pelvis, hips: hips(lean, turn),
  hands: {
    left: {
      mode: 'free', frame: 'world', relax: 0, wrist, finger, normal, elbowTwist: -27,
      pole: t => add(shoulder(t), [.24, 0, -.82]),
    },
    right: {
      mode: 'free', frame: 'hips', relax: 0, palmAt: [t => -.1595 + .0019 * depth(t), .958, -.032],
      finger: [0, -.86, .51], normal: [1, 0, 0], poleLow: [-.58, 1.15, -.42], elbowTwist: 20,
    },
  },
  feet: {
    left: { mode: 'floor', at: [heel[0], heel[2]], heading: 10, pitch: -68,
      floor: old.props[0].height + .00020, pole: [.19, 1.31, .90] },
    right: { mode: 'floor', at: [stance[0], stance[2]], heading: -4, pitch: 0, pole: [-.187, .45, .84] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { depth });

export default {
  ...old, id: 'h-table-heel-loaded-hinge-r2', revisionOf: old.id, alignBendPlanes: true,
  timeline: { duration: 6, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  reviewed: false, releaseEligible: false,
};
