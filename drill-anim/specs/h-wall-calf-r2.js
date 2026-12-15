import original from './h-wall-calf-kn1.js';
const s=structuredClone(original);
s.id='h-wall-calf-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Leave the original rear-leg height correction intact, but plant both hands.
delete s.pose.deltas.kn1h;
delete s.timeline.tracks.kn1h;
for(const side of ['left','right']){
  const g=side==='left'?1:-1;
  const hand=s.pose.base.hands[side];
  delete hand.poleUp;
  Object.assign(hand,{wrist:[g*.22,1.2875,.449],elbowTwist:0,pole:[g*.38,1.1,.23]});
}
s.props[0].at[2]=.4787;
// Follow the changing elbow bend while keeping the palms upright.
s.timeline.tracks.roll=s.timeline.tracks.lean.map(([t,u])=>[t,41.3+10*u+6*u*(1-u),'linear']);
s.pose.deltas.roll={hands:{left:{elbowTwist:1},right:{elbowTwist:-1}}};
export default s;
