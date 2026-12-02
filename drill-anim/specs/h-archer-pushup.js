import { depth, exercise, foot, hand, leftRep, mat, plank, rightRep } from './_pushup-advanced-r1.mjs';

// Both wrists stay fixed at the wide grip. The working elbow bends; the elbow
// opposite it remains extended as body weight travels from centre to that hand.
function archerHand(sign) {
  return {...hand(sign,0.475),finger:[-0.56,sign * 0.83],pole:[0.13,0.26,sign * 0.83]};
}
const descriptor = plank({
  hands:{left:archerHand(1),right:archerHand(-1)},feet:{
    left:{...foot(1),at:[1.23,0.083]},right:{...foot(-1),at:[1.23,-0.083]},
  },
  elbows:{left:t => 175 - 90 * leftRep(t),right:t => 175 - 90 * rightRep(t)},
  planted:{left:1,right:1}, vars:['px','py','pz','h0'],tilt:-12,
  lead:t => -0.015 - 0.04 * depth(t),
});
export default exercise({
  id:'h-archer-pushup',name:'弓箭手俯卧撑',nameEn:'Archer Push-Up',
  descriptor,camera:[-1.05,0.88,0.5],props:[mat(1.26)],tracks:{leftBias:leftRep,rightBias:rightRep},
});
