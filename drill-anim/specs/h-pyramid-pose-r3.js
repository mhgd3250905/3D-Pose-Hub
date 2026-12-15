import original from './h-pyramid-pose.js';
const s=structuredClone(original);
s.id='h-pyramid-pose-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {feet,hands}=s.pose.base;
feet.left.pole=[.09,.5,1];
feet.right.pole=[-.46,.5,.45];
for(const [name,g] of [['left',1],['right',-1]]){
 const h=hands[name];
 h.palmAt[0]=.182*g;
 h.finger=[-.72*g,-.46,.52];
 h.elbowTwist=-50.5*g;
}
// Translate the whole pose together to clear the shoe sole.
s.pose.base.pelvis[1]+=.0003;
for(const foot of Object.values(feet))foot.ankle[1]+=.0003;
export default s;
