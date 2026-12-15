import original from './h-kneeling-forearm-wiper.js';
const s=structuredClone(original);
s.id='h-kneeling-forearm-wiper-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Lift the elbow pivots clear of the floor without lifting the palms.
s.pose.base.hips.rot[0][1]=-17.1;
// Pronate the forearms to hold the flat palms down through the sweep.
s.pose.base.hands.left.elbowTwist=80.6;
s.pose.base.hands.right.elbowTwist=-80.6;
s.props=[{type:'mat',at:[.41,0,0],size:[1.86,1.08,.006]}];
export default s;
