// Dancer's pose. Keep the eight-second hold and the original left support side.
import old from './h-dancer-pose.js';
import { DEG } from './_home-armfix-r1.mjs';
import { add, TH, SH, bodyX, reach } from './_fb4a-body.mjs';

const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 11]] };
const foot = [.09, .08435, 0];
const offset = bodyX([.072, 0, 0], hips).hip('left');
// Move the pelvis over the planted sole while preserving a soft, near-straight knee.
const leg = reach(TH, SH, 177);
const pelvis = [.072, foot[1] + Math.sqrt(leg ** 2 - (offset[0] - foot[0]) ** 2) - offset[1], -offset[2]];
const body = bodyX(pelvis, hips);

// Keep the raised thigh, shin and ankle in one plane, with the shin pointing up.
const back = 46 * DEG;
const knee = add(body.hip('right'), [0, -TH * Math.cos(back), -TH * Math.sin(back)]);
const ankle = add(knee, [0, SH, 0]);
const feet = {
  left: { mode: 'free', frame: 'world', ankle: foot, pole: [.09, .5, .8], rot: [] },
  right: { mode: 'free', frame: 'world', ankle, pole: knee, rot: [[[1, 0, 0], -162]] },
};

// V6 open palm on the inner ankle. Keep the wrist and forearm clear of the shoe.
const hands = {
  left: { ...old.pose.base.hands.left, poleUp: [.22, 1, .48] },
  right: {
    mode: 'free', frame: 'world', relax: 0,
    wrist: add(ankle, [.05715, .015, .063]), finger: [.332, -.36, -1], normal: [-1, 0, 0],
    pole: add(body.shoulder('right'), [-.055, -.5, .12]),
  },
};

export default {
  ...old, id: 'h-dancer-pose-r2', alignBendPlanes: true,
  pose: { base: { ...old.pose.base, pelvis, hips, hands, feet }, deltas: {} },
  reviewed: false, releaseEligible: false,
};
