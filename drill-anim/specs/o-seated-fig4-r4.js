import firstPass from './o-seated-fig4-r3.js';
const s = structuredClone(firstPass);
s.id = 'o-seated-fig4-r4';
s.revisionOf = firstPass.id;
// Centre the right knee's hinge axis throughout the hip rotation.
for (const pose of [s.pose.base, s.pose.deltas.open]) pose.feet.right.thighTwist -= .7;
export default s;
