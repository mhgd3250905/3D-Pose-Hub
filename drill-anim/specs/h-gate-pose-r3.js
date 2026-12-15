import original from './h-gate-pose-r2.js';
const s=structuredClone(original);
s.id='h-gate-pose-r3';
s.revisionOf=original.id;
// Leave room for the entire instep and the turned-out shoe.
s.props[0].size[1]=.90;
export default s;
