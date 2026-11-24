import previous from './h-kneeling-thread-needle-vfix1.js';

const spec = structuredClone(previous);
spec.id = 'h-kneeling-thread-needle-vfix2';
spec.revisionOf = previous.id;

const track = (points) => points.map(([frame, weight]) => [frame / 30, weight, 'linear']);
// The arm first reaches across on the existing path. Rotate the elbow while the
// torso is still high, then lower the rib cage, head and open hand together.
const turns = [
  { frame: 90, pole: [-.4, 1.6, .2], lift: 0 },
  { frame: 94, pole: [-.31734, 1.42203, .21996], lift: .5 },
  { frame: 97, pole: [-.33700, 1.26975, .18922], lift: 1 },
  { frame: 101, pole: [-.26717, 1.15377, .12480], lift: .5 },
  { frame: 104, pole: [-.21096, 1.22009, .03196], lift: 0 },
];
for (let i = 1; i < turns.length; i++) {
  const key = 'elbowTurn' + i;
  const { pole, lift } = turns[i];
  spec.pose.deltas[key] = { hands: { right: { free: {
    poleUp: pole, wrist: [-.24-.012*lift, .047+.039*lift, -.30-.026*lift],
  } } } };
  const enter = turns.map((p, j) => [p.frame, j === i ? 1 : 0]);
  spec.timeline.tracks[key] = track([...enter, ...enter.slice().reverse().map(([f,w]) => [240-f,w])]);
}
spec.timeline.tracks.kneeSettle = track([[0,0],[90,0],[98,1],[142,1],[150,0],[240,0]]);
spec.pose.deltas.kneeSettle = { pelvis: [{}, .400] };
spec.timeline.tracks.settle = [[0,0],[104,0],[118,1],[122,1],[136,0],[240,0]]
  .map(([frame, weight]) => [frame / 30, weight, 'smooth']);
spec.pose.deltas.settle = {
  chest: { body: [[{}, -24]], waist: [[{}, 4]] },
  hands: {
    left: { clear: -.039 },
    right: { free: { wrist: [-.230,-.045,-.290] } },
  },
};
export default spec;
