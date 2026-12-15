import original from './h-standing-single-arm-band-curl.js';
import bilateral from './h-band-biceps-curl-r7.js';

const spec = structuredClone(original);
spec.id = 'h-standing-single-arm-band-curl-r2';
spec.revisionOf = original.id;
spec.alignBendPlanes = true;

// Reuse the bilateral revision's fixed elbow and supinated wrist path on the working side.
const { hands } = spec.pose.base;
hands.right = structuredClone(bilateral.pose.base.hands.right);
for (const name of Object.keys(original.pose.deltas)) {
  if (bilateral.pose.deltas[name].hands?.right) {
    spec.timeline.tracks[name] = structuredClone(bilateral.timeline.tracks[name]);
  }
}

// Align the elbow hinges, and put the fist's axial rotation in the forearm.
Object.assign(hands.left, { upperArmTwist: -6.72, elbowTwist: -15.28 });
Object.assign(hands.right, { upperArmTwist: 6.72, elbowTwist: 0 });
const rollAt = [
  [0, 115.83], [.026, 112.38], [.10, 107.33], [.216, 104.42],
  [.44, 103.16], [.68, 103.94], [.875, 105.93], [1, 108.35],
];
function forearmRoll(curl) {
  const upper = rollAt.findIndex(([phase]) => phase >= curl);
  if (upper <= 0) return rollAt[upper === 0 ? 0 : rollAt.length - 1][1];
  const [a, low] = rollAt[upper - 1], [b, high] = rollAt[upper];
  return low + (high - low) * (curl - a) / (b - a);
}
spec.timeline.tracks.rightForearmRoll = spec.timeline.tracks.curl.map(
  ([time, curl, easing]) => [time, forearmRoll(curl), easing],
);
spec.pose.deltas.rightForearmRoll = { hands: { right: { elbowTwist: 1 } } };


// The unloaded span keeps its full diameter; the strand is compressed under the soles.
const [gripBand, workingBand, entryBand, soleBand] = spec.props;
const rightSole = { ...entryBand.to, offset: [0, -.08252, .060] };
const leftSole = { ...rightSole, bone: 'leftFoot' };
const floorEntry = [-.202, .0015, .060];
spec.props = [
  gripBand,
  workingBand,
  { ...entryBand, to: floorEntry, r: .004 },
  { ...entryBand, from: floorEntry, to: rightSole, r: .0015 },
  { ...soleBand, from: rightSole, to: leftSole, r: .0015 },
];


export default spec;


