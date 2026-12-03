// Pose-only study based on the L-sit to tuck planche cycle in Hark 0c300b6f.
// Both palms stay on the floor, with a 440 mm stance. Round the upper back and lift the hips
// before threading the feet under. Support and the path of the legs are authored separately.
import { floorDrill, curve, dirW, reach, smooth } from './_thomas-armfix-r1.mjs';
const T = 8, BH = 0.10, HX = 0.22, HZ = 0.0, HAND_CLEAR = 0.0055;
const tuck = curve([[0, 0], [0.8, 0], [1.6, 1], [5.4, 1], [6.3, 0]], T);
const pl = curve([[0, 0], [1.6, 0], [2.8, 1], [4.2, 1], [5.4, 0]], T);
const plL = curve([[0, 0], [2.0, 0], [2.8, 1], [4.2, 1], [5.0, 0]], T);   // legs lag the hips going up and lead them coming down (feet never brush the mat)
const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const L = (sg, uT, uP) => {
  const straight = dirW(sg, 8, 2).map(x => x * reach(178));
  // fix1 (2026-12-02): knees closed in (parallel, hip width; tighter made the inner thighs clip) between the arms, pulled to the chest, feet
  // lifted so the shins pass inside / above the forearms (blocks 4 cm wider)
  // fix2 (2026-12-02): tuck sit rebuilt from the move's structure (fix1 had the thighs vertical and the shins lying forward at forearm
  // height, which reads as legs through the arm in the 3/4 view): thigh 62 deg above horizontal (knee at the chest), shin hanging 17 deg
  // off vertical below the knee (knee ~45 deg), feet relaxed (pf 12) and off the mat a little ahead of the hand line, legs parallel inside the arms.
  const TL = 0.41, SL = 0.42, el = 58 * Math.PI / 180, sh = 43 * Math.PI / 180;
  const tuckSit = [0, TL * Math.sin(el) - SL * Math.cos(sh), TL * Math.cos(el) + SL * Math.sin(sh)], tuckPl = [0, -0.2632496057098435, -0.13878244557290875];
  const rel = mix(mix(straight, tuckSit, uT), tuckPl, uP);
  return { rel, pf: 40 - 58 * uT * (1 - uP), kneeUp: mix([0, 1, 0.2], [0, -0.5, 1], uP) };
};
// fix3 (2026-12-02): tuck sit <-> tuck planche rebuilt as the real move (fix2 swept the knees up along the upper arms and the feet low past
// the hands, which reads as the legs going through the arms). Switch windows 1.6-2.8 s (out) and 4.2-5.4 s (back = the same path reversed):
// round first (spine flexed, pelvis tilted back = pitch well below the chest angle, chest over the hands, hips lifted high off the blocks),
// knees pulled to the chest and heels to the seat (smallest ball), then the ball swings back between the arms and opens into the tuck planche.
// Keys in s (0 = tuck sit, 1 = tuck planche); legs authored as thigh angle + knee
// interior angle k (thW: world, deg above forward); the end keys reproduce B / C exactly (endpoint residual faded in), so both held poses are unchanged.
const SWK = { s: [0, 0.15, 0.33, 0.55, 0.78, 1],
  pitch: [-6, 14, 34, 52, 63, 68], waist: [26, 46, 57, 43, 29, 14], shift: [0.03, 0.05, 0.06, 0.05, 0.04, 0.03],
  py: [0.27, 0.36, 0.47, 0.55, 0.56, 0.55], pw: [0.2, 0.5, 0.6, 0.7, 0.6, 0.5], pz: [-0.02, -0.05, -0.10, -0.18, -0.23, -0.26], pzw: [0.2, 0.4, 0.5, 0.7, 0.8, 0.8],
  thW: [58, 52, 18, -15, -40, -47], k: [75, 68, 31, 20, 22, 42], pf: [-18, -23, -31, -26, 8, 40] };   // thW = thigh, deg above world forward
const mono = (xs, ys) => { const n = xs.length, d = [], m = new Array(n).fill(0);   // monotone cubic, flat at the end keys
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  return x => { let i = 0; while (i < n - 2 && x > xs[i + 1]) i++; const h = xs[i + 1] - xs[i], u = Math.min(1, Math.max(0, (x - xs[i]) / h));
    const h00 = 2 * u ** 3 - 3 * u * u + 1, h10 = u ** 3 - 2 * u * u + u, h01 = -2 * u ** 3 + 3 * u * u, h11 = u ** 3 - u * u;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1]; }; };
// Allow extra time to control the feet as they pass the hands.
const paceForward = mono(
  [0, .8, 1.6, 1.8, 2.65, 3.08, 3.5],
  [0, .8, 1.6, 1.76, 2.18, 2.8, 3.5]
);
const pace = time => time <= 3.5 ? paceForward(time)
  : time < 7 ? 7 - paceForward(7 - time) : time;
const SWF = Object.fromEntries(Object.keys(SWK).filter(k => k !== 's').map(k => [k, mono(SWK.s, SWK[k])]));
const sw = t => { t = ((t % T) + T) % T; if (t > 1.6 && t < 2.8) return cosE0((t - 1.6) / 1.2); if (t > 4.2 && t < 5.4) return cosE0((5.4 - t) / 1.2); return null; };
const cosE0 = u => u;   // keys are spaced in time already; the cubic is flat at both ends
const legSW = (th, k) => { const a = th * Math.PI / 180, b = (th + 180 + k) * Math.PI / 180;
  return [[0, 0.41 * Math.sin(a) + 0.42 * Math.sin(b), 0.41 * Math.cos(a) + 0.42 * Math.cos(b)], [0, Math.sin(a), Math.cos(a)]]; };
// Square the hips and pull the knees higher once both feet are behind the hands.
const HOLD = { pitch: 6, waist: 4, y: 0.028, z: -0.022, thigh: -36, knee: 31, ankle: -8 };
const rise = x => { const u = Math.max(0, Math.min(1, (x-.69)/.31)); return u*u*(3-2*u); };
const closed = legSW(HOLD.thigh,HOLD.knee)[0];
const planned = [0, -0.2632496057098435, -0.13878244557290875];
const holdLegShift = closed.map((value,axis)=>value-planned[axis]);
const heldLeg = (leg,amount) => ({ ...leg, rel: leg.rel.map((value,axis)=>value+holdLegShift[axis]*amount),
    pf:leg.pf+HOLD.ankle*amount });
const cfgC={"dThigh": -33, "dKnee": -6, "dPf": -8, "dKneeWidth": 0.02, "early": {"center": 0.322, "width": 0.067, "thigh": -34, "knee": -13, "foot": -8, "waist": 10, "pitch": 6, "kneeWidth": 0.008}};
const SW = s => { const v = Object.fromEntries(Object.entries(SWF).map(([k, f]) => [k, f(s)]));
  const emphasis=Math.sin(Math.PI*s)**2*Math.exp(-(((s-.445)/(cfgC.window??.115))**2));
  v.thW+=(cfgC.dThigh??0)*emphasis;
  v.k+=(cfgC.dKnee??0)*emphasis;
  v.pf+=(cfgC.dPf??0)*emphasis;
  const early=cfgC.early??{};
  const earlyGain=Math.sin(Math.PI*s)**2*Math.exp(-(((s-(early.center??.333))/(early.width??.067))**2));
  v.thW+=(early.thigh??0)*earlyGain;
  v.k+=(early.knee??0)*earlyGain;
  v.pf+=(early.foot??0)*earlyGain;
  v.waist+=(early.waist??0)*earlyGain;
  v.pitch+=(early.pitch??0)*earlyGain;
  v.k-=21*Math.exp(-(((s-.242)/.078)**2));
  v.pf+=-23*Math.exp(-(((s-.276)/.085)**2));
  v.thW-=4*Math.exp(-(((s-.268)/.029)**2));
  const n = SWK.s.length - 1, [r0] = legSW(SWK.thW[0], SWK.k[0]), [r1] = legSW(SWK.thW[n], SWK.k[n]);
  const B = L(1, 1, 0).rel, C = L(1, 1, 1).rel, [r, ku] = legSW(v.thW, v.k);
  const rel = r.map((x, i) => x + (1 - s) * (B[i] - r0[i]) + s * (C[i] - r1[i]));

  const axle = 0.016 * Math.exp(-(((s-.64)/.117)**2));
  const inner = 0.024 * Math.sin(Math.PI * s) ** 2 - (cfgC.dKneeWidth??0)*emphasis-(early.kneeWidth??0)*earlyGain - axle - 0.005*Math.exp(-(((s-.252)/.026)**2));
  const ankleSpace = 0.008*Math.exp(-(((s-.237)/.021)**2));
  const lg = sign => ({ rel: [rel[0] - sign * (inner-ankleSpace),...rel.slice(1)], pf: v.pf,
    kneeUp: [ku[0] - sign * inner * 2.7,...ku.slice(1)] });

  const amount = rise(s);
  return { pitch: v.pitch + amount*HOLD.pitch, waist: v.waist + amount*HOLD.waist, py: v.py - BH + amount*HOLD.y, pw: v.pw,
    pz: v.pz + amount*HOLD.z, pzw: v.pzw, shift: v.shift, elbow: 178.5 - 7 * Math.sin(Math.PI * s) ** 2 - 3.5*Math.exp(-(((s-.227)/.051)**2)),
    legs: { left: heldLeg(lg(1),amount), right: heldLeg(lg(-1),amount) } }; };
const blockHand = (sg) => ({ mode: 'floor', at: [sg * HX, HZ], finger: [sg * 0.12, 1],
  poleUp: [sg * 0.95, 0.48, -0.55] });
// Keep the unmodified transition keys exactly while editing the two L-sit holds.
const buildDrill = liftStart => floorDrill({
  id: 't-lsit-tuck-planche-switch', name: 'L 撑↔团身俄挺往返', nameEn: 'L-Sit to Tuck Planche Switch', T,
  handsDesc: { left: blockHand(1), right: blockHand(-1) }, elbow: 178.5,
  fn: time => { const t = pace(time); const w = sw(t); if (w !== null) return SW(w);
    const uT = tuck(t), uP = pl(t);
    const lift = liftStart && uP === 0 ? 1 - smooth(uT / .72) : 0;
    const legAt = sign => {
      const leg = heldLeg(L(sign, uT, plL(t)), uP);
      if (!lift) return leg;
      const baseline = dirW(sign, 8, 2).map(axis => axis * reach(178));
      const level = dirW(sign, 0, 2).map(axis => axis * reach(179));
      return { ...leg, rel: leg.rel.map((value, axis) => value + (level[axis] - baseline[axis]) * lift) };
    };
    return { pitch: -6 + (74 + HOLD.pitch) * uP, waist: 4 + 22 * uT + (-12 + HOLD.waist) * uP, py: 0.27 - BH + (0.28 + HOLD.y) * uP, pw: 0.2 + 0.3 * uP, pz: -0.02 + (-0.24 + HOLD.z) * uP, pzw: 0.2 + 0.6 * uP,
      shift: .03 + .037 * lift, elbow: 178.5, legs: { left: legAt(1), right: legAt(-1) } }; },
  extra: (time, pose) => {
    const t = pace(time);
    const amount = Math.max(tuck(t), pl(t));
    const blend = sw(t);
    const prepRound = blend === null ? 0 : Math.sin(Math.PI * blend) ** 2;
    const held = Math.min(1, Math.max(0, (pl(t) - 0.54) / 0.45999999999999996));
    const heldRound = .65 * held ** 2 * (3 - 2 * held);
    const round = prepRound + heldRound * (1-prepRound);
    const arcGain = blend === null ? 0 : prepRound * Math.exp(-(((blend-.323)/.075)**2));
    const release = blend === null ? 0 : Math.min(1, blend / 0.48);
    const prep = (blend === null ? 1 - pl(t) : 1 - (release ** 2 * (3 - 2 * release))) * tuck(t);
    const clearanceArc = blend === null ? 0 : 16 * Math.exp(-(((blend-0.194)/.043)**2)) - 3 * Math.exp(-(((blend-.254)/.023)**2));
    const outward = blend === null ? 0 : 0.018 * Math.exp(-(((blend-.227)/.052)**2));
    return {
      'chest.body.0.0.0': 1, 'chest.body.0.0.1': 0, 'chest.body.0.0.2': 0,
      'chest.body.0.1': -17 * round - 8 * arcGain,
      'chest.waist.0.1': pose.waist + 22 * round + 8 * arcGain - 33 * prep + clearanceArc,
      'shoulders.left.0': 0.012 * amount + outward, 'shoulders.right.0': -0.012 * amount - outward,
      'shoulders.left.1': -pose.shift, 'shoulders.right.1': -pose.shift,
      'shoulders.left.2': 0.024 * amount, 'shoulders.right.2': 0.024 * amount,
    };
  },
  tags: { up: time => Math.max(tuck(pace(time)), pl(pace(time))) },
  highlight: { groups: ['abs', 'hip-flexors', 'triceps'], side: 'both', pulseTrack: 'up', pulseBase: 0.3 },
  camera: { dir: [0.95, 0.2, 0.45], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 1, drift: 0, at: 3.5 },
  props: [],
  keyFrames: [0.4, 1.6, 2.21, 2.58, 3.5, 7.0],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }],
    straight: [{ j: 'elbow.right', min: 169 }, { j: 'elbow.left', min: 169 }],
    allowContact: ['upperArmR|torso', 'upperArmL|torso', 'thighL|shinL', 'thighR|shinR'] },
});
const d = buildDrill(false);
const lifted = buildDrill(true);
const readTrackValue = (pose, path) => path.split('.').reduce((parent, key) => parent?.[key], pose);
for (const [name, entries] of Object.entries(d.timeline.tracks)) {
  const originalBase = readTrackValue(d.pose.base, name);
  const liftedBase = readTrackValue(lifted.pose.base, name);
  if (typeof originalBase !== 'number' || typeof liftedBase !== 'number') continue;
  const originalUnit = readTrackValue(d.pose.deltas[name], name) - originalBase;
  const liftedUnit = readTrackValue(lifted.pose.deltas[name], name) - liftedBase;
  d.timeline.tracks[name] = entries.map((entry, index) => {
    const [time, originalFraction, easing] = entry;
    const [liftTime, liftedFraction] = lifted.timeline.tracks[name][index];
    if (liftTime !== time) throw Error('L-sit track timing differs for ' + name);
    const before = originalBase + originalFraction * originalUnit;
    const after = liftedBase + liftedFraction * liftedUnit;
    if (Math.abs(after - before) <= 1.1e-6) return entry;
    if (time >= 1.45 && time <= 5.55) throw Error('L-sit edit reached the protected transition at ' + time);
    return [time, (after - originalBase) / originalUnit, easing];
  });
}
d.pose.base.constraints[0].weight = 10; d.pose.base.constraints[1].weight = 10;   // arms locked first (as t-tuck-lsit-hold)
// Phase-specific neck and head rotations about the local X axis (degrees).
// The upper neck stays near the torso line while the eyes look forward toward the floor.
const headTrack = [
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.29,-1.34],
  [0,0,0,-0.72,-3.29],
  [0,0,0,-0.86,-3.92],
  [0,0,0,-0.85,-3.89],
  [0,0,0,-0.91,-4.14],
  [0,0,0,-1.22,-5.56],
  [0,0,0,-1.86,-8.49],
  [0,0,0,-2.71,-12.37],
  [0,0,0,-3.59,-16.37],
  [0,0,0,-4.4,-20.04],
  [0,0,0,-5.1,-23.25],
  [0,0,0,-5.68,-25.89],
  [0,0,0,-6.12,-27.86],
  [0,0,0,-6.39,-29.09],
  [0,0,0,-6.5,-29.63],
  [0,0,0,-6.51,-29.64],
  [0,0,0,-6.44,-29.35],
  [0,0,0,-6.37,-29.02],
  [0,0,0,-6.32,-28.81],
  [0,0,0,-6.32,-28.77],
  [0,0,0,-6.33,-28.82],
  [0,0,0,-6.32,-28.81],
  [0,0,0,-6.3,-28.68],
  [0,0,0,-6.25,-28.47],
  [0,0,0,-6.2,-28.24],
  [0,0,0,-6.14,-27.98],
  [0,0,0,-6.06,-27.62],
  [0,0,0,-5.96,-27.14],
  [0,0,0,-5.86,-26.67],
  [0,0,0,-5.81,-26.47],
  [0,0,0,-5.8,-26.4],
  [0,0,0,-5.73,-26.11],
  [0,0,0,-5.61,-25.57],
  [0,0,0,-5.49,-25.0],
  [0,0,0,-5.41,-24.64],
  [0,0,0,-5.38,-24.52],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.51],
  [0,0,0,-5.38,-24.52],
  [0,0,0,-5.41,-24.64],
  [0,0,0,-5.49,-25.0],
  [0,0,0,-5.61,-25.57],
  [0,0,0,-5.73,-26.11],
  [0,0,0,-5.8,-26.4],
  [0,0,0,-5.81,-26.47],
  [0,0,0,-5.86,-26.67],
  [0,0,0,-5.96,-27.14],
  [0,0,0,-6.06,-27.62],
  [0,0,0,-6.14,-27.98],
  [0,0,0,-6.2,-28.24],
  [0,0,0,-6.25,-28.47],
  [0,0,0,-6.3,-28.68],
  [0,0,0,-6.32,-28.81],
  [0,0,0,-6.33,-28.82],
  [0,0,0,-6.32,-28.77],
  [0,0,0,-6.32,-28.81],
  [0,0,0,-6.37,-29.02],
  [0,0,0,-6.44,-29.35],
  [0,0,0,-6.51,-29.64],
  [0,0,0,-6.5,-29.63],
  [0,0,0,-6.39,-29.09],
  [0,0,0,-6.12,-27.86],
  [0,0,0,-5.68,-25.89],
  [0,0,0,-5.1,-23.25],
  [0,0,0,-4.4,-20.04],
  [0,0,0,-3.59,-16.37],
  [0,0,0,-2.71,-12.37],
  [0,0,0,-1.86,-8.49],
  [0,0,0,-1.22,-5.56],
  [0,0,0,-0.91,-4.14],
  [0,0,0,-0.85,-3.89],
  [0,0,0,-0.86,-3.92],
  [0,0,0,-0.72,-3.29],
  [0,0,0,-0.29,-1.34],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
  [0,0,0,-0.0,-0.0],
];
export default {
  ...d,
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true },
  v5r2: { fps: 30, head: headTrack },
  frame: { mode: 'fit', width: 820, height: 820, cx: 520, cy: 520 },
  shadow: { joints: ['leftPalm', 'rightPalm', 'pelvis'], blobs: [], bands: [] },
  flareDrills: { version: 'r2', status: 'pose-approved-awaiting-render', reviewed: true, releaseEligible: false },
};
