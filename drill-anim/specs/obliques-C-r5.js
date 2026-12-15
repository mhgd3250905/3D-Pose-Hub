import original from './obliques-C-r4.js';
const s=structuredClone(original);
s.id='obliques-C-r5';
s.revisionOf=original.id;
// Face the loop away from both wrists throughout the diagonal pull.
s.props[1].angle=105;
export default s;
