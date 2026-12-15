// V6 native hands. Keep both pulls and their holds from the published lfx6.
// The original wrist targets exceeded arm reach. Drive the wrists and the
// left ankle from one knee path, leaving enough room to bend both elbows.
import previous from './n-thomas-test-lfx6.js';
import { build, keys, sg } from './_home-armfix-r1.mjs';
import { add, TH, SH, bodyX, reach } from './_fb4a-body.mjs';

const duration = previous.timeline.duration;
const hug = keys([[0,0],[.4,0],[2.2,1],[2.9,1],[4,0],[4.4,0],[6.2,1],[6.9,1]], duration);

// Mat support measured on the R3 mesh. The pelvis, head and right heel
// stay still while the left hip flexes.
const pelvis = [0,.126,0];
const hips = { up:[-1,0,0], front:[0,1,0], rot:[[[0,0,1],-13]] };
const waist = [[[0,0,1],19.35]];
const body = bodyX(pelvis, hips, waist);
const left = body.hip('left'), right = body.hip('right');
const ankleHeight = .051;
const reachRight = reach(TH, SH, 176);
const ankleRight = [
  right[0] + Math.sqrt(reachRight ** 2 - (ankleHeight - right[1]) ** 2),
  ankleHeight, right[2],
];

function knee(time) {
  const dx = -.273 - .039 * hug(time);
  return add(left, [dx, Math.sqrt(TH ** 2 - dx ** 2), 0]);
}
const ankleLeft = t => add(knee(t), [Math.sqrt(SH ** 2 - .033 ** 2), .033, 0]);
const foot = (ankle, pole, pitch) => ({
  mode:'free', frame:'world', ankle, pole,
  rot:[[[1,0,0],-90],[[0,1,0],90],[[0,0,1],pitch]],
});

function hold(side) {
  const sign = sg(side);
  const width = side === 'left' ? .0732 : .0782;
  return {
    mode:'free', frame:'world',
    wrist:t => add(knee(t), [-.033,.032 + .004 * hug(t),-sign * width]),
    finger:[.99,.29,sign * .25], normal:[0,-.73,sign * .7],
    pole:[-.65,.6,side === 'left' ? -.48 : .40],
  };
}

const motion = build(duration, {
  pelvis, hips, chest:{waist},
  hands:{left:hold('left'),right:hold('right')},
  feet:{left:foot(ankleLeft,knee,13),right:foot(ankleRight,[.45,.7,right[2]],0)},
  constraints:[], solve:{vars:[],reg:{}},
}, {hug});

// The legacy finger morph is specific to V5. R3 uses the model's native palms.
const { v5r2, ...base } = previous;
export default {
  ...base, id:'n-thomas-test-lfx8', revisionOf:previous.id,
  timeline:{duration,tracks:motion.tracks},
  pose:{base:motion.base,deltas:motion.deltas},
};
