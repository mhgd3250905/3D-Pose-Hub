import firstPass from './o-chair-knee-extension-rr1-r2.js';

const s = structuredClone(firstPass);
s.id = 'o-chair-knee-extension-r3';
s.revisionOf = firstPass.id;
// Match the support plane under both hips while the shin swings.
s.props[0].height = .4519;
export default s;
