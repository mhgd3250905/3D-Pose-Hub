// One right-hand press after each right reverse lunge. Keep the V5 grip and
// rep phases. The previous shoulder rack tilted the handle by up to 49 deg.
import prior, { uR } from './h-db-reverse-lunge-press.js';
import { REST, UA, FA } from './_home-armfix-r1.mjs';
import { add, sub, mul, rotV } from './_fb3h-body.mjs';

const spec = structuredClone(prior);
spec.id = 'h-db-reverse-lunge-press-r2';
const { tracks } = spec.timeline;
const rad = Math.PI / 180;
const shoulder = REST.shoulder('right');
const finger = [-0.98253144, 0.05483374, 0.17783482];
const palm = [-0.06068526, -0.99777448, -0.02762938];

// Work in world axes, then undo the chest pitch for the chest-frame IK.
// A vertical forearm keeps the handle level while the palm turns from in
// to forward. The elbow opens continuously from 54 to 175 degrees.
function press(p, lean) {
  const bend = (126 - 121 * p) * rad, az = (22 + 56 * p) * rad;
  const upper = [-Math.sin(bend) * Math.sin(az), Math.cos(bend), Math.sin(bend) * Math.cos(az)];
  const local = a => rotV(a, [1, 0, 0], -lean);
  const elbow = add(shoulder, mul(local(upper), UA));
  const wrist = add(elbow, local([0, FA, 0]));
  const pole = sub(sub(mul(elbow, 3), shoulder), wrist);
  const turn = 60 * p * rad, c = Math.cos(turn), s = Math.sin(turn);
  const hand = ([x, y, z]) => local([-c * y + s * z, -x, -s * y - c * z]);

  // Local rolls fitted to the measured arm axes and the elbow bend plane.
  const upperRoll = 63.101 + p * (115.201 + p * (-85.854 + 15.373 * p)) + 1.022 * (lean - 2);
  const foreRoll = 155.86 - 56 * p + 1.062 * (lean - 2);
  return [...wrist, ...hand(finger), ...hand(palm), ...pole, foreRoll, upperRoll];
}

// The source has k4..k16 in wrist, finger, normal, pole, elbow-roll order.
const channels = Array.from({ length: 13 }, (_, k) => tracks['k' + (k + 4)]);
spec.pose.base.hands.right.upperArmTwist = 0;
spec.pose.deltas.upperRoll = { hands: { right: { upperArmTwist: 1 } } };
tracks.upperRoll = structuredClone(tracks.press);
channels.push(tracks.upperRoll);

// Fix the actual V5 rear toe contact at the deepest lunge position, including
// the foot's four-degree heading. The old approximate pivot slid about 9 mm.
const tip = pitch => -0.0818124 * Math.sin(pitch * rad) + 0.2261355 * Math.cos(pitch * rad);
const heading = spec.pose.base.feet.right.heading * rad;
const back = Math.min(...tracks.k22.filter((_, i) => tracks.down[i][1] === 1).map(k => k[1]));
for (let i = 0; i < tracks.press.length; i++) {
  const arm = press(tracks.press[i][1], tracks.k3[i][1]);
  channels.forEach((keys, j) => { keys[i][1] = +arm[j].toFixed(7); });
  const u = Math.min(1, uR(i / spec.fps) / 0.92);
  const travel = u * u * (3 - 2 * u - 2 * (1 - u) ** 2 * (2 * u - 1));
  const dz = tip(60) - tip(tracks.k23[i][1]);
  tracks.k21[i][1] += travel * Math.sin(heading) * dz;
  tracks.k22[i][1] = travel * (back + Math.cos(heading) * dz);
}
export default spec;
