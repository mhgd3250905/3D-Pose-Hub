// Drive both knee angles continuously. The previous reach-weight handover
// moved a knee 60 mm in one frame and kept the raised shoe pointing forward
// even after the straight leg moved far out to the side.
import original from './t-wide-side-squat-shift.js';

const s = structuredClone(original);
s.id = 't-wide-side-squat-shift-r2';
const { base, deltas } = s.pose;
const { tracks } = s.timeline;
const rad = Math.PI / 180;
const half = .375;
const out = 20;

// A near straight knee throughout the free side, a horizontal thigh at
// the bottom on the loaded side. Solve lateral travel and height together.
base.pelvis = [0, .9, 0];
base.constraints = base.constraints.slice(0, 2);
for (const c of base.constraints) c.angle = 175;
base.solve.vars = ['px', 'py'];
for (const key of ['wR', 'wL', 'lx', 'lz', 'rx', 'rz']) {
  delete tracks[key];
  delete deltas[key];
}
for (const [key, idx] of [['R', 1], ['L', 0]]) {
  deltas[key].constraints = [{}, {}];
  deltas[key].constraints[idx].angle = 71;
  deltas[key].pelvis = [0, .9, -.19];
  delete deltas[key].feet;
}

// Bone rolls (degrees) calibrated at 10% intervals from the armfix leg
// lengths and the plane through hip, knee and ankle. Bring the kneecap
// around with the raised foot, keeping the two bones aligned at the knee.
const thigh = [-18.3,-21.8,-24.8,-26.9,-27.8,-27.1,-24.7,-20.5,-14.8,-8.2,-2.1];
const shin = [-19.8,-24.6,-28.2,-30.1,-29.9,-27.3,-22.4,-15.1,-6,4.5,15.8];
const raised = [-18.3,-24.4,-30.5,-36.7,-43,-49.4,-55.9,-62.6,-69.4,-76.5,-84];
function lookup(samples, p) {
  const i = Math.min(9, Math.floor(p * 10));
  return samples[i] + (samples[i + 1] - samples[i]) * (p * 10 - i);
}
for (const [side, sign, stance, free] of [['left', 1, 'L', 'R'], ['right', -1, 'R', 'L']]) {
  // Preserve the heel contact while the forefoot lifts and rotates out.
  const rows = tracks[stance].map(([, p], i) => {
    const q = tracks[free][i][1];
    const yaw = (out + 46 * q) * rad;
    const lift = 45 * q * rad;
    const along = .0456 * Math.cos(lift) - .0824 * Math.sin(lift);
    const x = sign * (half - .0456 * Math.sin(out * rad) + along * Math.sin(yaw));
    const z = -.0456 * Math.cos(out * rad) + along * Math.cos(yaw);
    const guide = yaw + (14 * Math.sin(Math.PI * p) - 29 * p * p) * rad;
    const pole = [x + sign * Math.sin(guide) * Math.cos(lift),
      .084 + Math.sin(lift), z + Math.cos(guide) * Math.cos(lift)];
    return { at: [x, z], heading: sign * yaw / rad, pitch: -45 * q, pole,
      thighTwist: sign * (q ? lookup(raised, q) : lookup(thigh, p)),
      kneeTwist: sign * (q ? lookup(raised, q) - 1.5 : lookup(shin, p)) };
  });
  for (const [field, first] of Object.entries(rows[0])) {
    const n = Array.isArray(first) ? first.length : 1;
    base.feet[side][field] = n === 1 ? 0 : Array(n).fill(0);
    for (let j = 0; j < n; j++) {
      const key = side + field + j;
      const unit = n === 1 ? 1 : Array.from({length: n}, (_, a) => +(a === j));
      deltas[key] = { feet: { [side]: { [field]: unit } } };
      tracks[key] = rows.map((r, i) => [tracks[stance][i][0],
        +(n === 1 ? r[field] : r[field][j]).toFixed(7), 'linear']);
    }
  }
}
export default s;
