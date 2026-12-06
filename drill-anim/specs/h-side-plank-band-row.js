// h-side-plank-band-row 屈膝侧桥弹力带单臂划船 (Short Side Plank Band Row) · fitness-r14 Hark r32 (2026-12-06, sandbox draft, Hark).
// A band is anchored in the hinge-side seam of a closed door about 30 cm above the floor. Facing the door, hold a bent-knee side
// plank (h-short-side-plank: lower forearm and lower knee/shin on the mat, hips lifted in one line). The top hand holds the band end
// with the arm straight out in front toward the anchor; row the elbow back to the side of the ribs (elbow close to the body), pause
// 1 s, lower slowly. Hips do not sag, the body does not turn. Unilateral; the loop shows the right arm (left side down).
// Tempo per rep 4 s: still 0-0.3, pull 0.3-1.3, hold 1.3-2.3, lower 2.3-3.8, still 3.8-4.0; loop 8 s = 2 reps, t = 0 = 8 s.
// Base: h-short-side-plank-lfx1 (published h-short-side-plank) pelvis / hips / chest / support hand / feet unchanged (static).
// Top arm closed form (no solver): upper arm slerps from pointing at the anchor (tilted TW deg so the elbow reads ~176 deg) to the row
// end (EXT deg back from the trunk line toward the hips, ABD deg out), bulged out (BUL) mid-path so the elbow stays beside the body; the forearm always points from the elbow at the anchor
// (band line along the forearm), palm toward the body midline (neutral grip). Fist: v5 native grip (right), band channel as
// h-split-stance-single-arm-band-row. Frame: body up = world +X (head), front = +Z (door), left side down.
import { build, r4 } from '../lib/home-anim.mjs';
import { REST, UA, FA, bodyX, add, sub, mul, nrm, dot, cross, slerpV, win } from './_fb3h-body.mjs';
import base from './h-short-side-plank-lfx1.js';

const DUR = 8, REP = 4;
export const pOf = t => { const x = ((t % REP) + REP) % REP; return x < 1.3 ? win(x, 0.3, 1.3) : x < 2.3 ? 1 : 1 - win(x, 2.3, 3.8); };
export const CAL = { ZD: 0.95, AY: 0.30, EXT: 20, ABD: 11, TW: 4, BUL: 0.35 };
// support contact: the published base sinks the lower shin 10.4 mm / forearm 5.9 mm under the mat top; pelvis +LIFT m (everything in the
// hips frame rides along, support palm stays a world point) so the loaded shin rests ~5 mm into the foam instead of under the floor plane
export const LIFT = 0.005;
const B0 = base.pose.base, B = { ...B0, pelvis: [B0.pelvis[0], B0.pelvis[1] + LIFT, B0.pelvis[2]] }, X = bodyX(B.pelvis, B.hips, B.chest.waist);
export const SHR = X.shoulder('right');
const UP = X.dirUp([0, 1, 0]), LAT = X.dirUp([-1, 0, 0]), MED = mul(LAT, -1), FR = [0, 0, 1];
export const ANCHOR = [SHR[0], CAL.AY, CAL.ZD];
const D2R = Math.PI / 180;
const rotT = (v, ax, deg) => { const r = deg * D2R, k = nrm(ax); return add(add(mul(v, Math.cos(r)), mul(cross(k, v), Math.sin(r))), mul(k, dot(k, v) * (1 - Math.cos(r)))); };
const A0 = nrm(sub(ANCHOR, SHR)), D0 = rotT(A0, nrm(cross(A0, LAT)), -CAL.TW);
const D1 = (() => { const d = nrm(add(mul(UP, -Math.cos(CAL.EXT * D2R)), mul(FR, -Math.sin(CAL.EXT * D2R))));
  return nrm(add(mul(d, Math.cos(CAL.ABD * D2R)), mul(LAT, Math.sin(CAL.ABD * D2R)))); })();
export function arm(p) {
  // round 2: the plain slerp dips the elbow toward the floor (= toward the body midline) mid-pull, forearm into the ribs; bulge it out
  const E = add(SHR, mul(nrm(add(slerpV(D0, D1, p), mul(LAT, CAL.BUL * Math.sin(Math.PI * p)))), UA)), fa = nrm(sub(ANCHOR, E)), W = add(E, mul(fa, FA));
  const n = nrm(sub(MED, mul(fa, dot(MED, fa))));
  return { E, W, fa, n };
}
const memo = new Map(); const at = t => { const k = +t.toFixed(5); if (!memo.has(k)) memo.set(k, arm(pOf(t))); return memo.get(k); };
const P = build(DUR, {
  pelvis: B.pelvis, hips: B.hips, chest: B.chest,
  hands: { left: B.hands.left,
    right: { mode: 'free', frame: 'world', relax: 0, wrist: t => r4(at(t).W), finger: t => r4(at(t).fa), normal: t => r4(at(t).n), pole: t => r4(at(t).E) } },
  feet: B.feet, constraints: [], solve: { vars: [], reg: {} },
}, { pull: pOf });

const GRIP = { side: 'right', dumbbell: false, cx: -0.09564, cy: -0.02992, r: 0.008, thumbXs: -0.06, thumbLift: 0.006 };
export const ZIN = -0.0658, ZOUT = 0.018;
const bandEnd = z => ({ bone: 'rightHand', offset: [GRIP.cx, GRIP.cy, z] });
const band = (from, to, r, colour) => ({ type: 'band', from, to, r, sag: 0, colour });
const door = (at, size, b) => ({ type: 'wall', at, size, yaw: 180, base: b });
const DCX = ANCHOR[0] + 0.449, DCZ = CAL.ZD + 0.0305;
const v2 = structuredClone(base.v2plus); delete v2.handPose.right;
export default {
  id: 'h-side-plank-band-row', name: '屈膝侧桥弹力带单臂划船', nameEn: 'Short Side Plank Band Row',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: v2,
  v5: { grip: GRIP },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['lats', 'upper-back', 'obliques'], side: 'right', pulseTrack: 'pull', pulseBase: 0.3 },
  camera: { dir: [-0.6, 0.75, 0.45], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'leftKnee', 'rightKnee', 'pelvis'],
    pad: 0.16, k: 1.0, drift: 0, at: 1.8, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 540 },
  stillAt: 1.8,
  props: [
    ...base.props,
    // closed door (face toward -Z), band strap out of the hinge-side seam 30 cm above the floor (h-split-stance-single-arm-band-row)
    door([DCX, 0, DCZ], [0.86, 2.04, 0.055], '#b69a7d'),
    door([DCX - 0.483, 0, DCZ - 0.016], [0.064, 2.09, 0.075], '#554f4a'),
    door([DCX + 0.483, 0, DCZ - 0.016], [0.064, 2.09, 0.075], '#554f4a'),
    door([DCX, 2.043, DCZ - 0.016], [1.03, 0.047, 0.075], '#554f4a'),
    door([DCX + 0.352, 0.955, DCZ - 0.022], [0.04, 0.058, 0.021], '#504944'),
    band([ANCHOR[0] + 0.001, CAL.AY, CAL.ZD + 0.041], ANCHOR, 0.013, '#28252b'),
    band(ANCHOR, bandEnd(ZIN), GRIP.r, '#bb4b36'),
    band(bandEnd(ZIN), bandEnd(ZOUT), GRIP.r, '#bb4b36'),
  ],
  keyFrames: [0.15, 0.8, 1.8, 3.0],
  qa: { pins: [{ c: 'handL', when: 'always' }], jointPins: [{ j: 'leftElbow' }, { j: 'leftKnee' }, { j: 'leftAnkle' }], straight: [],
    // real mesh contacts (preview gap): stacked knees thighR>thighL -3.7 mm, stacked shins shinR>shinL 1.1 mm; mat contacts are pins / jointPins
    allowContact: ['thighL|thighR', 'shinL|shinR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
