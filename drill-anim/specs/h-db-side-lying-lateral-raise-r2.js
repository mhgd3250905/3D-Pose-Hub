import source from './h-db-side-lying-lateral-raise.js';
const s=structuredClone(source), {pelvis,feet,hands}=s.pose.base;
s.id='h-db-side-lying-lateral-raise-r2';
s.revisionOf=source.id;
pelvis[1]=.172;
feet.left.ankle[1]=.082;
feet.right.ankle[1]=.2015;
// Rest the lower arm under the head, elbow pointing forward on flexion.
Object.assign(hands.left,{wrist:[.905,.032,.069],pole:[.67,.078,-.05],
  finger:[.955,0,.30],upperArmTwist:12,elbowTwist:9});

// Seat the side of the head on the upper arm after lowering the hip.
s.v5r2.head=s.v5r2.head.map(([flex,lat,rot])=>[flex,lat-1,rot]);
s.props[0]={...s.props[0],size:[2.16,.76,.006],at:[.035,0,.14]};
export default s;
