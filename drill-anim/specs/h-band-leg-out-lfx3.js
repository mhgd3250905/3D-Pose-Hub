// One right-leg sweep. Keep r3's neutral fist tracks and lfx2's V5 grip.
import source from './h-band-leg-out-lfx2.js';
import { REST, TH, SH, reach } from './_fb4a-body.mjs';

const s = structuredClone(source);
s.id = 'h-band-leg-out-lfx3';
s.revisionOf = source.id;
s.fps = 30;
s.reviewed = false;
s.releaseEligible = false;
s.alignBendPlanes = true;
const { base, deltas } = s.pose;
const { tracks } = s.timeline;

// Settle the head, pelvis, open palm and extended heel on the mat.
// The former forearm roll was for the old swing-only solver.
base.pelvis[1] = .11085;
base.feet.left.ankle = [.0815, .09225, -.0538];
base.hands.left.palmAt[1] = .00505;
base.hands.left.elbowTwist = 0;
base.hands.right.upperArmTwist = -20;
base.hands.right.elbowTwist = -15;
s.v5.headFlexDeg = -11.6;

// Keep the original 8 s loop and the full 4–58° sweep. Stop at 55°,
// then let the band out for the last 3° of the exhale. Interpolate all
// r3 wrist and fist axes together, so the grip follows the forearm.
const ref = source.timeline.tracks;
const hip = REST.hip('right');
const span = reach(TH, SH, 175);
const reachX = hip[1] - ref.k10[0][1];
const radius = Math.sqrt(span ** 2 - reachX ** 2);
for (let i = 0; i < tracks.open.length; i++) {
  const [t, progress] = ref.open[i];
  const u = Math.max(0, Math.min(1, t - 3.7));
  const open = t < 5.3 ? (17 * progress + u*u*(3 - 2*u)) / 18 : progress;
  if (open > 0 && open !== progress) {
    const j = ref.open.findIndex(([, v]) => v >= open);
    const w = (open - ref.open[j-1][1]) / (ref.open[j][1] - ref.open[j-1][1]);
    for (let k = 0; k < 9; k++) {
      const key = 'k' + k, a = ref[key][j-1][1], b = ref[key][j][1];
      tracks[key][i][1] = a + w*(b - a);
    }
    tracks.open[i][1] = open;
  }
  const sweep = 4 + 54 * open;
  const rad = sweep * Math.PI / 180;
  tracks.k9[i][1] = hip[0] - radius * Math.sin(rad);
  tracks.k11[i][1] = hip[2] + radius * Math.cos(rad);
  tracks.k12[i][1] = -sweep;
}

// Point the knee toward the head, and move the shoe with this shin.
// Discard the old pole and the old bent-knee shoe compensations.
base.feet.right.poleLow = [hip[0], hip[1] + .5, hip[2]];
base.feet.right.rot = [[[0,0,1],77], [[-1,0,0],0]];
deltas.k12 = { feet: { right: { rot: [{}, [{}, 1]] } } };
for (const k of ['k13','k14','k15','fa1R0','fa1R1','fa1R2']) {
  delete deltas[k];
  delete tracks[k];
}

// Two distinct 16 mm strands in the native 32 mm channel. Keep both
// exits on the little-finger side, then wrap around the V5 forefoot.
const [mat, grip, inner, outer, , , wrap] = s.props;
const shoe = [
  [59,-41], [62,-65], [61,-84], [52,-92.2],
  [-65,-92.2], [-73,-84.5], [-74.1,-65],
].map(([x,y]) => ({ bone: 'rightFoot', offset: [x/1000, y/1000, .1] }));
function strand(dx, dy, to) {
  const point = ({ bone, offset: [x,y,z] }) => ({ bone, offset: [x + dx, y + dy, z] });
  const exit = point(inner.to);
  return [{ ...inner, from: point(inner.from), to: exit }, { ...outer, from: exit, to }];
}
s.props = [
  { ...mat, at: [.05,0,.06], size: [1.9,1.24,.006] }, grip,
  ...strand(-.00575, -.008, shoe[0]), ...strand(-.0029, .008, shoe.at(-1)),
  ...shoe.slice(1).map((to,i) => ({ ...wrap, from: shoe[i], to })),
];
export default s;
