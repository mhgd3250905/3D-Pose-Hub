import fs from 'node:fs';

const [reportPath] = process.argv.slice(2);
const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
const frames = report.samples;
const start = frames[0];
const end = frames.at(-1);
const range = values => [Math.min(...values), Math.max(...values)].map(x => +x.toFixed(2));
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const clamp = x => Math.max(-1, Math.min(1, x));
const distanceMm = (a, b) => Math.hypot(...a.map((x, i) => x - b[i])) * 1000;
const jointDriftMm = key => Math.max(...frames.map(s => distanceMm(s.J[key], start.J[key])));
const orientationChangeDeg = key => Math.max(...frames.map(s =>
  2 * Math.acos(clamp(Math.abs(dot(s.Q[key], start.Q[key])))) * 180 / Math.PI));
const fullCycle = start.f === 0 && end.f === report.frames && frames.length === report.frames + 1;
const round = x => +x.toFixed(2);
const angles = Object.fromEntries(['leftElbow', 'rightElbow', 'leftKnee', 'rightKnee']
  .map(key => [key, range(frames.map(s => s.ang[key]))]));
const summary = {
  id: report.id, sampleCount: frames.length, fullCycle,
  angleRangeDeg: angles, floorWorstMm: report.summary.floorWorst,
  pageErrors: report.summary.pageErrors, solverWarnFrames: report.summary.solverWarnFrames,
  endpointMm: round(Math.max(...Object.keys(start.J).map(key => distanceMm(end.J[key], start.J[key])))),
  endpointDeg: round(Math.max(...Object.keys(start.Q).map(key =>
    2 * Math.acos(clamp(Math.abs(dot(end.Q[key], start.Q[key])))) * 180 / Math.PI))),
};

switch (report.id) {
  case 'h-wall-forearm-slide-lift-off': {
    const plane = (s, side) => Math.min(s.fm.wall['hand' + side], s.fm.wall['forearm' + side]);
    const on = frames.filter(s => s.t <= 2.03 || s.t >= 3.9);
    const off = frames.filter(s => s.t >= 2.63 && s.t <= 3.3);
    summary.action = Object.fromEntries([['left', 'L'], ['right', 'R']].map(([side, short]) => [side, {
      slideClearanceMm: range(on.map(s => plane(s, short))),
      handSlideClearanceMm: range(on.map(s => s.fm.wall['hand' + short])),
      forearmSlideClearanceMm: range(on.map(s => s.fm.wall['forearm' + short])),
      liftOffClearanceMm: range(off.map(s => plane(s, short))),
      footDriftMm: round(jointDriftMm(side + 'Foot')),
      wristSlideMm: round(range(frames.map(s => s.hands[side].W[1] * 1000))[1] - start.hands[side].W[1] * 1000),
    }]));
    summary.action.wallWorstMm = Math.min(...Object.values(report.summary.wallMinMm));
    summary.action.torsoDriftDeg = round(orientationChangeDeg('torso'));
    break;
  }
  case 'h-prone-hand-behind-back-lift-off':
    summary.action = {
      activeHandRiseMm: round(range(frames.map(s => s.hands.right.K[1] * 1000))[1] - start.hands.right.K[1] * 1000),
      otherHandFloorMm: range(frames.map(s => s.minY.handL)),
      torsoDriftDeg: round(orientationChangeDeg('torso')),
      pelvicDriftDeg: round(orientationChangeDeg('pelvis')),
      torsoGap: report.summary.gap?.['handR>torso'],
    };
    break;
  default:
    throw Error('Unrecognized r3 upper-body action ' + report.id);
}
process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
