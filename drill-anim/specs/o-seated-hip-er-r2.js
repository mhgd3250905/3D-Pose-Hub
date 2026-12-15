import source from './o-seated-hip-er.js';
const s=structuredClone(source);
s.id='o-seated-hip-er-r2';
s.revisionOf=source.id;
// Align the planted knee with the supporting foot. Keep the active arc unchanged.
Object.assign(s.pose.base.feet.left,{thighTwist:-1.6,kneeTwist:-12.2});
s.props[0].height=.4431;
export default s;
