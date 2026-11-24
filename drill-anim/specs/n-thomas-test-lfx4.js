// n-thomas-test-lfx4 (legacy-fix r2 batch 2 item 2b, new hark-sk wording 2026-11-23, codex/legacy-fix-r2-b2): built on n-thomas-test-r3-sc1.js
// (unchanged file). lfx1-lfx3 hooked the fingers round the left shin; the left hook still read 7.7 mm into it after two offset rounds.
// New wording: no hook - a closed flat hand, fingers together laid on the front of the shin.
// Change: v5r2.hands left / right = 'together' (fingers straight and adducted, a slight curl that follows the shin, thumb alongside) on
// every frame (render-masters-v5r2, crotch patch r2 by its default, same V5 look). Pose, props, timeline, camera unchanged; the contact
// offset is lfx5.
import base from './n-thomas-test-r3-sc1.js';
import { perFrame } from '../lib/flare2-r2.mjs';
const D = base.timeline.duration;
export const TOGETHER = [8, 10, 5, -4, 8, 10, 5, 0, 9, 11, 5, -4, 10, 12, 5, -7, 0, 14, 6];
export default { ...base, id: 'n-thomas-test-lfx4', revisionOf: base.id, v5r2: { fps: 30, hands: { left: perFrame(D, () => TOGETHER.slice()), right: perFrame(D, () => TOGETHER.slice()) } } };
