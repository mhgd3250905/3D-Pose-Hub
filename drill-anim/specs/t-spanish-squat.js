// t-spanish-squat 西班牙深蹲 (Spanish squat, band behind the knees) · b-boy r1 batch 3 (2026-12-01), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-spanish-squat.md.
// A heavy loop band is anchored to a post in front at knee height and runs behind both knees. Leaning back into the band, the shins stay
// close to vertical while the hips sit back and down to about thighs-level (knees ~95 deg), trunk fairly upright, arms forward for
// balance; hold, then stand. The band takes the knees backward, so the quads work hard while the front of the knee is spared (a
// common rehab for patellar-tendon pain from floorwork and kneeling landings). 10 s loop: down 0.6-2.6 s, hold to 6.6 s, up to 8.6 s.
// Body of w-wall-sit without the wall (feet flat hip-width, knees over the ankles, arms forward). Frame: facing +Z, head +Y, body
// left +X. The band runs from the post (in front, +Z) round the back of each knee (four tubes per leg, see bands below).
import { build } from '../lib/home-anim.mjs';
import { win } from '../lib/flare2-r2.mjs';
import { REST, r4, sg } from '../lib/ss-geo.mjs';
import { STATUS } from '../lib/neck-relief-r1.mjs';
// PY0 = standing pelvis of the t-standing-* specs (straight knees); round 1 used 0.92 and stood with the knees at 145 deg
// AR 0.47: the arm-swing sweeps the wrist on a 0.482 m sphere, which the hub clamped as unreachable mid-swing (round 3, 28 frames)
const DUR = 10, AR = 0.47, PY0 = 0.957, FZ = 0.0, POST_Z = 0.95, POST_H = 0.75, TIE = 0.48;
const d = t => win(t, 0.6, 2.6) * (1 - win(t, 6.6, 8.6));
// hips sit back and down (w-wall-sit hold: pelvis 0.5476 high, 0.375 behind the toes' line); the trunk leans forward a little to balance
const pelvisAt = t => r4([0, PY0 + (0.595 - PY0) * d(t), 0.012 - 0.31 * d(t)]);
const lean = t => 16 * d(t);
// arms hang by the sides while standing and rise straight forward for balance as the hips sit back (round 2 held them bent at the
// chest while standing, elbows 75 deg)
const hand = (s) => { const S = REST.shoulder(s), down = [sg(s) * 0.035, -AR, 0.02], fwd = [-sg(s) * 0.03, 0, AR];
  const dir = t => { const a = 90 * d(t) * Math.PI / 180; return [down[0] * Math.cos(a) + fwd[0] * Math.sin(a), down[1] * Math.cos(a), down[2] * Math.cos(a) + fwd[2] * Math.sin(a)]; };
  return { mode: 'free', frame: 'chest', wrist: t => r4(S.map((x, i) => x + dir(t)[i])), finger: t => { const v = dir(t), l = Math.hypot(...v); return r4(v.map(x => x / l)); },
    normal: [-sg(s), 0, 0], poleUp: r4([sg(s) * 0.4, 1.15, -0.3]) }; };
const foot = s => ({ mode: 'floor', at: [sg(s) * 0.115, FZ], heading: sg(s) * 4, pitch: 0, poleLow: [sg(s) * 0.2, 0.6, 0.8] });
const P = build(DUR, {
  pelvis: pelvisAt,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[1, 0, 0], t => -6 * d(t)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { down: d });
// The band loops behind both knees: per leg one tube from the post to the OUTSIDE of the knee, one across the back of the knee to the
// inside, and one from the inside back to the post. Round 2 drew one straight tube to a point behind the knee, so in V5 it went through
// the front of the leg. Contacts are on the shin skin 3 cm below the knee joint (V5 measure there: radius ~45 mm out, ~50 mm behind,
// rest frame of the shin bone), so the band rides with the leg.
const R = 0.058, KD = -0.03;
const knee = (s, x, z) => ({ bone: s + 'Shin', offset: [sg(s) * x, KD, z] });
const outside = s => knee(s, R, 0), behind = s => knee(s, R * 0.35, -R), inside = s => knee(s, -R * 0.85, -R * 0.3);
const POST = s => [sg(s) * 0.04, TIE, POST_Z - 0.04];
const tube = (from, to) => ({ type: 'band', from, to, r: 0.011, sag: 0.0, colour: '#3f8a5a' });
const bands = s => [tube(POST(s), outside(s)), tube(outside(s), behind(s)), tube(behind(s), inside(s)), tube(inside(s), POST(s))];
export default {
  id: 't-spanish-squat', name: '西班牙深蹲', nameEn: 'Spanish Squat',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
  camera: { dir: [1, 0.2, 0.55], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.14, k: 0.85, drift: 0, at: 4.5, fitTimeline: true },
  frame: { mode: 'fit', width: 760, height: 860, cx: 512, cy: 530 },
  stillAt: 4.5,
  shadow: { joints: ['leftAnkle', 'rightAnkle', 'leftToe', 'rightToe', 'pelvis'], blobs: [], bands: [] },
  props: [
    { type: 'bandPost', at: [0, 0, POST_Z], height: POST_H, tieY: TIE, colour: '#3f8a5a' },
    ...bands('left'), ...bands('right'),
  ],
  keyFrames: [0.3, 4.5, 9.5],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [], allowContact: [] },
  neckRelief: { ...STATUS, batch: 3, series: 'bboy' },
};
