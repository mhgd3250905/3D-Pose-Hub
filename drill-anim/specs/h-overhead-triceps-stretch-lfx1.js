// h-overhead-triceps-stretch-lfx1 (legacy-fix r2 batch 2 item 2c, 2026-11-23, codex/legacy-fix-r2-b2): built on h-overhead-triceps-stretch-r4.js
// (unchanged file). Probe (probe2 + measure.py, V5 + crotchfix r2): the left hand that presses the right elbow ('扶肘') stayed 36-40 mm off
// the right upper arm on every frame (audit r2: 38 mm). Change: drill-anim/lib/lfx-offset-r1.mjs adds a per-frame world offset to the left
// palm target (hands.left.palmAt, world frame), keys = tools/legacy-fix-r2/b2/offset.py on the r4 probe dump (handL -> upperArmR, want 3 mm)
// at the six sampled frames (0..200 every 40), loop closed at t = duration with the t = 0 key; mostly 31-34 mm toward -Z (behind the
// head, where the right elbow is). Right arm, every other track, timeline and camera unchanged.
import base from './h-overhead-triceps-stretch-r4.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const KEYS = [[0.0, [-0.00909, -0.00717, -0.03093]], [1.3333, [-0.01112, -0.00504, -0.03294]], [2.6667, [-0.01124, -0.00641, -0.03424]], [4.0, [-0.01124, -0.00641, -0.03424]], [5.3333, [-0.00918, -0.00798, -0.03169]], [6.6667, [-0.00909, -0.00717, -0.03093]], [8, [-0.00909, -0.00717, -0.03093]]];
export default { ...addHandOffset(base, 'lfxElbowL', 'left', 'palmAt', KEYS), id: 'h-overhead-triceps-stretch-lfx1', revisionOf: 'h-overhead-triceps-stretch-r4' };
