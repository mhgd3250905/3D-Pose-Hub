import original from './s-butterfly-lfx2.js';
const s=structuredClone(original);
s.id='s-butterfly-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;

const {base:b,deltas:d}=s.pose;
b.pelvis=[0,0.137,0];
d.open.pelvis=[0,0.132,.018];
b.hips.rot[1][1]=d.open.hips.rot[1][1]=0;
// Keep the soles together and the palms anchored to the shoes throughout the hinge.
delete d.lift;
delete d.tuck;
delete s.timeline.tracks.lift;
delete s.timeline.tracks.tuck;
for(const side of ['left','right']){
 const g=side==='left'?1:-1;
 delete b.feet[side].thighTwist;
 b.feet[side].ankle=[g*.085,.060,.36];
 b.feet[side].rot=[[[0,0,1],-g*89],[[1,0,0],-5]];
 const hand=b.hands[side];
 Object.assign(hand,{palmAt:[g*0.085,0.128,0.399],finger:[-g*.22,-.29,.93],normal:[0,-1,-.31],pole:[g*.33,.48,-.12]});
 d.open.hands[side]={pole:[g*.26,.39,-.12]};
}
// Distribute palm rotation over the forearm while preserving the elbow hinge.
const roll={"left":[[0,50.6],[22,51.8],[27,56.1],[43,74.2],[54,80.9],[114,85],[173,81.2],[185,74.2],[201,56.1],[207,51.3],[240,50.6]],"right":[[0,-50.6],[22,-51.8],[27,-56.1],[43,-74.2],[54,-80.9],[114,-85],[173,-81.2],[185,-74.2],[201,-56.1],[207,-51.3],[240,-50.6]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
