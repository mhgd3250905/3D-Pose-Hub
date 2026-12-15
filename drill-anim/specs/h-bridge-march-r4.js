// March from a held bridge. Each foot lifts, pauses and returns in
// 0.6 s per phase. Both feet are down for 0.2 s before the other side.
import previous from './h-bridge-march-r3.js';
import { build, keys } from './_home-armfix-r1.mjs';

const X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
const step = keys([[0,0],[.6,1],[1.2,1],[1.8,0]], 4);
const mR = t => step(t), mL = t => step(t + 2);
const hands = {}, feet = {};
for (const [s,g] of [['left',-1],['right',1]]) {
  // Keep the r3 arm layout: palms down, fingers toward the feet,
  // straight elbows just short of lockout, arms about 20 degrees out.
  // Use the V6 roll split from the single-leg bridge at this shoulder angle.
  hands[s] = {
    mode: 'free', frame: 'world', wrist: [-.0215,g < 0 ? .02992 : .02922,g*.348],
    finger: [1,0,g*.364], normal: [0,-1,0], relax: 0,
    poleUp: [0,-1,g*.3], upperArmTwist: -60*g, elbowTwist: -74*g,
  };
  const lift = g < 0 ? mL : mR;
  // Preserve a small marching step. The shoe travels back toward the
  // hips only while airborne and the knee follows the shoe's centre.
  feet[s] = {
    mode: 'free', frame: 'world',
    ankle: t => [.425-.068*lift(t),.0842+.104*lift(t),g*.11],
    rot: [[X,t => 4*lift(t)],[Y,90]], pole: [.18,.7,g*.11],
    thighTwist: -.95*g, kneeTwist: 3.9*g,
  };
}

// Fix the top position throughout. The upper trunk stays at 10.23 degrees
// and the V6 shoulder blades, palms and back of the head touch the mat.
const motion = build(8, {
  pelvis: [-.126202,.25593,0],
  hips: { up: [-1,0,0], front: Y, rot: [[Z,29]] },
  chest: { body: [[Z,25]], waist: [[Z,-43.77]] },
  hands, feet, constraints: [], solve: { vars: [], reg: {} },
}, { mR, mL, effort: t => mR(t) + mL(t) });
const props = structuredClone(previous.props);
props[0].size[1] = .96; // include both palms and fingertips

export default {
  ...previous, id: 'h-bridge-march-r4', revisionOf: previous.id, fps: 30, breath: 0, props,
  v5: { headFlexDeg: 19 },
  timeline: { duration: 8, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  stillAt: .9, keyFrames: [0,.9,1.9,2.9,3.9],
  reviewed: false, releaseEligible: false,
};
