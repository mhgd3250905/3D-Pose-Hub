// s-figure4-lfx1 (legacy-fix r2 batch 2 item 2b, 2026-11-23, codex/legacy-fix-r2-b2): built on s-figure4-r2-et1-sc2-fa1-ak6.js (unchanged file).
// Both hands hold the supporting thigh behind the knee; V5 drew two flat open hands.
// hark-sk 2026-11-23 (approved with conditions): the 2b body-grasp actions render with tools/flare2-moves-r3/v5/render-masters-v5r2.mjs
// (V5 + the opt-in v5r2 finger extension, crotch patch r2 by its default) and curl the V5 fingers with v5r2.hands; same V5 look.
// Change: v5r2.hands left / right = the flare2-r2 'hook' shape (fingers wrapped round what they hold, thumb lightly in) on every frame.
// Pose, props, timeline, camera unchanged.
import base from './s-figure4-r2-et1-sc2-fa1-ak6.js';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
const D = base.timeline.duration, HOOK = () => mix({ hook: 1 });
export default { ...base, id: 's-figure4-lfx1', revisionOf: base.id, v5r2: { fps: 30, hands: { left: perFrame(D, HOOK), right: perFrame(D, HOOK) } } };
