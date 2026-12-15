import { build, keys } from './_home-armfix-r1.mjs';

const duration = 8;
const stepLength = 0.16;
const toeSupportPitch = 81;
const lateralWeightShift = 0.020;
const progress = points => keys(points, duration);
const diagonal = {
  A: progress([[0, 0], [0.5, 0], [1.8, 1], [5.8, 1], [7.15, 0]]),
  B: progress([[0, 0], [2.35, 0], [3.65, 1], [4.25, 1], [5.55, 0]]),
};
const lift = p => Math.sin(Math.PI * p);
const transfer = progress([[0, 0], [0.48, -1], [1.8, -1], [2.3, 1], [3.65, 1],
  [4.25, 1], [5.55, 1], [5.8, -1], [7.15, -1], [7.6, 0]]);
const shift = t => stepLength * (diagonal.A(t) + diagonal.B(t)) / 2;

function hand(sign) {
  const phase = diagonal[sign===1 ? 'A' : 'B'];
  const z = sign*.2;
  return {
    mode:'free',frame:'world',relax:0,
    wrist:t=>[stepLength*phase(t),.02978+.056*lift(phase(t)),z],
    finger:[1,sign===1?-.004:0,sign*.10], normal:[0,-1,0],
    pole:t=>[shift(t)-.51,.35,sign*.46],
    elbowTwist:t=>-sign*(48.7+3.3*sign*transfer(t)+6.8*lift(phase(t))-2*Math.abs(diagonal.A(t)-diagonal.B(t))),
  };
}

function foot(sign) {
  const phase=diagonal[sign===1?'B':'A'];
  const z=sign*.105,q=toeSupportPitch*Math.PI/180;
  const x=-.903-.1457756*Math.cos(q)+.0640207653*Math.sin(q);
  const y=.02036+.1457756*Math.sin(q)+.0640207653*Math.cos(q);
  return {
    mode:'free',frame:'world',ankle:t=>[x+stepLength*phase(t),y+.045*lift(phase(t)),z],
    rot:[[[1,0,0],toeSupportPitch],[[0,1,0],90]],pole:t=>[shift(t)-.48,-.24,z],
  };
}

const motion=build(duration,{
  pelvis:t=>[-.434+shift(t),.482,lateralWeightShift*transfer(t)],
  hips:{up:[1,0,0],front:[0,-1,0],rot:[[[0,0,1],0]]},
  hands:{left:hand(-1),right:hand(1)},feet:{left:foot(-1),right:foot(1)},
  constraints:[],solve:{vars:[],reg:{}},
},{effort:t=>.4+.6*Math.max(lift(diagonal.A(t)),lift(diagonal.B(t))),pad:t=>-toeSupportPitch});
export default {
  id: 'h-bear-crawl-forward-back-r3', revisionOf: 'h-bear-crawl-forward-back-r2', name: '熊爬前进后退', nameEn: 'Forward and Back Bear Crawl',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false, alignBendPlanes: true, breath: 0,
  v6: { forefoot: {left:'pad',right:'pad'} }, reviewed:false, userAccepted:false, releaseEligible:false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['abs', 'quadriceps', 'deltoids'], side: 'both', pulseTrack: 'effort', pulseBase: 0.3 },
  camera: { dir: [0.60, 0.54, 1], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm',
    'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.15, k: 1, at: 2.9, drift: 0 },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 523 },
  props: [], stillAt: 2.9, keyFrames: [0, 1.15, 1.9, 2.9, 3.95, 4.9, 6.4, 7.8],
  qa: { pins: [], allowContact: [] },
};
