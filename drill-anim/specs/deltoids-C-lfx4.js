import old from './deltoids-C-lfx2.js';

const spec = structuredClone(old);
spec.id = 'deltoids-C-lfx4';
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
// Align the upper arm with the elbow bend plane, then share the grip
// rotation between forearm and wrist. Sampled on the original bar arc.
// Columns: outward frame, upper-arm roll, forearm roll (degrees).
const roll = [
  [12,17.47,117.47], [16,19.40,121.13], [20,24.92,130.94],
  [24,32.85,142.20], [28,41.25,147.79], [32,48.78,144.10],
  [36,55.12,133.59], [40,60.61,121.51], [44,66.18,111.45],
  [48,72.41,104.32],
];
for (const [i,field] of ['upperArmTwist','elbowTwist'].entries()) {
  base.hands.right[field] = 0;
  spec.pose.deltas[field] = {hands:{right:{[field]:1}}};
  spec.timeline.tracks[field] = spec.timeline.tracks.press.map(([t],frame) => {
    const f = Math.max(12,Math.min(48,60-Math.abs(frame % 120 - 60)));
    const end = Math.max(1,roll.findIndex(row => row[0] >= f));
    const a = roll[end-1], b = roll[end];
    return [t,a[i+1] + (b[i+1]-a[i+1]) * (f-a[0]) / (b[0]-a[0]),'linear'];
  });
}
export default spec;
