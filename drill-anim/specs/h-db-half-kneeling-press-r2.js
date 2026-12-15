// Keep the original V5 grip and timing. Align the supporting knee and
// ankle on each side, and lower the rear knee to the mat.
import previous from './h-db-half-kneeling-press.js';
import { REST, SH, UA, FA, add, sub, mul, nrm, dot, cross } from './_fb3h-body.mjs';

const spec = structuredClone(previous);
spec.id = 'h-db-half-kneeling-press-r2';
const { base, deltas } = spec.pose;
const { tracks } = spec.timeline;
const kneeY = .0471, ankleY = .03815;
const { feet, hands } = base;
base.pelvis[1] -= .054 - kneeY;
hands.left.wrist[1] -= .054 - kneeY;
hands.left.pole[1] -= .054 - kneeY;
feet.left.ankle = [.497, .08405, -.081543];
feet.left.pole[2] = -.081543;
feet.right.ankle = [.05 - Math.sqrt(SH ** 2 - (kneeY - ankleY) ** 2), ankleY, .081543];
feet.right.pole[2] = .081543;
feet.right.rot[0][1] = 158.28;

// Rotate the bone's bind-space up direction into the elbow bend plane.
// This supplies the roll missing from shortest-arc IK on the pressing side.
const up = [0, 1, 0];
const rad = Math.PI / 180;
const humerus = nrm([-.2552723, -.018396, -.02083]);
const forearm = nrm([-.2271505, -.0123046, .0160121]);
function roll(axis, direction, normal) {
  const ref = nrm(sub(up, mul(axis, axis[1])));
  const v = cross(axis, direction);
  const once = cross(v, ref);
  const projected = add(add(ref, once), mul(cross(v, once), 1 / (1 + dot(axis, direction))));
  return Math.atan2(dot(cross(projected, normal), direction), dot(projected, normal)) / rad;
}
const shoulder = REST.shoulder('right');
function press(p) {
  const bend = (139 - 134 * p) * rad;
  const azimuth = (24 + 41 * p ** 1.3) * rad;
  // Offset the grip centre from the wrist. The handle finishes
  // directly above the shoulder at lockout.
  const correction = [-.0132 * p, 0, -.0506 * p];
  const upper = nrm(add([-Math.sin(bend) * Math.sin(azimuth), Math.cos(bend), Math.sin(bend) * Math.cos(azimuth)], correction));
  const lower = nrm(add(up, correction));
  const elbow = add(shoulder, mul(upper, UA));
  const wrist = add(elbow, mul(lower, FA));
  const pole = sub(sub(mul(elbow, 3), shoulder), wrist);
  const normal = nrm(cross(upper, lower));
  const turn = 18 * p * rad, c = Math.cos(turn), s = Math.sin(turn);
  const hand = ([x, y, z]) => [-c * y + s * z, -x, -s * y - c * z];
  const finger = hand([-.98253144, .05483374, .17783482]);
  const palm = hand([-.06068526, -.99777448, -.02762938]);
  return [...wrist, ...finger, ...palm, ...pole, roll(forearm, lower, normal), roll(humerus, upper, normal)];
}
hands.right.upperArmTwist = 0;
deltas.upperRoll = { hands: { right: { upperArmTwist: 1 } } };
tracks.upperRoll = structuredClone(tracks.press);
const channels = Array.from({ length: 13 }, (_, i) => tracks['k' + i]);
channels.push(tracks.upperRoll);
for (const [i, [, p]] of tracks.press.entries()) {
  const arm = press(p);
  channels.forEach((keys, k) => { keys[i][1] = +arm[k].toFixed(7); });
}
export default spec;
