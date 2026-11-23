// h-biceps-self-lfx1 (legacy-fix r2 batch 3b, 2026-11-23, codex/legacy-fix-r2-b3): built on h-biceps-self-r8.js (unchanged file).
// Left hand (the resisting hand on the right forearm) sank 14-18 mm into the right forearm (legacy-audit-r2). Additive left palmAt offset (chest
// frame, lfx-offset-r1) from the 6-frame V5 mesh probe: the palm comes out along the forearm skin normal to 2 mm off it (still in contact).
// Spec id stays 'h-biceps-self-r8': its required actionCorrective native-action-hand-pose-r2 (fitted left-hand finger pose) is
// pinned to that id (tools/action-completion-v3-r2/native-action-hand-pose-r2.mjs SPEC_IDS + manifest); lfxId names this file.
import base from './h-biceps-self-r8.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [0.01389, 0.01196, 0.00906]], [1.3333, [0.01365, 0.00994, 0.00549]], [2.6667, [0.00702, 0.00679, -0.00074]], [4.0, [0.00296, 0.00376, -0.00246]], [5.3333, [0.00504, 0.00552, -0.00192]], [6.6667, [0.0108, 0.01194, 0.00461]], [8.0, [0.01389, 0.01196, 0.00906]]];
export default { ...addHandOffset(base, 'lfxOffL', 'left', 'palmAt', K0), id: base.id, lfxId: 'h-biceps-self-lfx1', revisionOf: 'h-biceps-self-r8' };
