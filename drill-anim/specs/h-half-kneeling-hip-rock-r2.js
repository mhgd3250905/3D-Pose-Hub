import original from './h-half-kneeling-hip-rock.js';
const s=structuredClone(original);
s.id='h-half-kneeling-hip-rock-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

s.pose.base.hands.left.elbowTwist=-53.3;
s.pose.base.hands.right.elbowTwist=53.3;
export default s;
