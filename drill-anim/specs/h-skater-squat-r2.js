// Skater squat on the left foot. Keep the bent right leg clear of the mat.
import original from './h-skater-squat.js';
import { build } from '../lib/home-anim.mjs';
import { REST, TH, SH, UA, FA, reach, add, sub, mul, nrm, sg, bodyX, win, lerp } from './_fb4a-body.mjs';

const rad = Math.PI / 180, duration = 6;
const x = [1, 0, 0], up = [0, 1, 0], front = [0, 0, 1];
const hips = tilt => ({ up, front, rot: [[x, tilt]] });
const foot = [.085, .08417, 0], hipX = REST.hip('left')[0];

function sample(i) {
  // 2.2 s down, 0.6 s hold and 1.4 s up within the six-second demonstration.
  const u = win(i, 6, 72) * (1 - win(i, 90, 132));
  const tilt = 7 + 30 * u, h = hips(tilt);
  // Construct the load-bearing leg upward from a fixed ankle. Bring the
  // knee over the shoe centreline as the thigh approaches horizontal.
  const hx = hipX + .068, kx = lerp(.113, .1017, u * (2 - u));
  const a = (5 + 30 * u) * rad, b = (5 + 73 * u) * rad;
  const shin = Math.sqrt(SH ** 2 - (kx - foot[0]) ** 2);
  const thigh = Math.sqrt(TH ** 2 - (hx - kx) ** 2);
  const K = [kx, foot[1] + shin * Math.cos(a), shin * Math.sin(a)];
  const H = [hx, K[1] + thigh * Math.cos(b), K[2] - thigh * Math.sin(b)];
  const pelvis = sub(H, bodyX([0, 0, 0], h).hip('left'));
  const body = bodyX(pelvis, h);
  // Fold the rear shank back and up rather than clipping its height.
  const back = body.hip('right');
  const upper = (16 - 10 * u) * rad, tuck = (18 + 8 * u) * rad;
  const knee = add(back, [0, -TH * Math.cos(upper), -TH * Math.sin(upper)]);
  const ankle = add(knee, [0, SH * Math.sin(tuck), -SH * Math.cos(tuck)]);
  const pitch = 97 + 11 * u;
  // Measure the shoulder-level reach in world space.
  const raise = win(i, 3, 60) * (1 - win(i, 94, 151));
  const swing = (12 + 78 * raise) * rad;
  function arm(s) {
    const side = sg(s), shoulder = body.shoulder(s);
    const finger = nrm([side * (.14 - .08 * raise), -Math.cos(swing), Math.sin(swing)]);
    const wrist = add(shoulder, mul(finger, reach(UA, FA, 171)));
    const pole = add(shoulder, [side * .28, -Math.sin(swing), -Math.cos(swing)]);
    return { wrist, pole, finger };
  }
  return { pelvis, tilt, K, knee, ankle, pitch, u, left: arm('left'), right: arm('right') };
}

const cycle = Array.from({ length: 30 * duration }, (_, i) => sample(i));
const at = t => cycle[Math.round(30 * t) % cycle.length];
function hand(s) {
  return {
    mode: 'free', frame: 'world', wrist: t => at(t)[s].wrist,
    pole: t => at(t)[s].pole, finger: t => at(t)[s].finger,
    normal: [-sg(s), 0, 0], elbowTwist: -18 * sg(s),
  };
}
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips: hips(t => at(t).tilt),
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: {
      mode: 'free', frame: 'world', ankle: foot,
      rot: [[up, 4]], pole: t => at(t).K,
    },
    right: {
      mode: 'free', frame: 'world', ankle: t => at(t).ankle,
      rot: [[x, t => at(t).pitch]], pole: t => at(t).knee,
    },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { squat: t => at(t).u });

export default {
  ...original, id: 'h-skater-squat-r2', revisionOf: original.id,
  alignBendPlanes: true, breath: 0,
  pose: { base: motion.base, deltas: motion.deltas },
  timeline: { duration, tracks: motion.tracks },
};
