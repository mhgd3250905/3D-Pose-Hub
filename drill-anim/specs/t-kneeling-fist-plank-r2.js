// V5 floorFist with the finger-pivots-r1 player selected by the recipe.
// Keep all 19 finger controls, both locked elbows and the eight-second hold.
import old from './t-kneeling-fist-plank.js';
import { SH, rotV } from './_fb4a-body.mjs';

const spec = structuredClone(old);
spec.id = 't-kneeling-fist-plank-r2';
spec.revisionOf = old.id;
const base = spec.pose.base;
const kneeX = .826, kneeY = .04872;
for (const c of base.constraints) {
  if (c.type === 'joint' && c.joint.endsWith('Knee')) c.value = c.axis[0] ? kneeX : kneeY;
}

// V5 has a rigid shoe. Rest its rounded toe on the mat with a relaxed ankle.
const ay = .2332, ax = kneeX + Math.sqrt(SH**2 - (ay-kneeY)**2);
for (const [side, sign] of [['left',1],['right',-1]]) {
  base.feet[side] = {
    mode:'free', frame:'world', ankle:[ax,ay,sign*.085],
    rot:[[[1,0,0],85],[[0,1,0],-90]], pole:[kneeX,kneeY,sign*.085],
  };

  // Align the index and middle knuckles on the floor. Set the arm over
  // the contact patch so the metacarpal line continues the forearm.
  const hand = base.hands[side];
  const orient = v => rotV(rotV(v,[0,0,1],7.22),[1,0,0],-sign*.58);
  hand.wrist = [.1915,.09473,sign*.187];
  hand.finger = orient(hand.finger);
  hand.normal = orient(hand.normal);
  hand.elbowTwist = -sign*50;
}
spec.reviewed = false;
spec.releaseEligible = false;
export default spec;
