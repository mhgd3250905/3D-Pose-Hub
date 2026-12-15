// Keep the original two scapular cycles, including a full second at the top.
import old from './t-kneeling-scap-pushup.js';
import { DEG, SH } from './_home-armfix-r1.mjs';

const spec = structuredClone(old);
spec.id = 't-kneeling-scap-pushup-r2';
spec.revisionOf = old.id;
// Apply the scapular offsets before solving the locked arms. At full
// protraction, solving from unshifted shoulders would shorten the reach.
spec.solveShoulders = true;
spec.alignBendPlanes = true;

const base = spec.pose.base;
const kneeX = .826, kneeY = .0537;
for (const c of base.constraints) {
  if (c.type === 'joint' && c.joint.endsWith('Knee')) c.value = c.axis[0] ? kneeX : kneeY;
}

// Roll the V6 forefoot flat and set the kneecaps and palms on the same surface.
const pitch = 78;
const ay = .02032 + .1457756*Math.sin(pitch*DEG) + .0640207653*Math.cos(pitch*DEG);
const ax = kneeX + Math.sqrt(SH**2 - (ay-kneeY)**2);
for (const [side, sign] of [['left',1],['right',-1]]) {
  base.feet[side] = {
    mode:'free', frame:'world', ankle:[ax,ay,sign*.085],
    rot:[[[1,0,0],pitch],[[0,1,0],-90]], pole:[kneeX,kneeY,sign*.085],
  };
  base.hands[side] = {
    mode:'free', frame:'world', wrist:[.075,.02978,sign*.21],
    finger:[-1,sign===1 ? 0 : -.004,sign*.02], normal:[0,-1,0], relax:0,
    pole:[.42,.3,sign*.47], upperArmTwist:sign*9, elbowTwist:sign*34,
  };
}
spec.timeline.tracks.hinge = [[0,-pitch]];
spec.v6 = {forefoot:{left:'hinge',right:'hinge'}};
spec.reviewed = false;
spec.releaseEligible = false;
export default spec;
