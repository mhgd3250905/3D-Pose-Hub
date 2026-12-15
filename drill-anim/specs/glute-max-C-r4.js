// Relax the feet without pointing them hard at either end of the
// reverse hyper. Match the lower-leg sweep and keep the cuff path.
import source from './glute-max-C-lfx4.js';
const s=structuredClone(source);
s.id='glute-max-C-r4';
s.revisionOf=source.id;
for(const [name,delta] of Object.entries(s.pose.deltas)){
  const foot=delta.feet.left??delta.feet.right;
  if(!foot.rot)continue;
  // The original foot track goes from 50 to 145 degrees over a 90 degree leg arc.
  for(const key of s.timeline.tracks[name])key[1]=16+(key[1]-50)*90/95;
}
export default s;
