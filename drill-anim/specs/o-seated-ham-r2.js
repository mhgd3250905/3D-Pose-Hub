import source from './o-seated-ham-lfx1.js';
const s=structuredClone(source);
s.id='o-seated-ham-r2';
s.revisionOf=source.id;
const {base,deltas:{open}}=s.pose;
s.timeline.tracks={open:s.timeline.tracks.open};
s.pose.deltas={open};
s.props[0].at[2]=-.15;
s.props[0].seatY=.4194;
open.pelvis=[0,.569,.116];
open.hips.rot[0][1]=20;
open.chest.waist[0][1]=2;
base.feet.left.pole=[.14,.7,1];
base.feet.right.ankle=[-.10,.0886,.796];
base.feet.right.rot[0][1]=-50;
for(const [k,d] of [['left',1],['right',-1]]) {
 base.hands[k]={mode:'free',frame:'world',wrist:[.16*d,d>0?.644:.609,d>0?.32:.238],
   finger:[-.48*d,d>0?-.35:-.67,.82],normal:[0,-1,0],pole:[.55*d,.8,-.2],elbowTwist:28*d};
}
open.hands={right:{wrist:[-.16,.599,.238]}};
Object.assign(base.feet.left,{thighTwist:-1.1,kneeTwist:-4.5});
Object.assign(base.feet.right,{thighTwist:2.1,kneeTwist:2.16});
open.feet={left:{thighTwist:-3,kneeTwist:-5.15},right:{thighTwist:2.45,kneeTwist:2.53}};
export default s;
