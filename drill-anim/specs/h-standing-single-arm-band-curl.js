// Isolate the right-side curl from the published bilateral band curl.
import base from './h-band-biceps-curl-lfx3.js';

const deltas = Object.fromEntries(
  Object.entries(base.pose.deltas).filter(([, delta]) => !delta.hands?.left),
);
const tracks = Object.fromEntries(
  Object.entries(base.timeline.tracks).filter(([name]) => name === 'curl' || Object.hasOwn(deltas, name)),
);
const left = {
  mode: 'free',
  frame: 'chest',
  relax: 0,
  wrist: [.245, .904, .020],
  finger: [.1395, -.8721, .4691],
  normal: [-.9888, -.1481, .0189],
  poleUp: [.238, 1.12, -.16],
};
const [gripBand, workingBand] = base.props.filter(prop => prop.from.bone === 'rightHand');
// Seat the band on the floor and turn it upward outside the shoe.
const rightAnchor = { ...workingBand.to, offset: [0, -.078, .060] };
const leftAnchor = { ...rightAnchor, bone: 'leftFoot' };
const groundExit = [-.216, .008, .060];
const floorBand = { type: 'band', r: .006, sag: 0, colour: workingBand.colour };

export default {
  ...base,
  id: 'h-standing-single-arm-band-curl',
  revisionOf: base.id,
  sourceBatch: 'full-body-gaps-r2-batch2',
  name: '站姿单臂踩带弯举',
  nameEn: 'Standing Single-Arm Band Curl',
  timeline: { ...base.timeline, tracks },
  pose: {
    base: { ...base.pose.base, hands: { ...base.pose.base.hands, left } },
    deltas,
  },
  highlight: { ...base.highlight, side: 'right' },
  camera: { ...base.camera, dir: [-.75, .15, 1] },
  props: [
    gripBand,
    { ...workingBand, to: groundExit },
    { ...floorBand, from: groundExit, to: rightAnchor },
    { ...floorBand, from: rightAnchor, to: leftAnchor },
  ],
  v5: { grip: { ...base.v5.grip2, r: gripBand.r } },
};
