// Banded quadruped kickback. Use current arm/leg lengths and the V6 toe hinge.
import old from './glute-max-B-bf1.js';
import { build, keys, DEG } from './_home-armfix-r1.mjs';
import { add, TH, SH, bodyX, reach } from './_fb4a-body.mjs';

const hips = { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 5.2]] };
const shoulder = bodyX([0, 0, 0], hips).shoulder('right');
const pelvis = [-shoulder[0], .51435 - shoulder[1], 0], body = bodyX(pelvis, hips);
const arm = sign => ({
  mode: 'free', frame: 'world', wrist: [0, .02975, .19 * sign],
  finger: [1, 0, sign * .09], normal: [0, -1, 0], pole: [-.44, .27, .3 * sign], relax: 0,
});

// The kneecap and flexed forefoot share the support. The pelvis remains level.
const knee = add(body.hip('left'), [-.03, -Math.sqrt(TH ** 2 - .03 ** 2), 0]);
const rise = .17605 - knee[1];
const left = {
  mode: 'free', frame: 'world', pole: knee,
  ankle: add(knee, [-Math.sqrt(SH ** 2 - rise ** 2), rise, 0]),
  rot: [[[1, 0, 0], 78], [[0, 1, 0], 90]],
};

// Preserve two repetitions and both one-second holds. Follow the hip arc at
// fixed reach so the working knee keeps a slight bend even at the turnaround.
const kick = keys([[0, 0], [.4, 0], [1.4, 1], [2.4, 1], [3.7, 0]], 4);
const hip = body.hip('right'), length = reach(TH, SH, 176);
const right = {
  mode: 'free', frame: 'world', pole: [hip[0], -.8, hip[2]],
  ankle(t) {
    const a = (-16 + 19.1 * kick(t)) * DEG;
    return add(hip, [-length * Math.cos(a), length * Math.sin(a), 0]);
  },
  rot: [[[1, 0, 0], t => 83 + 8 * kick(t)], [[0, 1, 0], 90]],
};

const g = build(8, {
  pelvis, hips, hands: { left: arm(-1), right: arm(1) }, feet: { left, right },
  constraints: [], solve: { vars: [], reg: {} },
}, { kick, forefoot: () => -78 });

// Two parallel strands, both attached just above the ankles. Offsets are in
// Hub shin-local metres. Keep the original mat, tube radius, colour and sag.
const props = structuredClone(old.props);
const [upper, lower] = props.filter(p => p.type === 'band');
upper.from = { bone: 'rightShin', offset: [.0333, -.341, -.036] };
upper.to = { bone: 'leftShin', offset: [-.0332, -.341, -.036] };
lower.from = { bone: 'rightShin', offset: [.0308, -.341, -.001] };
lower.to = { bone: 'leftShin', offset: [-.0307, -.341, -.001] };

export default {
  ...old, id: 'glute-max-B-r2', props, timeline: { duration: 8, tracks: g.tracks },
  pose: { base: g.base, deltas: g.deltas }, v6: { forefoot: { left: 'forefoot' } },
  reviewed: false, releaseEligible: false,
};
