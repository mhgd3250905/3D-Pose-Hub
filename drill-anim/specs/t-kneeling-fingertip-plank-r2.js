// A kneeling fingertip hold on the V5 player with MCP-relative joint pivots.
// Keep the nine-second cycle. Keep each tip down while the finger bases lift.
import old from './t-kneeling-fingertip-plank.js';
import { SH } from './_fb4a-body.mjs';

const spec = structuredClone(old);
spec.id = 't-kneeling-fingertip-plank-r2';
spec.revisionOf = old.id;
const base = spec.pose.base;
const kneeX = .826, kneeY = .04872, ay = .2332;
const ax = kneeX + Math.sqrt(SH**2 - (ay-kneeY)**2);
for (const c of base.constraints) {
  if (c.type === 'joint' && c.joint.endsWith('Knee')) c.value = c.axis[0] ? kneeX : kneeY;
}

// MCP flexion and thumb rotation fitted to the two meshes independently,
// at 1/12 intervals of lift. Columns run from index to little finger, then thumb.
const bends = {
  left: [
    [6.823,6.257,7.953,17.946,3.224],
    [6.968,5.789,7.507,18.227,5.158],
    [7.128,5.35,7.064,18.605,7.063],
    [7.342,4.915,6.619,18.992,9.018],
    [7.622,4.506,6.174,19.447,11.018],
    [7.931,4.088,5.805,19.97,13.038],
    [8.313,3.661,5.458,20.586,15.09],
    [8.689,3.267,5.141,21.173,17.213],
    [9.131,2.907,4.887,21.862,19.377],
    [9.634,2.605,4.67,22.76,21.56],
    [10.23,2.316,4.502,23.86,23.873],
    [10.952,2.097,4.333,25.264,26.449],
    [11.772,1.907,4.255,26.942,29.335]
  ],
  right: [
    [7.849,7.091,8.681,18.857,4.073],
    [8.037,6.627,8.254,19.147,5.996],
    [8.276,6.194,7.829,19.406,7.91],
    [8.466,5.742,7.394,19.761,9.859],
    [8.705,5.269,6.99,20.188,11.832],
    [8.997,4.817,6.612,20.735,13.812],
    [9.342,4.404,6.264,21.383,15.865],
    [9.742,4.005,5.966,22.103,17.986],
    [10.219,3.644,5.712,22.834,20.196],
    [10.676,3.33,5.482,23.772,22.351],
    [11.274,3.054,5.263,24.929,24.639],
    [11.951,2.832,5.11,26.322,27.188],
    [12.727,2.616,5.033,28.003,30.057]
  ],
};
function digits(side, u) {
  const i = Math.min(11, Math.floor(12*u));
  const [a,b,c,d,e] = bends[side][i].map((x,j) => x + (bends[side][i+1][j] - x)*(12*u-i));
  return [a,10*u,-5*u,6, b,10*u,-5*u,2, c,10*u,-5*u,2, d,11*u,-4*u,5, e,-6+12*u+4*u**3,0];
}
const tracks = spec.timeline.tracks;
for (const [side,sign] of [['left',1],['right',-1]]) {
  base.feet[side] = {
    mode:'free', frame:'world', ankle:[ax,ay,sign*.085],
    rot:[[[1,0,0],85],[[0,1,0],-90]], pole:[kneeX,kneeY,sign*.085],
  };
  const sequence = [];
  for (const [i,[,u]] of tracks.up.entries()) {
    const rad = (1+17*u)*Math.PI/180;
    const values = [.154-.016*u,.027+.045*u,sign*.19,
      -Math.cos(rad),-Math.sin(rad),-.17*sign, Math.sin(rad),-Math.cos(rad),sign*(-.15-.125*u)];
    const start = sign>0 ? 0 : 9;
    for (const [j,v] of values.entries()) tracks['k'+(start+j)][i][1] = v;
    sequence.push(digits(side,u));
  }
  spec.v5r2.hands[side] = sequence;
}
spec.reviewed = false;
spec.releaseEligible = false;
export default spec;
