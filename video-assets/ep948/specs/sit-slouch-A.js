// EP.948 @cause · sit-slouch-A : q34 oblique-front FULL shot (720 square, RGB on dark v7 ground).
// Same animation as sit-slouch-B (share sit-slouch-pose.mjs) -> frames align 1:1.
// Draft: hip-flexors highlighted while slouching (final highlight colour/beats decided after 开哥 review).
import { makePose, DUR, FPS } from './sit-slouch-pose.mjs';
const P = makePose();
export default {
  id: 'sit-slouch-A', name: '久坐塌腰 A 全景(q34)', nameEn: 'Sit-Slouch A (3/4 full)',
  fps: FPS, size: 720,
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hip-flexors'], side: 'both', pulseTrack: 'effort', pulseBase: 0.2 },
  camera: { dir: [-1, 0.22, 0.7], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.14, k: 0.95, drift: 0, at: 5.0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 980, cx: 512, cy: 500 }, stillAt: 5.0,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [{ j: 'leftAnkle', rx: 46, ry: 11, a: 0.6 }, { j: 'rightAnkle', rx: 46, ry: 11, a: 0.6 }], bands: [] },
  props: [{ type: 'chair', at: [0, 0, -0.03], yaw: 0, height: 0.45, width: 0.44, depth: 0.42, back: 0.42 }],
  keyFrames: [0.15, 2.8, 5.0, 10.4],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: ['handL|thighL', 'handR|thighR'] },
};
