// vid-f-nod 站立点头 (video clip library r4, 2026-12-01; tools/vid-library-r4). Not a training action: a 4 s seamless transition loop
// for explainer videos (the host agrees / "对，就是这样"). = vid-f-idle-stand.js (r1 standing idle: stance, breath, weight shift, hanging
// arms, every term a whole-period wave of the 4 s loop) with ONE change: the V5 head track gets two nods on top of the idle head settle
//   0.8-1.5 s first nod (chin down 14 deg and back to 2 deg) | 1.5-2.3 s second nod (13 deg) back to 0 | 2.3-4.0 s idle.
// Body, hands, feet, timing and camera are byte-for-byte the idle spec's (structuredClone), so frame 120 == frame 0.
import idle from './vid-f-idle-stand.js';
import { keys } from '../lib/home-anim.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';
const DUR = 4, TAU = 2 * Math.PI;
const sway = t => Math.sin(TAU * t / DUR), inhale = t => (1 - Math.cos(TAU * t / DUR)) / 2;   // = vid-f-idle-stand
const nod = keys([[0, 0], [0.8, 0], [1.15, 14], [1.5, 2], [1.85, 13], [2.3, 0]], DUR);
const s = structuredClone(idle);
s.id = 'vid-f-nod'; s.name = '站立点头'; s.nameEn = 'Standing Nod';
s.v5r2.head = perFrame(DUR, t => [+(1.5 * inhale(t) - 0.75 + nod(t)).toFixed(2), +(-1.2 * sway(t)).toFixed(2), 0]);
s.camera = { dir: [0.7, 0.2, 0.7], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 1.15 };
s.keyFrames = [0, 1.15, 1.85, 3];
s.vid = { library: 'vid-library-r4', base: 'vid-f-idle-stand', status: 'draft-sample', reviewed: false, releaseEligible: false };
export default s;
