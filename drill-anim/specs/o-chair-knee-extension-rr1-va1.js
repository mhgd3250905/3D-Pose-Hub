import published from './o-chair-knee-extension-rr1.js';

// Seated right hip and segment lengths measured from the published V5 bind and frame 0.
const hipY = 0.55619636;
const hipZ = 0.02046720;
const thighLength = 0.40974002;
const shinLength = 0.41677254;
const startingThighPitch = -9.57022;
const startingKneeAngle = 81.73568;
const peakKneeAngle = 172;
const radians = Math.PI / 180;
const { extend, k1, k2, k3 } = published.timeline.tracks;
const ankleY = [];
const ankleZ = [];
const shoePitch = [];

for (const [index, [time, amount, easing]] of extend.entries()) {
  if (amount === 0) {
    ankleY.push(k1[index]);
    ankleZ.push(k2[index]);
    shoePitch.push(k3[index]);
    continue;
  }
  // Lift the knee briefly as the sole clears the floor, then settle the thigh
  // back onto the chair before the near-straight hold.
  const clearance = amount < 0.5 ? Math.sin(2 * Math.PI * amount) ** 1.5 : 0;
  const thighPitch = (startingThighPitch + 4.8 * clearance) * radians;
  const kneeAngle = startingKneeAngle + (peakKneeAngle - startingKneeAngle) * amount;
  const shinPitch = thighPitch + (180 + kneeAngle) * radians;
  ankleY.push([time, hipY + thighLength * Math.sin(thighPitch) + shinLength * Math.sin(shinPitch), easing]);
  ankleZ.push([time, hipZ + thighLength * Math.cos(thighPitch) + shinLength * Math.cos(shinPitch), easing]);
  shoePitch.push([time, k3[index][1] - 22 * amount ** 3, easing]);
}

export default {
  ...published,
  id: 'o-chair-knee-extension-rr1-va1',
  timeline: {
    ...published.timeline,
    tracks: { ...published.timeline.tracks, k1: ankleY, k2: ankleZ, k3: shoePitch },
  },
};
