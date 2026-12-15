import original from './h-tall-kneeling-hip-hinge.js';
const s=structuredClone(original);
s.id='h-tall-kneeling-hip-hinge-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Rest both insteps on the mat without folding the ankles over the toes.
for(const foot of Object.values(s.pose.base.feet)){
  foot.ankle[0]=-.36672;
  foot.ankle[1]=.0507;
  foot.rot[0][1]=155;
}
for(const [key,d] of Object.entries(s.pose.deltas)){
  if(d.pelvis?.[1]===1 || Object.values(d.hands||{}).some(h=>h.wrist?.[1]===1||h.pole?.[1]===1)){
    for(const frame of s.timeline.tracks[key])frame[1]+=.004;
  }
}
s.pose.base.hands.left.elbowTwist=-23.9;
s.pose.base.hands.right.elbowTwist=23.9;
export default s;
