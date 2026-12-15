// The V5 shoe rolls over the 30 mm towel. Keep both heels on the floor,
// leaving a fraction of a millimetre for the lower edge of each shoe.
import curl from './h-towel-isometric-curl-r2.js';
const s = structuredClone(curl);
s.id = 'h-towel-isometric-curl-r3';
s.revisionOf = curl.id;
for (const side of ['left', 'right']) {
  const x = side === 'left' ? .12962 : -.12962;
  s.pose.base.feet[side] = {
    mode: 'free', frame: 'world', ankle: [x, .09260, 0],
    rot: [[[1, 0, 0], -15.4923]], pole: [x, .5, 1],
  };
}
export default s;
