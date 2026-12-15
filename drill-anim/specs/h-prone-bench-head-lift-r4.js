// Let the instep and the toe box both rest on the bench. Raising the
// ankle a little keeps the same soft knee without curling the toes up.
import previous from './h-prone-bench-head-lift-r3.js';
const s=structuredClone(previous);
s.id='h-prone-bench-head-lift-r4';
s.revisionOf=previous.id;
for(const foot of Object.values(s.pose.base.feet)){
  foot.ankle[1]=.09549;
  foot.ankle[2]=.1034;
  foot.rot[0][1]=-68.3;
}
export default s;
