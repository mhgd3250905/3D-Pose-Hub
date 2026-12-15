// Wall slide with symmetric arms and a planted stance.
import source from './serratus-B-r2-et1.js';
import {build, keys, UA, FA, DEG} from './_home-armfix-r1.mjs';

const {duration, tracks} = source.timeline;
const slideAt = keys(tracks.slide, duration);
const reachAt = keys(tracks.prot, duration);
const pelvisAt = t => [0, 0.95757 - 0.00024 * reachAt(t), 0.008 * reachAt(t)];
const chestPitch = t => 1.4 * reachAt(t);

function arm(t, x) {
  const s = slideAt(t), p = reachAt(t), phi = (90 + 29 * s) * DEG;
  const angle = chestPitch(t) * DEG;
  const [,py,pz] = pelvisAt(t);
  const shoulderY = py + .4067216 * Math.cos(angle) + .0124247 * Math.sin(angle);
  const shoulderZ = pz + .4067216 * Math.sin(angle) - .0124247 * Math.cos(angle);
  const elbow = [x, shoulderY - UA * Math.cos(phi), shoulderZ + UA * Math.sin(phi)];
  const frontTilt = (0.246 - elbow[2]) * 2 / FA;
  // Reserve the forearm mesh thickness and the roller curvature in depth.
  const contactDepth = 0.2428 - 0.025 * frontTilt ** 2;
  const forearmZ = (contactDepth - elbow[2]) * 2 / FA;
  const finger = [0, Math.sqrt(1 - forearmZ ** 2), forearmZ];
  const wrist = elbow.map((v, i) => v + FA * finger[i]);
  return {elbow, wrist, finger, twist: -9.11};
}

const hand = x => ({
  mode:'free', frame:'world',
  wrist:t=>arm(t,x).wrist, pole:t=>arm(t,x).elbow, finger:t=>arm(t,x).finger,
  normal:[-Math.sign(x),0,0], elbowTwist:t=>Math.sign(x)*arm(t,x).twist, relax:1,
});
const body = build(duration, {
  pelvis:pelvisAt, hips:source.pose.base.hips,
  chest:{body:[[[1,0,0],chestPitch]]},
  hands:{left:hand(.1879072),right:hand(-.1879072)},
  feet:source.pose.base.feet, constraints:[], solve:{vars:[]},
}, tracks);
export default {
  ...source, id:'serratus-B-r3', revisionOf:source.id,
  alignBendPlanes:true, breath:0,
  pose:{base:body.base,deltas:body.deltas}, timeline:{duration,tracks:body.tracks},
  keyFrames:[.1,1.5,2.6,4.1], reviewed:false, releaseEligible:false,
};
