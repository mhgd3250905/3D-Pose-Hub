import source,{cOf,pOf} from './h-db-curl-to-press.js';

// Align the upper arms with the elbow hinges before adding forearm roll.
const s=structuredClone(source);
s.id='h-db-curl-to-press-r2';
s.revisionOf=source.id;
s.alignBendPlanes=true;
// Follow the neutral curl with a smooth outward turn on the way up.
function rotation(t){
  const c=cOf(t),p=pOf(t);
  return 42-88*c+21*c*c+7*p-19*Math.sin(Math.PI*Math.min(1,p/.52));
}
for(const [key,delta] of Object.entries(s.pose.deltas)){
  for(const [side,hand] of Object.entries(delta.hands??{})){
    if(hand.elbowTwist!==1)continue;
    const g=side==='left'?1:-1;
    s.timeline.tracks[key]=s.timeline.tracks[key].map(([t,,ease])=>[t,g*rotation(t),ease]);
  }
}
export default s;
