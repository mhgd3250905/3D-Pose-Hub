import source from './o-seated-twist-lfx1.js';
const s=structuredClone(source);
s.id='o-seated-twist-r2';
s.revisionOf=source.id;
const {base,deltas:{open,reachR,clearance}}=s.pose;
s.props[0].seatY=.4195;
s.pose.deltas={open,reachR,clearance};
s.timeline.tracks={open:s.timeline.tracks.reachR,reachR:s.timeline.tracks.reachR,clearance:s.timeline.tracks.clearance};
open.chest.waist[0][1]=-42;
for(const [k,d] of [['left',1],['right',-1]]) {
 Object.assign(base.feet[k],{thighTwist:3.45*d});
 base.hands[k]={mode:'free',frame:'world',wrist:[.16*d,d>0?.6265:.625,.29],
   finger:[-.48*d,-.29,.82],normal:[0,-1,0],pole:[.55*d,.8,-.2],elbowTwist:28*d};
}
open.hands.left={wrist:[-.073,.616,.341],finger:[-.85,-.56,.19],normal:[.55,-.85,0],pole:[.45,.74,.45],elbowTwist:60};
clearance.hands.left={wrist:[.16,.693,.29]};
clearance.hands.right={elbowTwist:20,wrist:[-.34,.72,.29],finger:[.13,-.21,1.32]};
Object.assign(reachR.hands.right,{elbowTwist:-60,pole:[-1,.55,-.32],finger:[.134,-.98,-.1]});
export default s;
