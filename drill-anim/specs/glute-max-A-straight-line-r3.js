// Fix the shoulder anchor through the entire cycle. With a constant upper
// trunk angle, the neck and skull stay put and both palms remain planted.
import previous from './glute-max-A-straight-line-r2.js';

const s = structuredClone(previous);
s.id = 'glute-max-A-straight-line-r3';
const { base, deltas } = s.pose;
const z = [0, 0, 1];
base.chest = { body: [[z, -21]], waist: [[z, 31.23]] };
deltas.lift.chest = { body: [[z, 17]], waist: [[z, -35.77]] };
base.constraints[0].value = .0973;
delete deltas.lift.constraints;
export default s;
