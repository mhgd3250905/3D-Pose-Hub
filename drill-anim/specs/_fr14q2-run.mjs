// _fr14q2-run.mjs · fitness-r14 batch 2 (qua, 2026-12-06, branch qua/fitness-r14): closed-form running-in-place cycle shared by
// h-butt-kicks (heel kicks up toward the butt) and h-high-knees (knee driven up to hip height). Pure math on _fr14q2.mjs.
// One pair = PER s (right step then left step). Per leg (u = phase of that leg in [0, 1)): stance 0 .. ST on the ball of the foot
// (pitch keyed: forefoot landing, heel lightly down mid-stance, toe-off), then swing ST .. 1: the hip -> ankle vector is blended from the
// toe-off vector to the swing peak legVec(FLEX, KF) at PEAK and on to the landing vector. The left leg runs half a pair behind.
// Both feet are off the floor for a moment around each change of feet (ST < 0.5), the pelvis bobs twice per pair (lowest at
// mid-stance) and shifts a little over the stance foot. Arms pump in opposition (each arm forward while its own foot is down) with the
// elbows bent to ELB, palms facing in.
// Frame: +Z front, +X = body left, floor y = 0.
import { TH, SH, FOOT, footH, groundAnkle, hipsOf, pelvisForHip, hipOver, legVec, floorFoot, armTo, handOf, REST, UA, FA, sg, r4, add, sub, mul, nrm, bodyX, lerp, ez, D2R } from './_fr14q2.mjs';

// swing-foot drop: with the toes pointed far down (pitch > ~40 deg, heel kicked up) the lowest foot point is the toe tip, not the ball;
// the engine floor mode lifts the ankle by that drop, so lift = ankle y - footDrop(p) (tip ~0.211 m forward, 0.03 m below the ankle,
// fitted to the hub ankle of round 2 at pitch 120; for pitch <= ~35 deg the ball term is larger and nothing changes)
export const footDrop = p => Math.max(footH(p), 0.03 * Math.cos(p * Math.PI / 180) + 0.211 * Math.sin(p * Math.PI / 180));
const floorFootR = (s, ankleOf, pitchOf, poleOf, heading = 4) => ({
  mode: 'floor', heading: sg(s) * heading,
  at: t => { const A = ankleOf(t); return r4([A[0], A[2]]); },
  lift: t => +Math.max(0, ankleOf(t)[1] - footDrop(pitchOf(t))).toFixed(4),
  pitch: t => +pitchOf(t).toFixed(3),
  pole: t => r4(poleOf(t)),
});
export function runCycle(C) {
  // C: { PER, ST, FX, ZB, PITCH: [land, mid, off], KNEE_MID, BOB, SWAY, LEAN, FLEX, KF, PEAK, PITCH_PEAK, ARM: [amp, mid], ELB, PSI }
  const ph = (s, t) => { const x = (t / C.PER + (s === 'left' ? 0.5 : 0)) % 1; return x < 0 ? x + 1 : x; };
  const pitchSt = u => u < C.ST * 0.45 ? C.PITCH[0] + (C.PITCH[1] - C.PITCH[0]) * ez(u / (C.ST * 0.45)) : C.PITCH[1] + (C.PITCH[2] - C.PITCH[1]) * ez((u - C.ST * 0.45) / (C.ST * 0.55));
  const midT = s => ((C.ST / 2) - (s === 'left' ? 0.5 : 0)) * C.PER;          // time of that leg's mid-stance (mod PER)
  const A_MID = groundAnkle(-C.FX, C.ZB, C.PITCH[1]);
  const H_MID = hipOver(A_MID, C.KNEE_MID, 0.02, -0.0815 + C.FX);
  const Y0 = pelvisForHip('right', H_MID, hipsOf(C.LEAN))[1];
  const pelvisOf = t => {
    const w = 2 * Math.PI * (t - midT('right')) / C.PER;
    return [-C.SWAY * Math.cos(w), Y0 - C.BOB * Math.cos(2 * w) + C.BOB, 0.0];
  };
  const hips = () => hipsOf(C.LEAN);
  const hipW = (s, t) => bodyX(pelvisOf(t), hips()).hip(s);
  const ankG = (s, u) => groundAnkle(sg(s) * C.FX, C.ZB, pitchSt(u));
  const tOf = (s, u) => (u - (s === 'left' ? 0.5 : 0)) * C.PER;               // a time when leg s is at phase u
  const relAt = (s, u) => sub(ankG(s, u), hipW(s, tOf(s, u)));
  // swing in joint-angle space (thigh flexion, knee flexion), so the thigh does not swing forward mid-blend as a straight blend of the
  // hip -> ankle vectors would make it do: angles of a hip -> ankle vector r (knee forward), and back
  const anglesOf = r => { const d = Math.hypot(r[1], r[2]), th = Math.atan2(r[2], -r[1]) / D2R;
    const ki = Math.acos(Math.max(-1, Math.min(1, (TH * TH + SH * SH - d * d) / (2 * TH * SH)))) / D2R;
    const al = Math.acos(Math.max(-1, Math.min(1, (TH * TH + d * d - SH * SH) / (2 * TH * d)))) / D2R;
    return [th + al, 180 - ki, r[0]]; };
  const A_OFF = s => anglesOf(relAt(s, C.ST)), A_LAND = s => anglesOf(relAt(s, 0));
  const ankleOf = (s, t) => {
    const u = ph(s, t);
    if (u < C.ST) return ankG(s, u);
    const a = u < C.PEAK ? ez((u - C.ST) / (C.PEAK - C.ST)) : ez((u - C.PEAK) / (1 - C.PEAK));
    const P0 = u < C.PEAK ? A_OFF(s) : [C.FLEX, C.KF], P1 = u < C.PEAK ? [C.FLEX, C.KF] : A_LAND(s);
    const f = P0[0] + (P1[0] - P0[0]) * a, k = P0[1] + (P1[1] - P0[1]) * a, v = legVec(f, k);
    const x = A_OFF(s)[2] + (A_LAND(s)[2] - A_OFF(s)[2]) * ez((u - C.ST) / (1 - C.ST));   // sideways: straight from toe-off to landing
    return add(hipW(s, t), [x, v[1], v[2]]);
  };
  const pitchOf = s => t => { const u = ph(s, t); if (u < C.ST) return pitchSt(u);
    return u < C.PEAK ? C.PITCH[2] + (C.PITCH_PEAK - C.PITCH[2]) * ez((u - C.ST) / (C.PEAK - C.ST)) : C.PITCH_PEAK + (C.PITCH[0] - C.PITCH_PEAK) * ez((u - C.PEAK) / (1 - C.PEAK)); };
  const poleOf = s => t => { const H = hipW(s, t); return [H[0] + sg(s) * 0.08, H[1] - 0.25, H[2] + 1.0]; };
  // arms: upper-arm flexion swings +-ARM[0] about ARM[1] (forward while the same-side foot is down), elbow interior ELB
  const armR = s => t => {
    const a = (C.ARM[1] + C.ARM[0] * Math.cos(2 * Math.PI * (t - midT(s)) / C.PER)) * D2R, ps = C.PSI * D2R, S = REST.shoulder(s);
    const d = nrm([sg(s) * Math.sin(ps), -Math.cos(a) * Math.cos(ps), Math.sin(a) * Math.cos(ps)]);
    const E = add(S, mul(d, UA)), b = a + (180 - C.ELB) * D2R;
    const f = nrm([sg(s) * Math.sin(ps) * 0.3 - sg(s) * 0.12, -Math.cos(b), Math.sin(b)]);
    const W = add(E, mul(f, FA));
    const mid = mul(add(S, W), 0.5), pole = add(E, mul(sub(E, mid), 2));
    return armTo(s, W, pole, [-sg(s), 0, 0]);
  };
  const lift = t => Math.max(...['left', 'right'].map(s => { const u = ph(s, t); return u < C.ST ? 0 : Math.sin(Math.PI * (u - C.ST) / (1 - C.ST)); }));
  const feet = { left: floorFootR('left', t => ankleOf('left', t), pitchOf('left'), poleOf('left')), right: floorFootR('right', t => ankleOf('right', t), pitchOf('right'), poleOf('right')) };
  // C.ETW: hub elbowTwist forearm-roll compensation (deg, constant: the elbow stays at ELB), sign as h-db-squat-press (-side * ETW)
  const tw = s => (C.ETW ? { elbowTwist: t => +(-sg(s) * C.ETW).toFixed(3) } : {});
  const hands = { left: handOf('left', armR('left'), tw('left')), right: handOf('right', armR('right'), tw('right')) };
  // contact windows for jumpcheck (per foot, over duration DUR)
  const windows = DUR => { const w = { L: [], R: [], air: [] };
    for (let k = -1; k <= Math.ceil(DUR / C.PER); k++) {
      const r0 = k * C.PER, l0 = k * C.PER + 0.5 * C.PER;
      w.R.push([r0, r0 + C.ST * C.PER]); w.L.push([l0, l0 + C.ST * C.PER]);
      w.air.push([r0 + C.ST * C.PER + 0.01, l0 - 0.01], [l0 + C.ST * C.PER + 0.01, r0 + C.PER - 0.01]);
    }
    const clip = a => a.map(([x, y]) => [Math.max(0, +x.toFixed(3)), Math.min(DUR, +y.toFixed(3))]).filter(([x, y]) => y > x);
    return { groundL: clip(w.L), groundR: clip(w.R), air: clip(w.air) }; };
  return { pelvisOf, ankleOf, armR, feet, hands, lift, windows, hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], C.LEAN]] }, Y0, ph };
}
