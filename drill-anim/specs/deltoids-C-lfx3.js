import old from './deltoids-C-lfx2.js';

const spec = structuredClone(old);
spec.id = 'deltoids-C-lfx3';
spec.revisionOf = old.id;
// Moving back 11.6 mm offsets the change in shoulder height at lockout.
// Keep the original world-space bar trajectory and V5 grip frame.
const Z = 0.0534, X = .081543;
// Same support as h-db-half-kneeling-press-r3, facing +Z.
const {base} = spec.pose;
base.pelvis = [0, .50438698, Z];
base.feet = {
  left: {mode:'free', frame:'world', ankle:[X,.08405,Z + .44250], rot:[[[1,0,0],0]], pole:[X,.25,.96]},
  right: {mode:'free', frame:'world', ankle:[-X,.03815,Z - .421176], rot:[[[1,0,0],158.28]], pole:[-X,.25,.96]},
};

// Static support hand. Point the fingers diagonally across the thigh in
// line with the forearm, with a shallow clearance over the leg.
delete base.hands.left.touch;
base.hands.left.wrist = [.13836,.6105,.19398];
base.hands.left.finger = [-.68,-.25,1];
export default spec;
