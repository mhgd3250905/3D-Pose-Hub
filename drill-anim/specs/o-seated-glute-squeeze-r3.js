// The seated squeeze is isometric: keep the subtle pelvic cue and the hold.
// Only fit the padded seat to the measured V6 sitting surface (434.4 mm).
import original from './o-seated-glute-squeeze-r2.js';
const s=structuredClone(original);
s.id='o-seated-glute-squeeze-r3';
if(s.props.length!==1 || s.props[0].type!=='chair')throw Error('Unexpected support');
s.props[0].height=.4345;
export default s;
