import previous from './h-overhead-triceps-stretch-vision-r1.js';

const spec = structuredClone(previous);
spec.id = 'h-overhead-triceps-stretch-vfix2';
spec.revisionOf = previous.id;
spec.v5 = { ...previous.v5, scapulaShift: true };

// World-space wrist / palm, elbow pole, fingertip and palm-normal directions.
// Raise the working arm to the side first; fold its forearm behind the head
// while the opposite hand approaches over the forehead.
const right = (wrist, pole, finger, normal) => ({
  mode: 'free', frame: 'world', wrist, pole, finger, normal, relax: 0.85,
});
const left = (palmAt, pole, finger, normal) => ({
  mode: 'free', frame: 'world', palmAt, pole, finger, normal, relax: 0.85,
});
const downR = right([-.222,.886,.018],[-.26,1.12,-.04],[.12,-.99,.03],[.99,.12,0]);
const downL = left([.222,.823,.02],[.26,1.12,-.04],[-.12,-.99,.03],[-.99,.12,0]);
const finalR = right([-.095,1.485,-.130],[-.1395,1.6703,.0016],[.43,-.90,.045],[0,0,1]);
const finalL = left([-.0981,1.6981,.1004],[.14,1.8176,.2413],[-.8194,-.8733,-.80],[0,-1,.1315]);
const poses = [
  { f: 0, right: downR, left: downL },
  { f: 18, right: downR, left: downL },
  { f: 38,
    right: right([-.507,1.402,.14],[-.423,1.35,.038],[-.93,.22,.29],[.20,-.22,.95]),
    left: left([.357,1.228,.222],[.351,1.24,.027],[.25,.3,.92],[-.94,.04,.34]) },
  { f: 57,
    right: right([-.206,1.733,.032],[-.242,1.609,-.036],[.11,.98,-.17],[.24,.13,.96]),
    left: left([.204,1.606,.206],[.31,1.53,.116],[-.33,.78,.52],[-.9,-.37,-.02]) },
  { f: 62,
    right: right([-.214,1.706,-.108],[-.228,1.651,.008],[-.57,.42,-.70],[.44,.83,.17]),
    left: left([.158,1.668,.175],[.29,1.61,.17],[-.49,.65,.53],[-.85,-.33,-.12]) },
  { f: 67,
    right: right([-.164,1.588,-.161],[-.185,1.667,.012],[-.12,-.94,-.32],[.37,-.34,.86]),
    left: left([.070,1.717,.173],[.245,1.647,.20],[-.70,.24,-.61],[-.37,-.90,.21]) },
  { f: 74,
    right: right([-.108,1.485,-.145],[-.156,1.6703,.0196],[.43,-.90,.045],[0,0,1]),
    left: left([-.052,1.727,.147],[.19,1.740,.241],[-.80,-.32,-.51],[.04,-.88,.47]) },
  { f: 90, right: finalR, left: finalL },
  { f: 239, right: finalR, left: finalL },
];
const keys = poses.filter((_, i) => i > 0);
spec.pose.base.hands = { right: downR, left: downL };
// Let both scapulae elevate with the reach. The working elbow rises above
// the forehead, allowing the assisting forearm to cross above the face.
spec.pose.base.shoulders = { left: [0, 0, 0], right: [0, 0, 0] };
spec.pose.deltas = { kn1y: previous.pose.deltas.kn1y };
spec.timeline.tracks = { stretch: previous.timeline.tracks.stretch, kn1y: previous.timeline.tracks.kn1y };
spec.pose.deltas.elevate = {
  shoulders: { left: [-.035,.075,.018], right: [.025,.058,.010] },
};
spec.timeline.tracks.elevate = [
  [0,0], [18,0], [38,0.18], [57,0.80], [74,1], [239,1],
].map(([frame, weight]) => [frame / 30, weight, 'smooth']);
for (const [i, p] of keys.entries()) {
  const key = 'reach' + p.f;
  spec.pose.deltas[key] = { hands: { right: p.right, left: p.left } };
  spec.timeline.tracks[key] = poses.map((step, j) => [step.f / 30, j === i + 1 ? 1 : 0, 'smooth']);
}
export default spec;
