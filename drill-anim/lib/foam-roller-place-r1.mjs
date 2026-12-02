// foam roller r1, closed-form placement (2026-12-01): pure math for the foam-roller specs whose contacts the solver could not hold
// (t-roll-glutes: one shin resting across the other thigh; t-roll-adductors: the inner thigh on the roller while the leg changes angle).
// The whole body is placed directly, no solver: pelvis position and orientation (chest rigid with it, no waist bend), limbs as world
// targets whose knees / elbows are fixed by explicit poles (pole = joint pushed out from the root-tip midpoint, so the hub IK puts the
// joint exactly there). Rest data of the armfix rig (same rest skeleton as V5), measured from check output: rest x = body left,
// y = up, z = front.
export const PEL = [0, 0.9633, 0.0082], TH = 0.4097, SHN = 0.4168, UA = 0.2568, FA = 0.228;
export const sg = s => (s === 'left' ? 1 : -1);
export const HIP = s => [sg(s) * 0.0815, 0.9157, 0.0037], SHOULDER = s => [sg(s) * 0.1879, 1.3702, -0.0042];
export const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), norm = a => mul(a, 1 / len(a));
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// component of a perpendicular to the unit vector u
export const perp = (a, u) => sub(a, mul(u, dot(a, u)));
const D2R = Math.PI / 180;
// 3x3 matrices as arrays of columns; M v = sum v_i col_i
export const apply = (M, v) => add(add(mul(M[0], v[0]), mul(M[1], v[1])), mul(M[2], v[2]));
export const mmul = (A, B) => B.map(c => apply(A, c));
export const rotM = (axis, deg) => { const k = norm(axis), c = Math.cos(deg * D2R), s = Math.sin(deg * D2R);
  const r = v => add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c))); return [r([1, 0, 0]), r([0, 1, 0]), r([0, 0, 1])]; };
// body placement: rest point -> world (pelvis joint at P, rest axes mapped by M)
export const placer = (M, P) => ({ M, P, W: r => add(P, apply(M, sub(r, PEL))), D: v => apply(M, v) });
// engine hips descriptor for M (drill-anim/page/engine.js basisQ: rest +Y -> up, rest +Z -> front)
export const hipsOf = M => ({ up: M[1], front: M[2] });
// knee / elbow of a two-bone limb (engine E.twoBoneMid)
export function twoBoneMid(R0, T0, a, b, P0) { let u = sub(T0, R0); let d = len(u); u = mul(u, 1 / d); d = Math.min(d, a + b - 1e-6);
  const ap = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - ap * ap)), n = norm(perp(sub(P0, R0), u));
  return add(add(R0, mul(u, ap)), mul(n, h)); }
// pole that makes the hub IK put the middle joint at K for root R0 and tip T0
export const poleAt = (K, R0, T0) => add(K, mul(sub(K, mul(add(R0, T0), 0.5)), 1.5));
// rotation matrix (columns) -> a single world rotation [axis, deg] for engine rot lists
export function axisAngle(M) { const [a, b, c] = M, tr = a[0] + b[1] + c[2], ang = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2)));
  if (ang < 1e-6) return [[0, 1, 0], 0];
  let ax = [b[2] - c[1], c[0] - a[2], a[1] - b[0]];
  if (len(ax) < 1e-6) { const d = [a[0], b[1], c[2]], i = d.indexOf(Math.max(...d)), col = M[i]; ax = norm(add(col, i === 0 ? [1, 0, 0] : i === 1 ? [0, 1, 0] : [0, 0, 1])); }
  return [norm(ax), ang / D2R]; }
// free foot: world rotation that maps the rest foot (shin up +Y, toes +Z) to shin-up `up` and toes `toe` (world)
export function footRot(up, toe) { const y = norm(up), z = norm(perp(toe, y)), x = cross(y, z); return [axisAngle([x, y, z])]; }
export const r4 = a => a.map(x => +x.toFixed(4));

// ---- t-roll-glutes: sitting on the roller (across the mat, axis along Z, centre x = rx), figure-4 legs. World of t-roll-hamstrings:
// feet toward +X, up +Y, body left -Z. The trunk leans back th deg and rolls rho deg toward the left (left side down); the left buttock,
// modelled as a sphere (centre CB, radius RB, rest frame), sits on the roller with its centre u ahead of the roller axis, plus lift
// (the measured correction). Right foot planted at FR (world ankle, floor foot heading 90); the lower left shin rests across the top of
// the right thigh dK above the right knee, the left ankle e beyond that contact (foot hanging off the outside of the right thigh).
const MAT = 0.006, RR = 0.075;
const B0 = [[0, 0, -1], [0, 1, 0], [1, 0, 0]];
export const CB = [0.075, 0.90, -0.035], RB = 0.085;
// thigh front depth just above the knee (foam-roller-r1.mjs THIGH, d 0.32) + lower-shin half thickness + clearance
const CROSS_GAP = 0.0704 + 0.035 + 0.003;
export function seatedFigure4({ th, rho, u, lift = 0, rx = 0, FR, dK = 0.09, e = 0.09 }) {
  const M = mmul(rotM([1, 0, 0], -rho), mmul(rotM([0, 0, 1], th), B0));
  const c0 = placer(M, [0, 0, 0]).W(CB);
  const P = [rx + u - c0[0], MAT + RR + Math.sqrt((RR + RB) ** 2 - u * u) + lift - c0[1], -c0[2]];
  const B = placer(M, P), HL = B.W(HIP('left')), HR = B.W(HIP('right'));
  const KR = twoBoneMid(HR, FR, TH, SHN, add(mul(add(HR, FR), 0.5), [0, 0.5, 0.08]));
  const uR = norm(sub(KR, HR)), nR = norm(mul(perp(sub(FR, KR), uR), -1));
  const T = add(sub(KR, mul(uR, dK)), mul(nR, CROSS_GAP));
  let w = norm(cross(uR, nR)); if (w[2] < 0) w = mul(w, -1);
  // tilt g of the shin about the right thigh axis (knee lower than the ankle for g > 0) so that the left thigh has its length
  const shin = g => { const s = norm(add(mul(w, Math.cos(g)), mul(nR, Math.sin(g)))); return { s, A: add(T, mul(s, e)), K: sub(T, mul(s, SHN - e)) }; };
  let lo = -0.5, hi = 1.0;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (len(sub(shin(m).K, HL)) - TH > 0) lo = m; else hi = m; }
  const { s, A: AL, K: KL } = shin((lo + hi) / 2);
  const as = norm(perp(sub(KL, HL), s)), toe = norm(add(mul(as, Math.cos(20 * D2R)), mul(s, Math.sin(20 * D2R))));
  return { M, P, B, HL, HR, KL, KR, AL, FR, T, shinDir: s, g: (lo + hi) / 2 / D2R, hips: hipsOf(M),
    footL: { ankle: AL, rot: footRot(mul(s, -1), toe)[0], pole: poleAt(KL, HL, AL) }, poleR: poleAt(KR, HR, FR),
    S: { left: B.W(SHOULDER('left')), right: B.W(SHOULDER('right')) } };
}

// ---- t-roll-adductors: face down on the forearms, the roller lengthwise (yaw 0, axis along X) beside the right side of the body (world
// of t-roll-quads: head -X, face down, body left +Z). The right leg is out to the side in a frog (hip abducted and turned out so the
// inner thigh faces the floor, thigh tilted beta deg toward the head, knee bent 90 deg, shin back toward the feet and dropping delta
// deg); the left leg lies long on the mat. The trunk is rigid, pitched phi deg up (chest on the forearms). Rolling = the body slides
// sideways (pelvis z) so the inner-thigh skin point d below the hip stays tangent to the roller: the hip-to-roller-axis distance in the
// YZ plane is sqrt((d cos beta)^2 + (R + medial depth)^2). Elbows and wrists stay planted on the mat; the trunk height follows so the
// upper arm keeps its length as the shoulders slide sideways over the elbows.
const B0P = [[0, 0, 1], [-1, 0, 0], [0, -1, 0]];   // rest left -> +Z, up -> -X (head), front -> -Y (down)
// inner-thigh depth (bone axis to medial skin), d below the hip joint: foam-roller-r1.mjs THIGH, xc - medialX
const MED = [[0.12, 0.0748], [0.16, 0.0732], [0.2, 0.0703], [0.24, 0.0672], [0.28, 0.061], [0.32, 0.0573], [0.36, 0.0539]];
export const medialDepth = d => { if (d <= MED[0][0]) return MED[0][1]; for (let i = 0; i < MED.length - 1; i++) if (d <= MED[i + 1][0]) {
  const f = (d - MED[i][0]) / (MED[i + 1][0] - MED[i][0]); return MED[i][1] + (MED[i + 1][1] - MED[i][1]) * f; } return MED[MED.length - 1][1]; };
const EYM = 0.048, WYM = 0.031;   // elbow / wrist joint heights above the mat with the forearm flat (t-forearm-side-plank)
// delta: shin drop (deg); or ankleY: the drop is solved per frame so the right ankle joint sits at that height
// leftToeDown: the left toes point back and down by that angle below horizontal (toes tucked on the floor, heel up)
// roll: the trunk turns about its long axis, right side up (deg); toeR: right toe direction before it is made perpendicular to the shin.
// shinOut: if set, the right shin points back toward the feet (+X), dropping to ankleY and turned out by shinOut (z share), instead of
// lying perpendicular to the thigh. leftKneeY: if set, the left knee joint sits at that height (front of the knee on the mat) and the
// shin rises to the tucked foot; otherwise the left leg is straight.
export function proneFrog({ phi, beta, delta, ankleY, py0, dMid, rx, roll = 0, toeR: toeR0 = [0.25, -0.35, -1], shinOut, forearmIn = 8, leftAnkleY = 0.15, leftKneeY, leftToeDown = 55, legGap = 0.04, corr = () => 0 }) {
  const M = mmul(rotM([1, 0, 0], roll), mmul(rotM([0, 0, 1], -phi), B0P)), cb = Math.cos(beta * D2R), sb = Math.sin(beta * D2R), Cy = MAT + RR;
  const B0 = placer(M, [0, py0, 0]), Smid = { left: B0.W(SHOULDER('left')), right: B0.W(SHOULDER('right')) };
  // elbows straight under the shoulders in z, as far ahead as the upper-arm length allows; forearms flat toward the head, turned in
  const E0 = {}, W0 = {};
  for (const side of ['left', 'right']) { const S = Smid[side], h = S[1] - (MAT + EYM); if (h > UA) throw Error('trunk too high for the arms');
    E0[side] = [S[0] - Math.sqrt(UA * UA - h * h), MAT + EYM, S[2]];
    const a = forearmIn * D2R, fh = Math.sqrt(FA * FA - (EYM - WYM) ** 2);
    W0[side] = [E0[side][0] - fh * Math.cos(a), MAT + WYM, E0[side][2] - sg(side) * fh * Math.sin(a)]; }
  const cH = apply(M, sub(HIP('right'), PEL)), cS = apply(M, sub(SHOULDER('right'), PEL));
  const D0 = sub(Smid.right, E0.right);
  const k = d => RR + medialDepth(d) + corr(d);
  // roller axis z from the middle of the pass
  const L2 = d => (d * cb) ** 2 + k(d) ** 2;
  const rz = cH[2] - Math.sqrt(L2(dMid) - (py0 + cH[1] - Cy) ** 2);
  const at = d => {
    let Py = py0, Pz = 0;
    for (let i = 0; i < 8; i++) {
      Pz = rz + Math.sqrt(L2(d) - (Py + cH[1] - Cy) ** 2) - cH[2];
      Py = py0 - D0[1] + Math.sqrt(UA * UA - D0[0] ** 2 - (D0[2] + Pz) ** 2) + (D0[1] - Math.sqrt(UA * UA - D0[0] ** 2 - D0[2] ** 2));
    }
    const P = [0, Py, Pz], B = placer(M, P), HR = B.W(HIP('right')), HL = B.W(HIP('left'));
    // inner thigh tangent to the roller: projected thigh = hip->axis direction turned up by gamma
    const vy = Cy - HR[1], vz = rz - HR[2], av = Math.atan2(vy, -vz), e = av + Math.atan2(k(d), d * cb);
    const u = [-sb, cb * Math.sin(e), -cb * Math.cos(e)];
    const KR = add(HR, mul(u, TH)), shinAt = dl => shinOut === undefined ? norm(perp([Math.cos(dl * D2R), -Math.sin(dl * D2R), 0], u))
      : norm([Math.cos(dl * D2R), -Math.sin(dl * D2R), -shinOut]);
    let sdrop = delta; if (ankleY !== undefined) { let lo = -30, hi = 85; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (KR[1] + shinAt(m)[1] * SHN > ankleY) lo = m; else hi = m; } sdrop = (lo + hi) / 2; }
    const sd = shinAt(sdrop), AR = add(KR, mul(sd, SHN * 0.999));
    const toeR = norm(perp(toeR0, sd));
    // left leg back along the mat, slightly apart, ankle at leftAnkleY (toes tucked on the floor)
    const toeL = [Math.cos(leftToeDown * D2R), -Math.sin(leftToeDown * D2R), 0];
    let KL, AL;
    if (leftKneeY === undefined) { const lam = Math.asin((HL[1] - leftAnkleY) / 0.826), dl = norm([Math.cos(lam), -Math.sin(lam), legGap]); AL = add(HL, mul(dl, 0.826)); KL = add(HL, mul(dl, TH)); }
    else { const g = norm([1, 0, legGap]), hK = Math.sqrt(TH * TH - (HL[1] - leftKneeY) ** 2), hA = Math.sqrt((SHN * 0.999) ** 2 - (leftAnkleY - leftKneeY) ** 2);
      KL = [HL[0] + g[0] * hK, leftKneeY, HL[2] + g[2] * hK]; AL = [KL[0] + g[0] * hA, leftAnkleY, KL[2] + g[2] * hA]; }
    return { P, M, B, HR, HL, KR, AR, KL, AL, u, sd, toeR, toeL, delta: sdrop, e: e / D2R, rz, rx, E0, W0, hips: hipsOf(M),
      S: { left: B.W(SHOULDER('left')), right: B.W(SHOULDER('right')) },
      footR: { ankle: AR, rot: footRot(mul(sd, -1), toeR)[0], pole: poleAt(KR, HR, AR) },
      footL: { ankle: AL, rot: footRot(norm(perp(sub(KL, AL), toeL)), toeL)[0], pole: leftKneeY === undefined ? add(KL, [0, -0.5, 0]) : poleAt(KL, HL, AL) } };
  };
  return { at, rz, E0, W0, M };
}
