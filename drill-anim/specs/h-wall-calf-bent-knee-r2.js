import original from './h-wall-calf-bent-knee.js';
const s=structuredClone(original);
s.id='h-wall-calf-bent-knee-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Start taller and further back. Sink forward without lifting either heel.
const tracks=s.timeline.tracks;
tracks.k1=tracks.stretch.map(([t,u])=>[t,.885-.055*u,'linear']);
tracks.k2=tracks.stretch.map(([t,u])=>[t,-.070+.045*u,'linear']);
for(const side of ['left','right']){
  const g=side==='left'?1:-1;
  const hand=s.pose.base.hands[side];
  delete hand.poleUp;
  Object.assign(hand,{wrist:[g*.22,1.29,.421],elbowTwist:42.7*g,pole:[g*.38,1.1,.23]});
}
s.props[0].at[2]=.4507;
export default s;
