// h-pike-scapular-elevation-lfx2 (legacy-fix r2 batch 2 item 2c follow-up, 2026-11-23, codex/legacy-fix-r2-b2): built on
// h-pike-scapular-elevation-lfx1 (unchanged file; v5.scapulaShift kept). lfx1 had both palms on the floor but the wrists bent back 82-86 deg
// (limit 75): the shoulders sit straight above the hands (shoulderCenter pinned at x 0.03, hands at x 0), so the forearm is vertical over a
// flat palm. Change: both floor hands moved 13 cm forward (away from the feet, at x 0 -> -0.13); the shoulderCenter pin, feet, timing,
// scapula track, camera unchanged, so the arms lean ~15 deg past vertical and the wrist opens by about as much.
import base from './h-pike-scapular-elevation-lfx1.js';
const s = structuredClone(base);
s.id = 'h-pike-scapular-elevation-lfx2'; s.revisionOf = base.id;
for (const side of ['left', 'right']) s.pose.base.hands[side].at = [-0.13, s.pose.base.hands[side].at[1]];
export default s;
