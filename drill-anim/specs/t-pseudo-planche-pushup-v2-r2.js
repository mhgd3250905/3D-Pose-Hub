// Preserve the published V2 timing, camera and identity. Both variants use
// the same lean, shoulder drive, fixed toe pivots and rollout of the ankles.
import source from './t-pseudo-planche-pushup-v2.js';
import press from './t-pseudo-planche-pushup-r2.js';

const s = structuredClone(source);
s.id = 't-pseudo-planche-pushup-v2-r2';
s.revisionOf = source.id;
s.reviewed = s.releaseEligible = s.userAccepted = false;
s.solveShoulders = s.alignBendPlanes = true;
for (const key of ['pose','timeline','v6','props']) s[key] = structuredClone(press[key]);

// V2 faces -X. Turn the fingertips 66° out, keeping them ahead of the
// wrists. Let the forearms roll as the elbows travel back along the ribs.
for (const [side,g] of [['left',1],['right',-1]]) {
  const hand = s.pose.base.hands[side];
  hand.finger = [-.45,0,g];
  hand.elbowTwist = -g*6.6;
  s.pose.deltas.down.hands[side].elbowTwist = g*18.6;
}
export default s;
