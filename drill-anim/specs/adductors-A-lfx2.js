// Spread the transfer between leg constraints over the beginning and end of
// each side. Keep stance, sole pivot, knee direction and bottom pose unchanged.
import original from './adductors-A-lfx1.js';

const s = structuredClone(original);
s.id = 'adductors-A-lfx2';
const tracks = s.timeline.tracks;
for (const side of ['R', 'L']) {
  tracks['w' + side] = tracks[side].map(([time, amount, easing]) => {
    if (amount < 0 || amount > 1) throw Error('Expected normalized side squat progress');
    return [time, +(1 - (1 - amount) ** 7).toFixed(6), easing];
  });
}
export default s;
