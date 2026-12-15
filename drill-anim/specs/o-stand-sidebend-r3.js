import original from './o-stand-sidebend-lfx1.js';
const s=structuredClone(original);
s.id='o-stand-sidebend-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {left,right}=s.pose.base.hands;
Object.assign(right,{wrist:[-.17,1.853,.027],finger:[.037,1,.065],normal:[1,0,0],poleUp:[-.18,1.62,.22],elbowTwist:9.8});
delete right.pole;
left.finger=[-.10,-.95,.31];
left.pole=[.32,1.1,-.4];
s.pose.deltas.open.hands.left.finger=[-.38,-.78,.52];
// Keep the resting fingers against the outer thigh as the shoulder descends.
left.wrist[0]=.2215;
s.pose.deltas.lfxOffLx.hands.left.wrist[0]=1.2215;
s.pose.deltas.open.hands.left.wrist[0]=.2475;
left.elbowTwist=-32.4;
s.pose.deltas.open.hands.left.elbowTwist=-16.3;
export default s;
