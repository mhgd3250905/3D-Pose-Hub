// Single-leg hip hitch. Lift the free hip by six degrees about the
// standing hip. Use the current four-second training cycle twice.
import source from './o-supported-hip-hitch-gc1-et1-kn1.js';
import { build, keys, DEG, UA, FA, TH, SH } from './_home-armfix-r1.mjs';
import { add, sub, nrm, midJoint, reach, rotV } from './_fb4a-body.mjs';

const X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
const hike = keys([[0,0],[1,1],[2.5,1]], 4);
const tilt = t => -6 * hike(t);
const ankle = [.0815,.084021,-.0075];
const pivot = [.146543, ankle[1] + Math.sqrt(reach(TH, SH, 175) ** 2 - .065043 ** 2 - .0029678 ** 2), -.0045322];
const pelvis = t => sub(pivot, rotV([.081543,-.0475906,-.0045322], Z, tilt(t)));
const freeHip = t => add(pivot, rotV([-.163086,0,0], Z, tilt(t)));

// The raised knee stays bent. Translate the leg with the free hip
// without swinging the lower leg to the side as the pelvis rolls.
const thigh = Math.sqrt(TH ** 2 - .018 ** 2);
const knee = t => add(freeHip(t), [-.018,-thigh*Math.cos(3*DEG),thigh*Math.sin(3*DEG)]);
const shin = [0,-SH*Math.cos(57*DEG),-SH*Math.sin(57*DEG)];

// Centre the low point of the open left palm on the 22 mm backrest.
// Place the elbow behind the wrist to avoid a sharp wrist bend.
const shoulder = (t,sign) => add(pelvis(t), [sign*.1879072,.4067218,-.0124247]);
const loose = [-.11,-.453,.070], guide = [Math.sin(10*DEG),0,-Math.cos(10*DEG)];
const elbow = midJoint([0,0,0], loose, UA, FA, guide);
const motion = build(8, {
  pelvis, hips: { up: Y, front: Z, rot: [[Z, tilt]] },
  chest: { body: [[Z, t => -tilt(t)]] },
  hands: {
    left: {
      mode: 'free', frame: 'world', wrist: [.425,1.01916,-.0855], relax: 0,
      finger: [Math.sin(60*DEG),0,Math.cos(60*DEG)], normal: [0,-1,0],
      pole: t => add(shoulder(t,1), [0,0,-1]),
    },
    right: {
      mode: 'free', frame: 'world', wrist: t => add(shoulder(t,-1), loose), relax: 0,
      finger: nrm(sub(loose, elbow)), normal: X,
      pole: t => add(shoulder(t,-1), guide),
    },
  },
  feet: {
    left: { mode: 'floor', at: [ankle[0],ankle[2]], heading: 0, pitch: 0, pole: add(ankle, Z) },
    right: { mode: 'free', frame: 'world', ankle: t => add(knee(t), shin), pole: knee, rot: [[X,54]] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { hike });

export default {
  ...source, id: 'o-supported-hip-hitch-r2', revisionOf: source.id, name: '扶椅单腿提胯',
  fps: 30, alignBendPlanes: true, breath: 0,
  timeline: { duration: 8, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  keyFrames: [0,1.75,3.25,4], reviewed: false, releaseEligible: false,
};
