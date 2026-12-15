// Butt kicks. Five right/left pairs at the original cadence and 3 degree lean.
import old, { CAL } from './h-butt-kicks.js';
import { build, keys, DEG, sg } from './_home-armfix-r1.mjs';
import { add, lerp, TH, SH, bodyX, midJoint } from './_fb4a-body.mjs';
import { runCycle } from './_fr14q2-run.mjs';

// Reverse the arm phase: as the right heel travels back, the right wrist comes forward.
const run = runCycle({ ...CAL, ARM: [-CAL.ARM[0], CAL.ARM[1]] });
const pelvis = t => add(run.pelvisOf(t), [0, -.008, 0]);
const pitch = keys([[0, 14], [.18, 6], [.4, 24], [.438, 24], [.7, 126], [.967, 14]], 1);
const hinge = keys([[0, -14], [.18, -6], [.4, -24], [.455, -24], [.64, 0], [.76, 0], [.94, -14]], 1);
const kick = keys([[0, 0], [.4, 0], [.7, 1]], 1);

function leg(side) {
  const sign = sg(side), shift = side === 'left' ? .5 : 0;
  const hip = u => bodyX(pelvis(u - shift), run.hips).hip(side);
  const x = .095 * sign;

  // Keep the V6 toe joint fixed throughout support. The front sole stays horizontal,
  // while the heel can lower on landing and rise before toe-off.
  function support(u) {
    const a = pitch(u) * DEG, c = Math.cos(a), s = Math.sin(a);
    const ankle = [x, .02056 + .0640207653 * c + .1457756 * s, .14 - .1457756 * c + .0640207653 * s];
    return { ankle, knee: midJoint(hip(u), ankle, TH, SH, [x, .5, .9]) };
  }

  function angles(u) {
    const h = hip(u), { knee: k, ankle: a } = support(u);
    return [Math.atan2(k[2] - h[2], h[1] - k[1]), Math.atan2(k[2] - a[2], k[1] - a[1]),
      k[0] - h[0], a[0] - k[0]];
  }
  const off = angles(.4), land = angles(0);
  const top = [3 * DEG, 139 * DEG, .003 * sign, 0];
  function segment(length, dx, angle) {
    const radius = Math.sqrt(length * length - dx * dx);
    return [dx, -radius * Math.cos(angle), radius * Math.sin(angle)];
  }
  function point(t) {
    const u = run.ph(side, t);
    if (u <= .4) return support(u);
    // The knee is reconstructed directly in the sagittal plane. A global forward
    // pole would roll the thigh outwards when the shin folds up behind the hip.
    const [thigh, shin, dx, sx] = lerp(u < .7 ? off : land, top, kick(u));
    const knee = add(hip(u), segment(TH, dx, thigh));
    return { knee, ankle: add(knee, segment(SH, sx, -shin)) };
  }
  return {
    mode: 'free', frame: 'world', ankle: t => point(t).ankle, pole: t => point(t).knee,
    rot: [[[1, 0, 0], t => pitch(run.ph(side, t))]],
  };
}

const g = build(5, {
  pelvis, hips: run.hips, chest: { waist: [[[1, 0, 0], 0]] }, hands: run.hands,
  feet: { left: leg('left'), right: leg('right') }, constraints: [], solve: { vars: [], reg: {} },
}, {
  kick: run.lift, hingeL: t => hinge(run.ph('left', t)), hingeR: t => hinge(run.ph('right', t)),
});
export default {
  ...old, id: 'h-butt-kicks-r2',
  timeline: { duration: 5, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  v6: { forefoot: { left: 'hingeL', right: 'hingeR' } }, reviewed: false, releaseEligible: false,
};
