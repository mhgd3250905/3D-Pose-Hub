import source from './o-supported-star-reach-r1.js';
import { build, keys, DEG, TH, SH, UA, FA } from './_home-armfix-r1.mjs';
import { add, sub, nrm, bodyX, reach, midJoint } from './_fb4a-body.mjs';

const X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
// One second out, half a second on the toe pad, one second back.
// Split the remaining 15 frames between the two ends of the loop.
const tap = i => keys([[0,0],[i/30,0],[i/30+1,1],[i/30+1.5,1],[i/30+2.5,0]], 8);
const front = tap(7), side = tap(82), back = tap(157);
const work = t => front(t) + side(t) + back(t);
const lean = t => 6 + 2 * front(t) + 4 * side(t) + 6 * back(t);
const hips = angle => ({ up: Y, front: Z, rot: [[X,angle]] });
const anchor = [.0815,.0842,-.0075];
function pelvis(t) {
  const offset = bodyX([0,0,0], hips(lean(t))).hip('left');
  const x = .088 + .008*side(t), z = -.005 - .014*front(t) - .021*side(t) - .006*back(t);
  const leg = reach(TH, SH, 165 - 13*work(t));
  const h = Math.sqrt(leg ** 2 - (x + offset[0] - anchor[0]) ** 2 - (z + offset[2] - anchor[2]) ** 2);
  return [x, anchor[1] + h - offset[1], z];
}

// V6 forefoot heights and rolls follow the unsupported star reach.
const pitch = t => 27 - 19*front(t) - 6*side(t) + 26*back(t);
function ankle(t) {
  const u = work(t);
  const y = .1131*front(t) + .1453*side(t) + .18435*back(t);
  return [-.068 - .270*side(t), .215*(1-u) + y + .018*Math.sin(Math.PI*u),
    -.038 + .268*front(t) - .046*side(t) - .384*back(t)];
}

const shoulder = (s,t) => bodyX(pelvis(t), hips(lean(t))).shoulder(s);
const arm = [-.150,-.437,.100], guide = [0,0,-1];
const elbow = midJoint([0,0,0], arm, UA, FA, guide);
const motion = build(8, {
  pelvis, hips: hips(lean),
  hands: {
    left: {
      mode: 'free', frame: 'world', wrist: [.425,1.01916,-.0855], relax: 0,
      finger: [Math.sin(60*DEG),0,Math.cos(60*DEG)], normal: [0,-1,0],
      pole: t => add(shoulder('left',t), [0,0,-1]),
    },
    right: {
      mode: 'free', frame: 'world', wrist: t => add(shoulder('right',t), arm),
      finger: nrm(sub(arm,elbow)), normal: X, relax: 0,
      pole: t => add(shoulder('right',t), guide),
    },
  },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: anchor, rot: [], pole: [.092,.47,.75] },
    right: {
      mode: 'free', frame: 'world', ankle, pole: t => add(ankle(t), [-.12-.26*side(t),0,1]),
      rot: [[X,pitch],[Z,t=>-10*side(t)],[Y,t=>-4-11*side(t)]],
    },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { reach: work, hinge: t=>8-pitch(t) });

export default {
  ...source, id: 'o-supported-star-reach-r2', revisionOf: source.id,
  fps: 30, breath: 0, alignBendPlanes: true,
  v6: { forefoot: { right: 'hinge' } },
  timeline: { duration: 8, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  keyFrames: [0,1.5,2.75,4,5.25,6.5,7.75], stillAt: 4,
  reviewed: false, releaseEligible: false,
};
