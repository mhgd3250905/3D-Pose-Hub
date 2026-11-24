import previous from './h-kneeling-thread-needle-vfix2.js';

const spec = structuredClone(previous);
spec.id = 'h-kneeling-thread-needle-vfix3';
spec.revisionOf = previous.id;

// Keep the complete threaded hand on the mat, including the longest fingertip.
const mat = spec.props.find(prop => prop.type === 'mat');
mat.size[1] = 1.00;
export default spec;
