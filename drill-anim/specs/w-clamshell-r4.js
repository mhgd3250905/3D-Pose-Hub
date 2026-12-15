import original from './w-clamshell-r3.js';
const s=structuredClone(original);
s.id='w-clamshell-r4';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

const x=s.pose.base.pelvis[0];
hands.right={mode:'free',frame:'world',wrist:[x+.04,.333,-.012],finger:[0,-.15,.89],normal:[0,-1,0],pole:[x+.09,.55,-.24]};
delete s.qa.touch;
s.pose.base.pelvis[1]+=.002;
feet.left.ankle[0]+=.005;
hands.left.elbowTwist=19;
hands.right.elbowTwist=-19.4;
feet.right.ankle=[-.021,.3128,-.0345];
for(const [i,row] of s.timeline.tracks.qx.entries())row[1]+=.07*(1-s.timeline.tracks.open[i][1]);
export default s;
