import original from './o-supported-knee-curl-r2.js';
const s=structuredClone(original);
s.id='o-supported-knee-curl-r3';
s.revisionOf=original.id;
// Point the foot with the calf only after the toes clear the floor.
const T=s.timeline.tracks;
T.k3=T.pump.map(([t,u])=>[t,-3+108*u-22*u*(1-u),'linear']);
export default s;
