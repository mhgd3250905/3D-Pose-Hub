import firstPass from './o-seated-fig4-lfx4-r2.js';

const s = structuredClone(firstPass);
s.id = 'o-seated-fig4-r3';
s.revisionOf = firstPass.id;
// Support the load on the left hip and meet the ankle and knee with the palms.
s.props[0].seatY = .4181;
const {hands,feet} = s.pose.base;
feet.right.ankle[1] -= .0016;
hands.left.wrist[1] -= .0058;
hands.right.wrist[1] -= .0074;
const wrist = [...hands.right.wrist];
wrist[1] -= .0012;
s.pose.deltas.open.hands = {right:{wrist}};
export default s;
