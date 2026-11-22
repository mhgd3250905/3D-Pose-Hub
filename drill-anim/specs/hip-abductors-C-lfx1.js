// hip-abductors-C-lfx1 (legacy-fix r2 batch 2 item grip2, 2026-11-23, codex/legacy-fix-r2-b2): built on hip-abductors-C-r3.js (unchanged file).
// Both native hands hold the machine's two 32 mm handles, but V5 drew both as its plain open hand (grip-rules: 'two native machine
// handles', v5.grip was one side only). hark-sk 2026-11-23 approved a two-side grip as a NEW opt-in option, default off, only for
// hip-abductors-C and glute-max-C: v5.grip (right) + v5.grip2 (left, tools/v5/runtime/v5-hub.js) wrap both V5 hands round a 32 mm handle
// with the grip1 constants of tools/legacy-fix-r2/b2/grip-rules.mjs (centre cx/cy = where the hub's native grasp-32mm holds its handle,
// thumb wrap -0.06 / lift 0.006, no V5 dumbbell). Pose, props, timeline and camera unchanged.
import base from './hip-abductors-C-r3.js';
const G = { dumbbell: false, cx: -0.09564, cy: -0.02992, r: 0.016, thumbXs: -0.06, thumbLift: 0.006 };
export default { ...base, id: 'hip-abductors-C-lfx1', revisionOf: base.id, v5: { ...(base.v5 || {}), grip: { side: 'right', ...G }, grip2: { side: 'left', ...G } } };
