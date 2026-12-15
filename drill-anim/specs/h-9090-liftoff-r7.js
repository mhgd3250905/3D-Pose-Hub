import lift from './h-9090-liftoff-r6.js';

const s=structuredClone(lift);
s.id='h-9090-liftoff-r7';
s.revisionOf=lift.id;
// Leave room under both shoes when the R3 shins form right angles.
s.props[0].at[2]=-.04;
s.props[0].size[1]=1.42;
export default s;
