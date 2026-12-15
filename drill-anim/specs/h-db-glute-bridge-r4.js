import original from './h-db-glute-bridge-r3.js';
const s=structuredClone(original);
s.id='h-db-glute-bridge-r4';
s.revisionOf=original.id;
// Put the inner faces beyond the relaxed thumbs. Keep both plates
// close to the hip creases through the original two lift cycles.
import {keys} from './_home-armfix-r1.mjs';
const bell=s.props.find(p=>p.type==='dumbbell');
bell.length=.414;
bell.plate=.054;
const lift=keys(s.timeline.tracks.lift,8);
for(const key of s.timeline.tracks.dbz)key[1]-=.036*lift(key[0]);
export default s;
