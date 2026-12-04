// h-db-sumo-deadlift 哑铃相扑硬拉 (dumbbell sumo deadlift) · fitness-b12 (Hark, 2026-12-04, branch qua/fitness-b12-hark).
// Wide stance, toes turned out. Both hands hold one dumbbell upright by its top end (palms facing each other on either side of the
// top head), hanging between the legs on straight arms. Push the hips back and bend the knees (knees over the toes) to lower the
// dumbbell to mid-shin with a flat back, then stand up tall. Head and neck stay in line with the trunk.
// 8 s loop = 2 reps of 4 s: still 0-0.4 s, down 0.4-1.9 s, hold 1.9-2.3 s, up 2.3-3.6 s, still 3.6-4.0 s; t = 0 = 8 s.
// Closed form on the training-human-v3-armfix rest, no solver. Stance as the b10/b11 horse stance (free world ankles, knee pole
// out over the toes) at ankles +-FX, toes TOE deg out; pelvis moves back by ZB * d and down until the knee reads the target
// (KT top -> KB bottom); hips hinge H0 -> H1 deg forward, chest locked to the pelvis (flat back). Arms hang straight down in the
// world (converging IN deg toward the midline, FW0 -> FW1 deg forward of vertical so the dumbbell clears the hips at the top), elbows ELB deg, palms facing in. Dumbbell = a world-level 'follow' prop centred
// between the wrists (upright), so it hangs between the palms.
// Round 2: round 1 (elbow pit straight forward) read V5 pinch 0.837-0.849; the pit is now turned PIT deg toward the midline (as the
// b11 front raise fix).
import { build } from './_home-armfix-r1.mjs';
import { win } from './_fb3h-body.mjs';
import { armOf, handOf } from './_fb11h-raise.mjs';
import { ANK_Y, hipsOf, pelvisYFor, worldToChest, REST, sg, r4, nrm, D2R } from './_fb12h.mjs';

const DUR = 8, REP = 4;
export const CAL = { FX: 0.30, FZ: 0.02, TOE: 22, KT: 173, KB: 112, H0: 2, H1: 40, ZB: 0.10, IN: 16, FW0: 20, FW1: 4, ELB: 5, PIT: 25, KPX: 1.0 };
export const dOf = t => { const x = ((t % REP) + REP) % REP; return x < 1.9 ? win(x, 0.4, 1.9) : 1 - win(x, 2.3, 3.6); };
const ank = s => [sg(s) * CAL.FX, ANK_Y, CAL.FZ];
export const hingeOf = d => CAL.H0 + (CAL.H1 - CAL.H0) * d;
export const pelvisOf = d => { const z = REST.pelvis[2] - CAL.ZB * d, h = hipsOf(hingeOf(d));
  return r4([0, pelvisYFor(0, z, h, 'left', ank('left'), CAL.KT + (CAL.KB - CAL.KT) * d), z]); };
export function armL(d, s) {
  const g = sg(s), fw = (CAL.FW0 + (CAL.FW1 - CAL.FW0) * d) * D2R, dn = worldToChest([0, -Math.cos(fw), Math.sin(fw)], hingeOf(d));
  const a = nrm([dn[0] - g * Math.tan(CAL.IN * D2R), dn[1], dn[2]]);
  return armOf(s, a, worldToChest(nrm([-g * Math.tan(CAL.PIT * D2R), 0, 1]), hingeOf(d)), [-g, 0, 0], CAL.ELB);
}
const hand = s => handOf(s, t => armL(dOf(t), s));
const foot = s => ({ mode: 'free', frame: 'world', ankle: r4(ank(s)), rot: [[[0, 1, 0], sg(s) * CAL.TOE]], pole: r4([sg(s) * CAL.KPX, 0.5, 0.9]) });
const P = build(DUR, {
  pelvis: t => pelvisOf(dOf(t)), hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +hingeOf(dOf(t)).toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { down: dOf });
export const probe = { dOf, pelvisOf, armL, hingeOf };
export default {
  id: 'h-db-sumo-deadlift', name: '哑铃相扑硬拉', nameEn: 'Dumbbell Sumo Deadlift',
  sourceBatch: 'fitness-b12',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'quadriceps', 'adductors', 'erectors'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
  camera: { dir: [-1, 0.15, 0.6], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 2.1, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.1,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'dumbbell', length: 0.30, plate: 0.040, follow: [{ bone: 'leftHand' }, { bone: 'rightHand' }], offset: [0, -0.20, 0], rot: [[[0, 0, 1], 90]] }],
  keyFrames: [0.2, 2.1, 3.0],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
