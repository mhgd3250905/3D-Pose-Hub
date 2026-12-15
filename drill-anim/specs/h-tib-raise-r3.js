// Allow for the shoulder and pelvis correction meshes in the loaded pose.
import raises from './h-tib-raise-r2.js';
const spec = structuredClone(raises);
spec.id = 'h-tib-raise-r3';
spec.revisionOf = raises.id;
spec.props[0].at[2] = -.0412;
export default spec;
