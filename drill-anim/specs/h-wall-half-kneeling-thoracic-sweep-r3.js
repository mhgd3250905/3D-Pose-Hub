import old from './h-wall-half-kneeling-thoracic-sweep.js';
import {add, sub, rot, REST, UA, FA, DEG} from './_home-armfix-r1.mjs';

const spec = structuredClone(old);
spec.id = 'h-wall-half-kneeling-thoracic-sweep-r3';
spec.revisionOf = old.id;
const Z = 0.065, X = .081543;
// Same support as h-db-half-kneeling-press-r3, facing +Z.
const {base} = spec.pose;
base.pelvis = [0, .50438698, Z];
base.feet = {
  left: {mode:'free', frame:'world', ankle:[X,.08405,Z + .44250], rot:[[[1,0,0],0]], pole:[X,.25,.96]},
  right: {mode:'free', frame:'world', ankle:[-X,.03815,Z - .421176], rot:[[[1,0,0],158.28]], pole:[-X,.25,.96]},
};
base.constraints = [];
base.solve = {vars:[], reg:{}};

// Keep the original chest yaw, gaze, finger extension and opposite arm.
// Point the fingers along the wall so the rotating hand stays parallel
// to its surface. Shorten the arc radius as the left shoulder turns away.
// Rotate the elbow plane with the rising arm and share the remaining
// axial rotation with the forearm. The wrist and hand targets stay fixed.
base.hands.left.elbowTwist = -18;
const {tracks} = spec.timeline;
const waist = add(base.pelvis, sub(REST.waist, REST.pelvis));
const shoulder = sub(REST.shoulder('left'), REST.waist);
const wall = spec.props.find(p => p.type === 'wall').at[0];
const x = wall - .021;
for (const [i, [,p]] of tracks.sweep.entries()) {
  const S = add(waist, rot(shoulder, [0,1,0], tracks.k0[i][1]));
  const a = 176 * p * DEG;
  const dy = Math.sin(a), dz = Math.cos(a);
  const radius = Math.sqrt(((UA + FA) * .998) ** 2 - (x - S[0]) ** 2);
  const wrist = [x, S[1] + radius * dy, S[2] + radius * dz];
  const axis = sub(wrist,S).map(v => v / ((UA + FA) * .998));
  const turn = -60 - 36 * Math.sin(Math.PI * p * .8);
  const pole = add(S, rot([.18,-.25 * (1-p),-.15],axis,turn));
  const values = [...wrist, 0,dy,dz, -1,0,0, ...pole];
  values.forEach((value,k) => { tracks['k' + (k+1)][i][1] = value; });
}
export default spec;
