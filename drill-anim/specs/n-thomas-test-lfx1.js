// n-thomas-test-lfx1 (legacy-fix r2 batch 2 item 2b, 2026-11-23, codex/legacy-fix-r2-b2): built on n-thomas-test-r3-sc1.js (unchanged file).
// Both hands hug the bent knee to the chest; V5 drew two flat open hands on the shin.
// hark-sk 2026-11-23 (approved with conditions): the 2b body-grasp actions render with tools/flare2-moves-r3/v5/render-masters-v5r2.mjs
// (V5 + the opt-in v5r2 finger extension, crotch patch r2 by its default) and curl the V5 fingers with v5r2.hands; same V5 look.
// Change: v5r2.hands left / right = the flare2-r2 'hook' shape (fingers wrapped round what they hold, thumb lightly in) on every frame.
// Pose, props, timeline, camera unchanged.
import base from './n-thomas-test-r3-sc1.js';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
const D = base.timeline.duration, HOOK = () => mix({ hook: 1 });
export default { ...base, id: 'n-thomas-test-lfx1', revisionOf: base.id, v5r2: { fps: 30, hands: { left: perFrame(D, HOOK), right: perFrame(D, HOOK) } } };
