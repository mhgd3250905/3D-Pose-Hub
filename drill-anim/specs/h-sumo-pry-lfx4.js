// h-sumo-pry-lfx4 (legacy-fix r2 batch 3b round 2, 2026-11-23, codex/legacy-fix-r2-b3): built on h-sumo-pry-lfx2.js (unchanged file).
// Palms pressed together at the chest sat 14-30 mm inside the chest (legacy-audit-r2 14/15 mm; V5 mesh probe 19-30 mm, forearms too).
// One shared additive palmAt offset for both hands (chest frame, lfx-offset-r1): the mean of the two per-hand offsets from
// tools/legacy-fix-r2/b2/offset.py (torso, 2 mm off the skin) with the sideways part dropped, so the palms move forward together and stay
// pressed against each other. Round 2: lfx3 left the deepest phase (t = 0 / 4 s) still 7 mm in (the probe's 30 mm depth cap), so
// those keys move 11 mm further forward. Pose otherwise unchanged.
import base from './h-sumo-pry-lfx2.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K = [[0.0, [0.0, 0.00096, 0.04275]], [1.3333, [0.0, -0.00081, 0.02509]], [2.6667, [0.0, -0.00065, 0.02116]], [4.0, [0.0, 0.00096, 0.04275]], [5.3333, [0.0, -0.00085, 0.02504]], [6.6667, [0.0, -0.00067, 0.02115]], [8.0, [0.0, 0.00096, 0.04275]]];
export default { ...addHandOffset(addHandOffset(base, 'lfxOffL', 'left', 'palmAt', K), 'lfxOffR', 'right', 'palmAt', K), id: 'h-sumo-pry-lfx4', revisionOf: 'h-sumo-pry-lfx2' };
