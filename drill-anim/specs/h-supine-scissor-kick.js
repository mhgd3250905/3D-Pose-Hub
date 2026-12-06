// h-supine-scissor-kick 仰卧剪刀腿 (Supine Scissor Kick) · fitness-r14 (2026-12-06, sandbox draft, Hark).
// Supine on the mat (head -X, face +Y, body left -Z), pelvis tucked a little so the lower back stays on the mat, head down,
// palms flat on the mat beside the hips. Both legs straight (knee >= 172 deg), heels hovering about 20-30 cm off the mat.
// The legs open sideways and close past the midline so they cross horizontally, one over the other; the leg on top alternates
// every cross (left on top, then right on top). Small height offset only so the crossing legs clear each other (not a flutter kick).
// Loop 5 s, two reps; one rep = one left-on-top cross + one right-on-top cross (2.5 s).
import { build, leg, r4, sg } from './_home-armfix-r1.mjs';
import { add, rotV } from './_fb4a-body.mjs';
const DUR = 5, CYC = 2.5;
const axisX = [1, 0, 0], axisZ = [0, 0, 1];
const hipPitch = -8, waistPitch = 6;
const ph = t => 2 * Math.PI * t / CYC;
const EM = 15, EA = 7;                                  // leg elevation (deg above horizontal): mean, +/- at the cross
const elev = (s, t) => EM + sg(s) * EA * Math.cos(ph(t));
const cross = t => Math.cos(2 * ph(t));                     // +1 crossed, -1 wide open
const abd = (s, t) => sg(s) * (3.5 - 11 * cross(t));        // deg; crossed = ~7.5 deg past straight (feet ~4 cm past the midline), open = ~14.5 deg out
const tp = (s, t) => elev(s, t) - hipPitch;
const foot = s => ({
  mode: 'free', frame: 'hips',
  ankle: t => { const { hip, ankle } = leg(s, tp(s, t), 3); const rel = [ankle[0] - hip[0], ankle[1] - hip[1], ankle[2] - hip[2]]; return r4(add(hip, rotV(rel, axisZ, abd(s, t)))); },
  rot: [[axisX, t => -tp(s, t) + 14], [axisZ, t => -abd(s, t)]],
  poleLow: [sg(s) * 0.14, 0.55, 0.90],
});
const H = s => ({ mode: 'floor', at: [0.05, -sg(s) * 0.25], clear: 0.0063, finger: [1, 0], poleUp: [-sg(s) * 0.18, 0.95, 0.15] });
const P = build(DUR, {
  pelvis: [0.0, 0.116, 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[axisZ, hipPitch]] },
  chest: { waist: [[axisZ, waistPitch]] },
  hands: { left: H('left'), right: H('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { effort: t => 0.6 + 0.4 * cross(t) ** 2 });
export default {
  id: 'h-supine-scissor-kick', name: '仰卧剪刀腿', nameEn: 'Supine Scissor Kick',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['abs', 'hip-flexors', 'adductors'], side: 'both', pulseTrack: 'effort', pulseBase: 0.35 },
  camera: { dir: [0.75, 0.75, 0.85], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.14, k: 0.9, drift: 0, at: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 540 },
  stillAt: 0,
  keyFrames: [0, 0.625, 1.25, 1.875],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }], straight: [{ j: 'knee.left', min: 172 }, { j: 'knee.right', min: 172 }], allowContact: [] },
};
