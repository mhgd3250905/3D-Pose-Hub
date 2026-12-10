// Shared pose + timeline for EP.948 @cause new animation "sit-slouch" (draft).
// Facing +Z, body left +X, head +Y. Chair backrest stands at local -Z (behind the seated person).
// Motion: stand in front of the chair -> sit down -> lean back onto the backrest -> settle ->
// slowly slouch (posterior pelvic tilt + rounded upper back, torso falls forward ~25deg, hands on thighs).
// The chair is static; only the torso and legs move. Feet stay planted (floor pins).
// NOTE: this is NEW animation (no sit-slouch exists in the library) -> draft only, awaiting 开哥 review.
import { build, keys, r4, sg, lerp } from '../../../drill-anim/lib/home-anim.mjs';

export const DUR = 11;
export const FPS = 30;

// scalar timelines (seconds). keys() eases with a cosine between keys and wraps at DUR.
const rise     = keys([[0, 1], [0.3, 1], [1.8, 0], [DUR, 0]], DUR);       // 1 = standing, 0 = fully seated
const backLean = keys([[0, 0], [1.8, 0], [2.8, -10], [DUR, -10]], DUR);   // negative = trunk leans back onto the backrest
const slouch   = keys([[0, 0], [5.0, 0], [10.5, 1], [DUR, 1]], DUR);      // 0..1 posterior pelvic tilt + forward round

export const effort = keys([[0, 0], [5.0, 0.1], [10.5, 1], [DUR, 1]], DUR); // highlight intensity follows the slouch

const hipsTilt  = t => -16 * slouch(t);                 // posterior pelvic tilt (deg about X)
const waistBend = t => backLean(t) + 26 * slouch(t);    // + = waist rounds forward
const pelvisY   = t => 0.588 + 0.296 * rise(t);         // hip height: seated ~0.588 m, standing ~0.884 m
const pelvisZ   = t => 0.05 + 0.29 * rise(t) + 0.03 * slouch(t); // seated back over the seat, standing over the feet

const hand = (s) => {
  const k = sg(s); // +1 for the body's left, -1 for the right
  return {
    mode: 'free', frame: 'world',
    palmAt: t => { const r = rise(t); return r4(lerp([k * 0.115, 0.635, 0.30], [k * 0.20, 0.95, 0.37], r)); },
    wrist:  t => { const r = rise(t); return r4(lerp([k * 0.115, 0.655, 0.245], [k * 0.20, 0.97, 0.315], r)); },
    finger: [0, -0.4, 1], normal: [0, -1, 0.05], pole: [k * 0.5, 0.8, -0.2],
  };
};

export function makePose() {
  return build(DUR, {
    pelvis: t => r4([0, pelvisY(t), pelvisZ(t)]),
    hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], hipsTilt]] },
    chest: { waist: [[[1, 0, 0], waistBend]] },
    hands: { left: hand('left'), right: hand('right') },
    feet: {
      left:  { mode: 'floor', at: [0.14, 0.34], heading: 5,  pitch: 0, pole: [0.2, 0.5, 1.1] },
      right: { mode: 'floor', at: [-0.14, 0.34], heading: -5, pitch: 0, pole: [-0.2, 0.5, 1.1] },
    },
    constraints: [],
    solve: { vars: [], reg: {} },
  }, { effort });
}
