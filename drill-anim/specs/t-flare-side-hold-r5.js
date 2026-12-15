// Keep the two breathing cycles and the original raised-leg trajectory.
import previous from './t-flare-side-hold-r4-et1.js';

const s = structuredClone(previous);
s.id = 't-flare-side-hold-r5';
s.revisionOf = previous.id;
s.name = '直臂侧撑抬腿定格';
const { hands, feet } = s.pose.base;

// The floor preset leaves a gap under the V6 palm. Plant the wrist in
// world coordinates and share forearm rotation with the elbow plane.
hands.right = {
  mode: 'free', frame: 'world', wrist: [-.5, .02897, -.005],
  normal: [0, -1, 0], finger: [.425, 0, .905],
  pole: [-.705, .24, -.176], elbowTwist: -47,
};

// In chest space, aim up at the midpoint of the small breathing arc.
const radians = Math.PI / 180;
const angle = 80.3 * radians, pitch = 3 * radians;
const direction = [Math.sin(angle), Math.cos(angle) * Math.cos(pitch), -Math.cos(angle) * Math.sin(pitch)];
const shoulder = [.187907, 1.370247, -.004196];
hands.left.wrist = shoulder.map((v, i) => v + .4846 * direction[i]);
hands.left.finger = direction;
hands.left.normal = [0, -1, .32];

// Bring the lateral shoe edge and the outer forefoot to the floor
// together. Place the shoe slightly behind the hip to oppose the palm.
Object.assign(feet.right, { at: [.635, -.151], heading: 3, roll: 56, pitch: 4.1, floor: .00018 });
// Retain the authored hip and knee motion. Ease the lifted ankle out
// of the pointed position without rotating the entire raised leg.
feet.left.rot[3][1] = 24;

delete s.templateAdaptation;
s.reviewed = false;
s.releaseEligible = false;
export default s;
