// t-quadruped-neck-control 四点支撑颈部控制 (quadruped neck flexion control) · neck-relief r1 batch 2 (2026-12-01), backlog, not in
// any App. Standard: tools/neck-relief-r1/standards/t-quadruped-neck-control.md.
// On hands and knees (hands under the shoulders, knees under the hips; the w-bird-dog start pose). Head and back in one line, then
// the head slowly drops to look back toward the knees (about 35 deg), holds, and comes back up to the line, never above it (no
// looking up). The back of the neck works to control the head in a non-weight-bearing position. 2 reps per 12 s loop: down 0.5-2.0 s,
// hold to 3.0 s, up to 4.5 s, rest to 6.0 s.
// Head motion is V5-only (spec v5r2.head, tools/neck-relief-r1/v5/v5r2-ext.js). Frame: head +X, face down, body left -Z.
import { build } from '../lib/home-anim.mjs';
import { perFrame, win } from '../lib/flare2-r2.mjs';
import { quadBody, quadQa, MAT } from '../lib/neck-relief-floor-r1.mjs';
import { STATUS } from '../lib/neck-relief-r1.mjs';
const DUR = 12, REP = 6, FLEX = 35;
const downW = t => { const k = ((t % REP) + REP) % REP; return win(k, 0.5, 2.0) * (1 - win(k, 3.0, 4.5)); };
const P = build(DUR, quadBody(), { stretch: downW });
export default {
  id: 't-quadruped-neck-control', name: '四点支撑颈部控制', nameEn: 'Quadruped Neck Control',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, t => [+(FLEX * downW(t)).toFixed(2), 0, 0]) },
  highlight: { groups: ['trapezius'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.3 },
  // side view so the head line against the back reads
  camera: { dir: [-0.2, 0.35, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.13, k: 0.8, drift: 0, at: 2.5 },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 545 },
  stillAt: 2.5,
  shadow: { joints: ['rightPalm', 'leftPalm', 'rightKnee', 'leftKnee', 'pelvis', 'shoulderCenter'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.4, 0, 0] }],
  keyFrames: [0.2, 2.5, 5.5],
  qa: quadQa,
  neckRelief: { ...STATUS, batch: 2 },
};
