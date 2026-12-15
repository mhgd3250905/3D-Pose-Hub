import source from './h-db-cuban-press.js';

// Match the elbow hinge to the forearm throughout the upper-arm
// rotation. Preserve the three stages, both grips and the return path.
const s=structuredClone(source);
s.id='h-db-cuban-press-r2';
s.revisionOf=source.id;
s.alignBendPlanes=true;
export default s;
