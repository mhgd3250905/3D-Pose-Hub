import source from './h-db-side-lying-lateral-raise-r2.js';
const s=structuredClone(source);
s.id='h-db-side-lying-lateral-raise-r3';
s.revisionOf=source.id;
// Leave the head just tangent to the supporting upper arm.
s.v5r2.head=s.v5r2.head.map(([flex,,rot])=>[flex,-36.47,rot]);
export default s;
