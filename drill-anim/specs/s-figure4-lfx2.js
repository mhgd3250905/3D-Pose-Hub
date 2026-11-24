// s-figure4-lfx2 (legacy-fix r2 batch 2 item 2b, 2026-11-23, codex/legacy-fix-r2-b2): built on s-figure4-lfx1 (unchanged file; render-masters-v5r2,
// crotch patch r2 by its default). lfx1 sandbox probe2 + measure: the 'hook' fingers were on every frame, so on the rest frames (hands flat on
// the mat beside the hips, f0 / f200) the curled fingertips went 11 mm into the floor, and while holding the left thigh the right hand's hooked
// fingers went 22 mm into the thigh (f160) and 6 mm into the trunk (f80).
// Change: (1) v5r2.hands hook weight = the spec's own 'open' track (0 at rest -> 1 while the hands pull the thigh), so the hands are flat on the
// mat and close only while holding; (2) one additive palmAt offset on the right hand (drill-anim/lib/lfx-offset-r1.mjs, world frame, sampled
// every 40 frames, linear, loop closed) from tools/legacy-fix-r2/b2/offset.py on the lfx1 dump, only on the frames where it was inside the
// left thigh / trunk (to 2 mm clear; zero elsewhere). Pose, props, timeline, camera unchanged.
import base from './s-figure4-lfx1.js';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const D = base.timeline.duration, OPEN = base.timeline.tracks.open;
const openAt = t => { for (let i = 1; i < OPEN.length; i++) if (t <= OPEN[i][0]) { const [t0, a] = OPEN[i - 1], [t1, b] = OPEN[i]; return a + (b - a) * (t - t0) / (t1 - t0); } return OPEN[OPEN.length - 1][1]; };
const HOOK = t => mix({ hook: Math.min(1, Math.max(0, openAt(t))) });
const KR = [[0.0, [0, 0, 0]], [1.3333, [0, 0, 0]], [2.6667, [-0.00069, 0.00778, 0.00185]], [4.0, [-0.00032, 0.00168, 0.00276]], [5.3333, [-0.00717, 0.01199, 0.01946]], [6.6667, [0, 0, 0]], [8, [0, 0, 0]]];   // gated by measure.py: only f80 (trunk) / f120, f160 (left thigh); offset.py signs at 50+ mm are unreliable
const s = addHandOffset(base, 'lfxOffR', 'right', 'palmAt', KR);
export default { ...s, id: 's-figure4-lfx2', revisionOf: 's-figure4-lfx1', v5r2: { fps: 30, hands: { left: perFrame(D, HOOK), right: perFrame(D, HOOK) } } };
