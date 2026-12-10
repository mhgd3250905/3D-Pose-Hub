// EP.948 @cause · sit-slouch-B : right-side true profile, CLOSE shot (no mirror, person faces screen-right).
// Shares the exact same animation as sit-slouch-A (sit-slouch-pose.mjs) so frames align 1:1.
// Camera sits on the body's right (-X); with the person facing +Z this shows the right side with the
// face/front pointing to screen-right. Frames hip/waist/thigh (close-up). Draft only.
import { makePose, DUR, FPS } from './sit-slouch-pose.mjs';
const P = makePose();
export default {
  id: 'sit-slouch-B', name: '久坐塌腰 B 近景(side)', nameEn: 'Sit-Slouch B (side close)',
  fps: FPS, size: 720,
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['hip-flexors'], side: 'both', pulseTrack: 'effort', pulseBase: 0.2 },
  camera: { dir: [-1, 0.12, 0], fit: ['waist', 'pelvis', 'leftHip', 'rightHip', 'leftKnee', 'rightKnee', 'leftShoulder', 'rightShoulder'], pad: 0.06, k: 0.9, drift: 0, at: 5.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 1000, cx: 512, cy: 480 }, stillAt: 5.0,
  shadow: { joints: ['leftAnkle', 'rightAnkle', 'pelvis'], blobs: [{ j: 'leftAnkle', rx: 46, ry: 11, a: 0.5 }, { j: 'rightAnkle', rx: 46, ry: 11, a: 0.5 }], bands: [] },
  props: [{ type: 'chair', at: [0, 0, -0.03], yaw: 0, height: 0.45, width: 0.44, depth: 0.42, back: 0.42 }],
  keyFrames: [5.0, 7.7, 10.4],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: ['handL|thighL', 'handR|thighR'] },
};
