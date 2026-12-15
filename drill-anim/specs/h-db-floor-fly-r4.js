import source from './h-db-floor-fly-r3.js';
import {floorPair} from './_floor-dumbbell-pair-r1.mjs';
// Stop 0.15 degrees earlier so both elbows meet the mat without crossing it.
const trimmed=structuredClone(source);
for(const k of trimmed.timeline.tracks.press)k[1]+=(1-k[1])*.15/98.6;
const s=floorPair(trimmed,'h-db-floor-fly-r4',true);
s.timeline.tracks.press=source.timeline.tracks.press;
s.pose.base=source.pose.base;
export default s;
