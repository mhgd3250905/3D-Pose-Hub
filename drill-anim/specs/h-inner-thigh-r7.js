import original from './h-inner-thigh-r6.js';
const s=structuredClone(original);
s.id='h-inner-thigh-r7';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

const x=s.pose.base.pelvis[0];
hands.right={mode:'free',frame:'world',wrist:[x+.086,.348,-.012],finger:[.06,-.45,.89],normal:[0,-1,0],pole:[x+.09,.55,-.24],relax:1};
delete s.qa.touch;
hands.left.pole[1]+=.004;

hands.left.elbowTwist=21.9;
hands.right.elbowTwist=-26.6;
feet.right.heading=-46;
const T=s.timeline.tracks;
for(let i=0;i<T.lift.length;i++){
 const a=(1-T.lift[i][1])*2.68*Math.PI/180;
 const x=T.k0[i][1]-.081543,y=T.k1[i][1]-.915935;
 T.k0[i][1]=.081543+x*Math.cos(a)-y*Math.sin(a);
 T.k1[i][1]=.915935+x*Math.sin(a)+y*Math.cos(a);
 T.k3[i][1]+=a*180/Math.PI;
}

s.pose.base.pelvis[1]+=.003;
export default s;

