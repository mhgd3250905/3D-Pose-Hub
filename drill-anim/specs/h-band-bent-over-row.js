// h-band-bent-over-row 踩带俯身双臂划船 (bent-over two-arm band row, band under the feet) · fitness-b8 (Hark, 2026-12-04, branch
// qua/fitness-b8-hark).
// A long resistance band stepped on under the middle of both feet (feet hip-width), one end in each fist; no anchor: the band is
// held down by the feet only. Knees soft, hinge at the hips to a ~45 deg flat-back trunk, head and neck in line with the trunk, arms
// long under the shoulders. 1) Row both hands up toward the lower ribs, elbows travelling back close to the body; 2) pause 0.4 s;
// 3) lower until the arms are straight again. Trunk, hips and knees still. 2 reps in 10 s, same tempo as h-db-bent-over-row.
// Body, legs and the arm path are those of h-db-bent-over-row (this batch, imported: hinge / armRow / bodyBase) with this action's
// palm set-up (CALB: SUP / ROLL, see the batch README). V5 hands: v5.grip right + v5.grip2 left (the fitness-b5..b7 fist channel, no
// dumbbell). Band: one `band` prop from each fist channel down to the sole of the same foot, and one across under both soles.
// Frame: +Z front, +X = body left, floor y = 0.
import { build } from './_home-armfix-r1.mjs';
import { CAL, rOf, bodyBase, V5GRIP, CAMERA, H0, armRow } from './h-db-bent-over-row.js';

const DUR = 10;
export const CALB = { ...CAL, SUP: 0, ETW: 1 };
const P = build(DUR, bodyBase(rOf, CALB), { pull: rOf });
export const probe = { rOf, H0, arm: (r, s) => armRow(r, s, CALB) };
const FIST = s => ({ bone: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, 0] });
const SOLE = s => ({ bone: s + 'Foot', offset: [0, -0.02, 0.06] });
const BAND = { r: 0.008, sag: 0, colour: '#b5523f' };
export default {
  id: 'h-band-bent-over-row', name: '踩带俯身双臂划船', nameEn: 'Bent-Over Band Row (Band Under Feet)',
  sourceBatch: 'fitness-b8',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: V5GRIP,
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['lats', 'scapular'], side: 'both', pulseTrack: 'pull', pulseBase: 0.35 },
  camera: CAMERA,
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'band', from: FIST('left'), to: SOLE('left'), ...BAND }, { type: 'band', from: FIST('right'), to: SOLE('right'), ...BAND },
    { type: 'band', from: SOLE('left'), to: SOLE('right'), ...BAND }],
  keyFrames: [0.3, 1.2, 2.0, 3.4],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
