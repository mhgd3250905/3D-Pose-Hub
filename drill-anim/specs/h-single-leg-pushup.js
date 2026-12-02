import { keys } from '../lib/home-anim.mjs';
import { depth, exercise, foot, hand, mat, plank } from './_pushup-advanced-r1.mjs';

// Establish one raised straight leg before the descent, lower it only after
// pressing up, then repeat on the opposite support foot.
const lifted = keys([[0,0],[0.32,1],[3.55,1],[3.94,0]],4);
const leftLift = t => t < 4 ? lifted(t) : 0;
const rightLift = t => t >= 4 ? lifted(t) : 0;
function hoverFoot(sign,lift) {
  return {...foot(sign),
    at:t => [1.245 + (0.018 - 0.022 * depth(t)) * lift(t),sign * 0.09],
    lift:t => 0.185 * lift(t),pole:[0.79,-0.15,sign * 0.11],
  };
}
const elbow = t => 175 - 88 * depth(t);
const support = lift => t => Math.max(0,1 - 6 * lift(t));
const descriptor = plank({
  hands:{left:hand(1),right:hand(-1)}, feet:{left:hoverFoot(1,leftLift),right:hoverFoot(-1,rightLift)},
  elbows:{left:elbow,right:elbow},planted:{left:support(leftLift),right:support(rightLift)},lead:t => -0.018 - 0.07 * depth(t),
});
export default exercise({
  id:'h-single-leg-pushup',name:'单腿俯卧撑',nameEn:'Single-Leg Push-Up',
  descriptor,camera:[0.24,0.29,1],props:[mat()],tracks:{leftLift,rightLift},
  groups:['chest','triceps','abs','glute-max'],
});
