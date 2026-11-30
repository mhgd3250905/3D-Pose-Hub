import baseline from './h-band-leg-out-lfx2.js';

const candidate = structuredClone(baseline);
candidate.id = 'h-band-leg-out-lfx2-va1';
candidate.revisionOf = baseline.id;

// Right hip in the armfix-r2 rest frame. Extend the existing target
// radially, keeping its sweep direction and the shoe's band attachment.
const hip = [-0.081543, 0.9157380653284275, 0.0036963];
const ankleTracks = ['k9', 'k10', 'k11'].map(key => candidate.timeline.tracks[key]);
const reach = 0.8255;
for (let frame = 0; frame < ankleTracks[0].length; frame++) {
  const time = ankleTracks[0][frame][0];
  if (ankleTracks.some(track => track[frame]?.[0] !== time)) throw Error('Right ankle tracks must share frame times');
  const offset = ankleTracks.map((track, axis) => track[frame][1] - hip[axis]);
  const scale = reach / Math.hypot(...offset);
  for (const [axis, track] of ankleTracks.entries()) track[frame][1] = hip[axis] + offset[axis] * scale;
}

export default candidate;
