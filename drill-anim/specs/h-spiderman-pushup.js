import { depth, exercise, foot, hand, leftRep, mat, plank, rightRep } from './_pushup-advanced-r1.mjs';

// The knee passes outside the ribs toward the elbow on the same side. The foot
// travels with that knee; the other shoe and both hands stay on their supports.
function driveFoot(sign,drive) {
  return {
    ...foot(sign),at:t => [1.245 - 0.70 * drive(t),sign * (0.09 + 0.28 * drive(t))],
    lift:t => 0.13 * drive(t),pitch:t => 76 - 53 * drive(t),
    pole:[-0.18,0.31,sign * 0.63],
  };
}
const elbow = t => 175 - 92 * depth(t);
const support = drive => t => Math.max(0,1 - 75 * drive(t));
const descriptor = plank({
  hands:{left:hand(1),right:hand(-1)}, feet:{left:driveFoot(1,leftRep),right:driveFoot(-1,rightRep)},
  elbows:{left:elbow,right:elbow},planted:{left:support(leftRep),right:support(rightRep)},
  lead:t => -0.015 - 0.07 * depth(t),
});
export default exercise({
  id:'h-spiderman-pushup',name:'蜘蛛侠俯卧撑',nameEn:'Spiderman Push-Up',
  descriptor,camera:[-0.47,0.52,1],props:[mat(0.94)],tracks:{leftDrive:leftRep,rightDrive:rightRep},
  groups:['chest','triceps','abs','hip-flexors'],
});
