import original from './o-stand-crossreach-r2-sc1-et1-kn1.js';
const s=structuredClone(original);
s.id='o-stand-crossreach-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const b=s.pose.base;
const t=s.timeline.tracks;
b.hands.right={mode:'free',frame:'chest',elbowTwist:89.1,wrist:[-.066,1.824,.04],
  finger:[.35,1,.04],normal:[1,-.35,0],poleUp:[-.36,1.66,.06]};
b.hands.left={mode:'free',frame:'world',elbowTwist:11,wrist:[.541,1.0825,-.014],
  finger:[.18,0,1],normal:[0,-1,0],pole:[.56,1.12,-.25]};
s.props[0].at[0]=.865;
b.feet.right.at=[.15,-.205];
t.kn1y=t.open.map(([time,u])=>[time,.054+.004*u,'linear']);
export default s;
