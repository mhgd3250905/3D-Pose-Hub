// h-db-glute-bridge 哑铃负重臀桥 (Dumbbell Glute Bridge) · fitness-b18 (2026-12-04, sandbox draft, Hark).
// Body = o-floor-glute-bridge (file unchanged): on the back on the mat, knees bent, both feet flat, hips lift until shoulders, hips and
// knees form one line, then lower. Changed: one dumbbell lies across the front of the hips (handle left-right, plates resting on the
// hip creases); both hands rest open on the handle just inside the plates and press it down
// (hips-frame hands, so they ride up with the hips; relaxed open V5 hands, no fist). The arm reach constraints of the base (palms on
// the mat) are switched off; the shoulders stay on the mat (base shoulder / head constraints).
// Frame (base): head -X, body front +Y (lying on the back), body left -Z. Loop 8 s, two reps: 0.3 rest / 1.2 lift / 1.0 hold / 1.3 lower / 0.2 rest.
import base from './o-floor-glute-bridge.js';
import { SHAPES, perFrame } from '../lib/flare2-r3.mjs';
const spec = structuredClone(base);
const ZREF = 0.17, YC = 0.935, HX = 0.062, PALM = 0.026;   // reference handle axis (rest z / y, hips frame), hand x, palm joint above the handle axis
// DZ: handle height above ZREF (m) every 0.1 s of one 4 s rep, measured so the plates just rest on the body (thigh tops at the bottom, where
// the folded thighs rise under the plates; the front of the pelvis at the top): sandbox prop-vs-body gap probe, see README.
const DZ = [0.0436, 0.0436, 0.0436, 0.0436, 0.0412, 0.0311, 0.0224, 0.0078, -0.0057, -0.0161, -0.019, -0.0183, -0.0183, -0.0196, -0.0202, -0.0194, -0.0194, -0.0194, -0.0194, -0.0194, -0.0194, -0.0194, -0.0194, -0.0194, -0.0194, -0.0194, -0.0202, -0.0201, -0.0191, -0.0185, -0.0188, -0.0189, -0.01, -0.0034, 0.0085, 0.0189, 0.034, 0.0413, 0.0436, 0.0436, 0.0436];
const dzKeys = []; for (const r of [0, 4]) DZ.forEach((v, i) => { if (i < 40) dzKeys.push([+(r + i * 0.1).toFixed(2), +(v / 0.1).toFixed(4), 'linear']); });
dzKeys.push([8, +(DZ[0] / 0.1).toFixed(4), 'linear']);
const sg = s => (s === 'left' ? 1 : -1);
for (const s of ['left', 'right']) {
  spec.pose.base.hands[s] = { mode: 'free', frame: 'hips', relax: 1,
    palmAt: [sg(s) * HX, YC, ZREF + PALM], finger: [-sg(s) * 0.25, -0.97, 0], normal: [0, 0, -1],
    wrist: [sg(s) * HX, YC + 0.07, ZREF + PALM], poleUp: [sg(s) * 0.6, 1.0, 0.1] };
}
spec.timeline.tracks.dbz = dzKeys;
spec.pose.deltas.dbz = { hands: { left: { palmAt: [HX, YC, ZREF + 0.1 + PALM] }, right: { palmAt: [-HX, YC, ZREF + 0.1 + PALM] } } };
const C = spec.pose.base.constraints;
C.forEach((c, i) => { if (c.type === 'reach') c.weight = 0; });
spec.id = 'h-db-glute-bridge'; spec.name = '哑铃负重臀桥'; spec.nameEn = 'Dumbbell Glute Bridge';
spec.v5r2 = { fps: 30, hands: { left: perFrame(8, () => SHAPES.relax), right: perFrame(8, () => SHAPES.relax) } };
spec.props = [...base.props, // dumbbell rigid in the right hand (hand-bone frame, from the probe: handle axis PALM below the palm, handle along body left-right)
  { type: 'dumbbell', length: 0.30, plate: 0.05, attach: 'rightHand', offset: [-0.0741, -0.0486, 0.0724], rot: [[[-0.5556, -0.5627, -0.6121], 123.704]] }];
spec.qa = { pins: ['footR', 'footL'].map(c => ({ c, when: 'always' })), allowContact: [...(base.qa.allowContact || []), 'handL|thighL', 'handR|thighR'] };
export default spec;
