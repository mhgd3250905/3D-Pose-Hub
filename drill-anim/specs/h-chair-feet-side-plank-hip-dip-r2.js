// Side bridge with one straight support arm and the outside of the lower
// shoe on the seat. In the first version the ankles were 90 mm apart at
// the top. The V6 forefeet overlapped by 30 mm and the hips rose above the
// head-to-ankle line. Keep the original dip timing, hand shapes and chair.
import original from './h-chair-feet-side-plank-hip-dip.js';
import { REST, UA, FA, DEG } from './_home-armfix-r1.mjs';

const spec = structuredClone(original);
spec.id = 'h-chair-feet-side-plank-hip-dip-r2';
const { dip } = spec.timeline.tracks;
const leftAnkle = [-1.299, .4977, -.002529];
const wrist = [0, .02955, REST.shoulder('left')[2] - REST.pelvis[2]];
const arm = Math.sqrt(UA ** 2 + FA ** 2 - 2 * UA * FA * Math.cos(178 * DEG));
const leg = .82525; // ~174 degree knee, measured from the hip to the ankle
const across = (length, dy) => Math.sqrt(length ** 2 - dy ** 2);
const roll = (deg, x, y) => {
  const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG);
  return [x * s + y * c, -x * c + y * s];
};

function bridge(d) {
  const hip = 4 + 7.7 * d, chest = 7.6 + 13.8 * d;
  const waist = roll(hip, 0, REST.waist[1] - REST.pelvis[1]);
  const shoulder = roll(chest, REST.shoulder('left')[0], REST.shoulder('left')[1] - REST.waist[1]);
  const joint = side => roll(hip, REST.hip(side)[0], REST.hip(side)[1] - REST.pelvis[1]);
  const L = joint('left'), R = joint('right');

  // Close the chain between the two planted limbs. Start with the shoulder
  // directly above the wrist and refine the small horizontal offset.
  let sx = 0, x, y;
  for (let i = 0; i < 4; i++) {
    y = wrist[1] + across(arm, sx) - waist[1] - shoulder[1];
    x = leftAnkle[0] + across(leg, y + L[1] - leftAnkle[1]) - L[0];
    sx = x + waist[0] + shoulder[0];
  }

  // V6 shoe surface spacing decreases as the upper foot moves along the
  // length of the seat. Fit the contact while keeping the upper knee long.
  let height = .1197, ax, ay;
  for (let i = 0; i < 4; i++) {
    ay = leftAnkle[1] + height;
    ax = x + R[0] - across(leg, y + R[1] - ay);
    height = .1197 - 5 * (leftAnkle[0] - ax - .006) ** 2;
  }
  return { x, y, hip, waist: chest - hip, ax, ay };
}

const samples = dip.map(([, d]) => bridge(d));
const tracks = { dip };
for (const key of Object.keys(samples[0])) {
  tracks[key] = dip.map(([t, , ease], i) => [t, samples[i][key], ease]);
}
const z = [0, 0, 1];
const foot = ankle => ({ mode: 'free', frame: 'world', ankle, pole: [-.85, .54, .4], rot: [[z, -79.58]] });
const right = spec.pose.base.hands.right;
right.palmAt[0] = -.1475;
spec.timeline.tracks = tracks;
spec.pose = {
  base: {
    pelvis: [0, 0, 0],
    hips: { up: [1, 0, 0], front: [0, 0, 1], rot: [[z, 0]] },
    chest: { waist: [[z, 0]] },
    hands: {
      left: { mode: 'free', frame: 'world', wrist, normal: [0, -1, 0], finger: [0, 0, 1], pole: [0, .25, -.8] },
      right,
    },
    feet: { left: foot(leftAnkle), right: foot([0, 0, leftAnkle[2]]) },
    constraints: [], solve: { vars: [] },
  },
  deltas: {
    dip: { hands: { right: { palmAt: [-.1455] } } },
    x: { pelvis: [1, 0, 0] }, y: { pelvis: [0, 1, 0] },
    hip: { hips: { rot: [[z, 1]] } }, waist: { chest: { waist: [[z, 1]] } },
    ax: { feet: { right: { ankle: [1, 0, leftAnkle[2]] } } },
    ay: { feet: { right: { ankle: [0, 1, leftAnkle[2]] } } },
  },
};
export default spec;
