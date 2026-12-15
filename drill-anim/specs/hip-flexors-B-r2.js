// Standing banded high knee, right side. The current cue calls for both
// insteps in the band. Keep two repetitions and one second each way.
import source from './hip-flexors-B.js';
import { build, keys, DEG, UA, FA, TH, SH } from './_home-armfix-r1.mjs';
import { sg, add, sub, nrm, lerp, midJoint, reach } from './_fb4a-body.mjs';

const X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
const lift = keys([[0,0],[1,1],[3,1]], 4);
const floor = [.15,.084021,.005];
const start = [-.15,.08403,.005];
const height = dx => floor[1] + Math.sqrt(reach(TH, SH, 173) ** 2 - (.15 - .081543 - dx) ** 2);
const hip = [-.081543,height(0),.005];
const knee = midJoint(hip, start, TH, SH, add(start, Z));
const thighStart = Math.atan2(knee[2] - hip[2], hip[1] - knee[1]) / DEG;
const shinStart = Math.atan2(start[2] - knee[2], knee[1] - start[1]) / DEG;

function pose(u) {
  // Shift weight over the standing leg with the hips level. Swing the
  // thigh first, letting the heel trail before the shin comes through.
  const dx = .096 * u;
  const pelvis = [dx, height(dx) + .0475906, .0095322];
  const xk = lerp(knee[0], -.113, u), xa = lerp(start[0], -.158, u);
  const th = lerp(thighStart, 105, u) * DEG;
  const sh = (lerp(shinStart, 4, u) - 20 * Math.sin(Math.PI * u)) * DEG;
  const thigh = Math.sqrt(TH ** 2 - (xk - dx + .081543) ** 2);
  const shin = Math.sqrt(SH ** 2 - (xa - xk) ** 2);
  const pole = [xk, height(dx) - thigh * Math.cos(th), .005 + thigh * Math.sin(th)];
  const ankle = [xa, pole[1] - shin * Math.cos(sh), pole[2] + shin * Math.sin(sh)];
  return { pelvis, pole, ankle };
}
const at = t => pose(lift(t));
const shoulder = (s,t) => add(at(t).pelvis, [sg(s) * .1879072,.4067218,-.0124247]);
const arm = [-.070,-.467,-.010];
const guide = [-Math.sin(-10 * DEG),0,-Math.cos(-10 * DEG)];
const elbow = midJoint([0,0,0], arm, UA, FA, guide);
const motion = build(8, {
  pelvis: t => at(t).pelvis, hips: { up: Y, front: Z },
  hands: {
    left: {
      mode: 'free', frame: 'world', wrist: [.253,1.434,.443],
      finger: [-.12,1,0], normal: Z, relax: 0,
      pole: t => add(shoulder('left', t), [Math.sin(53 * DEG),-Math.cos(53 * DEG),0]),
    },
    right: {
      mode: 'free', frame: 'world', wrist: t => add(shoulder('right', t), arm),
      finger: nrm(sub(arm, elbow)), normal: X, relax: 0,
      pole: t => add(shoulder('right', t), guide),
    },
  },
  feet: {
    left: { mode: 'floor', at: [.15,.005], heading: 0, pitch: 0, pole: add(floor, Z) },
    right: {
      mode: 'free', frame: 'world', ankle: t => at(t).ankle, pole: t => at(t).pole,
      rot: [[X, t => 4 * (lift(t) + Math.sin(Math.PI * lift(t)))], [Y, t => -16 * lift(t)]],
    },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift });

// V6 shoe profiles in mm, medial to lateral at 115 mm in front of the
// ankle. The two wraps end at the sole edge. Only their connecting span
// changes length. Leave the lower shoe surfaces flat on the floor.
const sleeve = [[62.3,-67],[62,-55],[48,-22],[29,-4],[1,-1.6],[-39,-6],[-62,-35],[-73,-57],[-73,-71]];
const wrap = s => sleeve.map(([x,y]) => ({ bone: s + 'Foot', offset: [-sg(s)*x/1000,y/1000,.115] }));
const points = [...wrap('left').reverse(), ...wrap('right')];
const props = [
  { type: 'wall', at: [.45,0,.4728], yaw: 180, size: [.9,2.2,.12], rimK: 0 },
  ...points.slice(1).map((to,i) => ({ type: 'band', from: points[i], to, r: .0065, colour: '#7a4a32' })),
];

export default {
  ...source, id: 'hip-flexors-B-r2', revisionOf: source.id, props,
  fps: 30, alignBendPlanes: true, breath: 0,
  timeline: { duration: 8, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  qa: { ...source.qa, straight: [{ j: 'knee.left', min: 172 }], allowContact: ['handL|wall'] },
  reviewed: false, releaseEligible: false,
};
