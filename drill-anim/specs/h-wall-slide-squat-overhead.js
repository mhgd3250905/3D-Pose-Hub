import { build, keys } from '../lib/home-anim.mjs';
import { DEG } from '../lib/ss-geo.mjs';

const duration = 6;
const topHeight = 0.90535;
const bottomHeight = 0.636;
const footHalfWidth = 0.184;
const ankleDepth = 0.375;
const descent = keys([[0, 0], [3, 1], [4, 1]], duration);
const height = time => topHeight + (bottomHeight - topHeight) * descent(time);
// Match the rear garment edge as the hips flex. The waist stays at a fixed
// depth, so this small depth correction cannot pull the upper back away.
function pelvisDepth(time) {
  const down = descent(time);
  return 0.1109 - 0.0085 * down + 0.0025 * down ** 2;
}
const waistDepth = 0.1067726;
const waistUp = 0.12201651;
const waistBack = -0.00372741;
const waistRadius = Math.hypot(waistUp, waistBack);

function lowerBackAngle(time) {
  return Math.asin((waistDepth - pelvisDepth(time)) / waistRadius) - Math.atan2(waistBack, waistUp);
}

const shoulderDepth = waistDepth - 0.00869729;
const upperArm = 0.2567805;
const forearm = 0.2280465;
const armReach = Math.sqrt(upperArm ** 2 + forearm ** 2 - 2 * upperArm * forearm * Math.cos(174 * DEG));
const sideSign = side => side === 'left' ? 1 : -1;

function hand(side) {
  const sign = sideSign(side);
  const wristDepth = side === 'left' ? 0.0206 : 0.02015;
  const wristRaise = Math.sqrt(armReach ** 2 - (0.304 - 0.1879072) ** 2 - (wristDepth - shoulderDepth) ** 2);
  return {
    mode: 'free', frame: 'world',
    wrist: time => {
      const tilt = lowerBackAngle(time);
      const shoulderY = height(time) + waistUp * Math.cos(tilt) - waistBack * Math.sin(tilt) + 0.28470529;
      return [sign * 0.304, shoulderY + wristRaise, wristDepth];
    },
    finger: [0, 1, 0], normal: [0, 0, 1], relax: 0,
    pole: time => [sign * 0.57, height(time) + 0.63, 0.10],
  };
}

function foot(side) {
  const sign = sideSign(side);
  return {
    mode: 'floor', at: [sign * footHalfWidth, ankleDepth], heading: sign * 5, pitch: 0,
    pole: time => [sign * 0.162, height(time) - 0.33, 1.05],
  };
}

const motion = build(duration, {
  pelvis: time => [0, height(time), pelvisDepth(time)],
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: {
    body: [[[1, 0, 0], time => lowerBackAngle(time) / DEG]],
    waist: [[[1, 0, 0], time => -lowerBackAngle(time) / DEG]],
  },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { descent });

const fit = ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'leftKnee', 'rightKnee'];
export default {
  id: 'h-wall-slide-squat-overhead', name: '背靠墙举臂下滑蹲', nameEn: 'Overhead Wall Slide Squat',
  sourceBatch: 'fitness-r14-wallslide', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  props: [{ type: 'wall', at: [0, 0, 0], yaw: 0, size: [1.25, 2.05, 0.065], base: '#adbdc7', rimK: 0 }],
  v5: { headFlexDeg: -11.2, segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  highlight: { groups: ['quadriceps', 'glute-max'], side: 'both', pulseTrack: 'descent', pulseBase: 0.46 },
  camera: { dir: [0.97, 0.23, 0.58], fit, pad: 0.15, fitTimeline: true, at: 3.5 },
  frame: { mode: 'fit', width: 810, height: 890, cx: 515, cy: 520 },
  stillAt: 3.5, keyFrames: [0, 1.5, 3.5, 5],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'elbow.left', min: 170 }, { j: 'elbow.right', min: 170 }],
    allowContact: ['head|wall', 'upperBack|wall', 'pelvis|wall', 'handL|wall', 'handR|wall', 'footL|floor', 'footR|floor'],
  },
};
