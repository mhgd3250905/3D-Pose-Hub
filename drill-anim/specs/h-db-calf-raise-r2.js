// Keep the paired V5 grip meshes and the original two slow raises.
// At each angle the V5 shoe rolls onto the lowest part of its forefoot.
// Carry the torso over the toes without straightening past the leg length.
import base from './h-db-calf-raise-lfx1.js';
import { TH, SH, reach } from './_fb4a-body.mjs';
const s = structuredClone(base);
s.id = 'h-db-calf-raise-r2';
s.revisionOf = base.id;
s.fps = 30;
const t = s.timeline.tracks;
const leg = reach(TH, SH, 174.5);
for (const [i, [,u]] of t.work.entries()) {
  const a = t.k5[i][1] * Math.PI / 180;
  // Support envelope from V5 heel, toe pad and tip in ankle coordinates.
  const y = Math.max(.084021, .08381*Math.cos(a)+.2137*Math.sin(a),
      .08186*Math.cos(a)+.22614*Math.sin(a));
  const z = .2261355*(1-Math.cos(a)) + .0818124*Math.sin(a);
  const hipZ = .001468 + z + .117*u;
  t.k4[i][1] = t.k7[i][1] = z;
  t.k2[i][1] = hipZ + .004532;
  t.k1[i][1] = y + Math.sqrt(leg*leg - (.12-.081543)**2 - (hipZ-z)**2) + .04759;
}
delete t.kn1y;
delete s.pose.deltas.kn1y;
s.reviewed = s.releaseEligible = false;
export default s;
