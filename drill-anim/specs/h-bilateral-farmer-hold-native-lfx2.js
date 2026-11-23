// h-bilateral-farmer-hold-native-lfx2 (legacy-fix r2 batch 2 / 2a closeout, 2026-11-23): lfx1 (hub fist + dumbbell) sat the fists 26-27 mm into the thighs
// (the V5 open hand was 23 mm clear). Per-hand world wrist offset (tools/legacy-fix-r2/b2/offset.py, want 4 mm off the thigh) via
// drill-anim/lib/lfx-offset-r1.mjs; static hold, so the offset is constant. Everything else as lfx1.
import base from './h-bilateral-farmer-hold-native-lfx1.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [0.03066, 0.00041, -0.00278]], [1.3333, [0.03066, 0.00041, -0.00278]], [2.6667, [0.03066, 0.00041, -0.00278]], [4.0, [0.03066, 0.00041, -0.00278]], [5.3333, [0.03066, 0.00041, -0.00278]], [6.6667, [0.03066, 0.00041, -0.00278]], [8.0, [0.03066, 0.00041, -0.00278]]];
const K1 = [[0.0, [-0.02977, 0.00086, -0.00331]], [1.3333, [-0.02977, 0.00086, -0.00331]], [2.6667, [-0.02977, 0.00086, -0.00331]], [4.0, [-0.02977, 0.00086, -0.00331]], [5.3333, [-0.02977, 0.00086, -0.00331]], [6.6667, [-0.02977, 0.00086, -0.00331]], [8.0, [-0.02977, 0.00086, -0.00331]]];
export default { ...addHandOffset(addHandOffset(base, 'lfxOffL', 'left', 'wrist', K0), 'lfxOffR', 'right', 'wrist', K1), id: 'h-bilateral-farmer-hold-native-lfx2', revisionOf: 'h-bilateral-farmer-hold-native-lfx1' };
