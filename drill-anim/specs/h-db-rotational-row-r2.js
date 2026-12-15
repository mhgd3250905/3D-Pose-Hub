import source from './h-db-rotational-row.js';
const s=structuredClone(source);
s.id='h-db-rotational-row-r2';
s.revisionOf=source.id;
s.alignBendPlanes=true;

// Keep the original split stance and palm pin. Roll each forearm with the pull.
s.pose.base.hands.left.elbowTwist=47;
s.timeline.tracks.k13=s.timeline.tracks.row.map(([t,r,e])=>[t,19+33*r+8*(1-r)*(1-Math.exp(-14*r)),e]);
// Seat the palm on the thigh along its outward normal.
s.pose.base.hands.left.wrist=source.pose.base.hands.left.wrist.map((v,i)=>v-[.0007,.009,.0089][i]);
export default s;
