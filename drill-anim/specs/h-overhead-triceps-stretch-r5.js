import original from './h-overhead-triceps-stretch-lfx1.js';
const s=structuredClone(original);
s.id='h-overhead-triceps-stretch-r5';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Keep the original hold and breathing rhythm. Bend the working elbow
// toward the back instead of lifting the wrist above the elbow.
const t=s.timeline.tracks;
for(const key of ['kn1h','lfxElbowLx','lfxElbowLy','lfxElbowLz']){
 delete s.pose.deltas[key];
 delete t[key];
}
s.pose.base.hands={
 right:{mode:'free',frame:'world',wrist:[0,0,0],finger:[.19,-.82,-.65],normal:[.12,-.15,1],pole:[-.177,1.66,.124],relax:.25},
 left:{mode:'free',frame:'world',palmAt:[0,0,0],finger:[-.69,.31,-.66],normal:[-.25,-.33,-.91],pole:[.15,1.55,.68],relax:.25},
};
for(const [i,[,u]] of t.stretch.entries()){
 const wrist=[-.141,1.487,-.078-.034*u];
 const palm=[-.132,1.585,.1552+.002*u-.014*u*u];
 for(let j=0;j<3;j++){
  t['k'+j][i][1]=wrist[j];
  t['k'+(j+3)][i][1]=palm[j];
 }
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-77.3],[240,-77.3]],"right":[[0,61.9],[21,62.1],[60,66.3],[125,66.3],[175,62],[240,61.9]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
