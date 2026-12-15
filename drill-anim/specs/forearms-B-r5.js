// Keep the wrist curl on the right. Align the elbow folds, then
// distribute the palm rotation over the forearm and wrist.
import original from './forearms-B-lfx4.js';
const s=structuredClone(original);
s.id='forearms-B-r5';
s.revisionOf=original.id;
const {left,right}=s.pose.base.hands;
left.wrist[1]=.5774;
left.finger=[-.48,-.12,1];
left.upperArmTwist=-11;
left.elbowTwist=-85;
right.wrist[2]=.464;
right.upperArmTwist=46;
right.elbowTwist=-151;
export default s;
