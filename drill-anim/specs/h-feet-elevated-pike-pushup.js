import elevatedPikeHold from './t-elevated-pike-hold.js';
import { keys, track } from './_home-armfix-r1.mjs';

const duration = 8;
const down = keys([
  [0, 0], [0.55, 0], [2.03, 1], [2.35, 1], [3.58, 0],
  [4.55, 0], [6.03, 1], [6.35, 1], [7.58, 0],
], duration);
const spec = structuredClone(elevatedPikeHold);
const base = spec.pose.base;
const footX = 0.87;

// Bring the chair in so the hips stay piked at the bottom of the press.
for (const foot of Object.values(base.feet)) foot.at[0] = footX;
spec.props.find(prop => prop.type === 'chair').at[0] = footX + 0.06;
delete base.shoulders;

base.constraints[0].angle = 173;
base.constraints[1].angle = 173;
base.constraints[4].value = 0.04;
base.constraints[4].weight = 0.65;
for (const hand of Object.values(base.hands)) {
  delete hand.upperArmTwist;
  delete hand.elbowTwist;
}
spec.id = 'h-feet-elevated-pike-pushup';
spec.name = '脚垫高派克俯卧撑';
spec.nameEn = 'Feet-Elevated Pike Push-Up';
spec.alignBendPlanes = true;
spec.timeline = { duration, tracks: { down: track(duration, down) } };
spec.pose.deltas = {
  down: { constraints: [{ angle: 107 }, { angle: 107 }, {}, {}, { value: -0.06 }] },
};
spec.highlight = { groups: ['deltoids', 'triceps'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 };
spec.camera = { ...spec.camera, dir: [-0.22, 0.18, 1], at: 2.12, pad: 0.20 };
spec.stillAt = 2.12;
spec.keyFrames = [0, 0.55, 1.23, 2.12, 2.35, 3.58, 4.55, 5.23, 6.12, 6.35, 7.58, 8];
spec.qa = {
  ...spec.qa,
  straight: [
    { j: 'elbow.right', min: 169, when: 'params.down<0.001' },
    { j: 'elbow.left', min: 169, when: 'params.down<0.001' },
    { j: 'knee.right', min: 169 },
    { j: 'knee.left', min: 169 },
  ],
};
delete spec.flare2;
export default spec;

