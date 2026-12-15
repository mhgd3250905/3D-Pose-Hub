import previous from './h-supine-band-march.js';
import { build, keys } from './_home-armfix-r1.mjs';

const X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
// One right-left cycle. Hold each knee for 0.6 seconds.
const liftR = keys([[0,0],[.3,0],[1.5,1],[2.1,1],[3.3,0]], 8);
const liftL = t => liftR(t + 4);
const hands = {}, feet = {};
for (const [side,sign] of [['left',-1],['right',1]]) {
  const lift = sign === 1 ? liftR : liftL;
  hands[side] = {
    mode: 'free', frame: 'world', wrist: [.0683,sign < 0 ? .02992 : .02922,sign*.265],
    finger: [1,0,sign*.05], normal: [0,-1,0], relax: 0,
    poleUp: [0,-1,sign*.3], upperArmTwist: -60*sign, elbowTwist: -74*sign,
  };
  // Draw the knee in while the toes rise with the shin.
  const ankle = t => [.47-.175*lift(t), .0855+.392*lift(t), sign*.107];
  const pole = t => [.28-.38*lift(t),.63,sign*.107];
  feet[side] = {
    mode: 'free', frame: 'world', ankle, pole,
    thighTwist: t => sign*(-1.2+1.6*lift(t)**2), kneeTwist: sign*3.34,
    rot: [[X,t => -88*lift(t)], [Y,90]],
  };
}
const motion = build(8, {
  pelvis: [0,.1163,0],
  hips: { up: [-1,0,0], front: Y, rot: [[Z,16.5]] },
  chest: { body: [[Z,-26.58]], waist: [[Z,14.78]] },
  hands, feet, constraints: [], solve: { vars: [], reg: {} },
}, { liftR, liftL, lift: t => Math.max(liftR(t), liftL(t)) });
// Follow each instep with the V6 shoe profile. The band is held under
// the outer edges of the soles. Its free span joins the medial edges.
const profile = [[62.3,-67],[62,-55],[48,-22],[29,-4],[1,-1.6],[-39,-6],[-62,-35],[-73,-57],[-73,-71]];
const sleeve = (side,sign) => profile.map(([x,y]) =>
  ({ bone: side+'Foot', offset: [sign*x/1000,y/1000,.115] }));
// A thinner return lies flat under the soles. Offset it toward the heels
// where it emerges, keeping both spans apart as either shoe turns up.
const under = (side,sign) => [[-73,-71,115],[-73,-81,115],[-72,-84.65,115],
  [62,-84.65,115],[65,-81,98],[64,-60,85]].map(([x,y,z]) =>
    ({ bone: side+'Foot', offset: [sign*x/1000,y/1000,z/1000] }));
const back = [...under('right',1),...under('left',-1).reverse()];
const points = [...sleeve('left',-1).reverse(), ...sleeve('right',1)];
const props = [
  previous.props[0],
  ...points.slice(1).map((to,i) => ({
    type: 'band', required: true, from: points[i], to, r: .0065, colour: '#7a4a32',
  })),
  ...back.slice(1).map((to,i) => ({
    type: 'band', required: true, from: back[i], to,
    r: [0,4,5,6,10].includes(i) ? .004 : .0006, colour: '#7a4a32',
  })),
];

export default {
  ...previous, id: 'h-supine-band-march-r4', revisionOf: previous.id, props, breath: 0,
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { duration: 8, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  reviewed: false, releaseEligible: false,
};
