import firstPass from './o-seated-catcow-r2.js';

const s = structuredClone(firstPass);
s.id = 'o-seated-catcow-r3';
s.revisionOf = firstPass.id;
// Keep the pelvis on the office chair as it rolls into flexion.
s.props[0].seatY = .4188;
const {base,deltas} = s.pose;
deltas.cat.pelvis[1] = .5712;
deltas.cow.pelvis[1] = .568;
base.hands.left.wrist[1] = .6336;
base.hands.right.wrist[1] = .6321;
deltas.cow.hands = {};
for (const side of ['left', 'right']) {
  const wrist = [...base.hands[side].wrist];
  wrist[1] -= .0022;
  deltas.cow.hands[side] = {wrist};
}
export default s;
