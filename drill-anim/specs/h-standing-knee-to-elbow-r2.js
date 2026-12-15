import original from './h-standing-knee-to-elbow.js';
const s=structuredClone(original);
s.id='h-standing-knee-to-elbow-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const t=i=>s.timeline.tracks['k'+i];
for(let j=0;j<t(0).length;j++){
 const u=s.timeline.tracks.effort[j][1];
 for(const [g,k,p] of [[1,6,18],[-1,12,26]]){
  // Aim at the temple; bring the opposite elbow across the raised knee.
  t(k)[j][1]-=g*.012;
  t(k+1)[j][1]+=.012;
  t(k+2)[j][1]-=.014;
  t(k+3)[j][1]-=g*.046*u;
  // Start the lifted foot at the planted shoe and ease out of the offset.
  if(g*t(4)[j][1]>0){
   const w=(1-u)**6;
   t(p)[j][1]+=g*.0135*w;
   t(p+2)[j][1]-=.0245*w;
   t(p+1)[j][1]+=.006*u*w;
  }
 }
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-81.4],[9,-81.2],[17,-79.8],[50,-64.8],[58,-62.6],[66,-61.8],[82,-61.8],[88,-63.2],[95,-67.1],[110,-78.3],[115,-80.6],[120,-81.4],[148,-80.7],[158,-77.7],[180,-66.8],[190,-63.2],[199,-61.9],[218,-61.9],[227,-65.1],[243,-77],[249,-80.2],[254,-81.3],[270,-81.4]],"right":[[0,81.4],[9,81.2],[17,79.8],[50,64.8],[58,62.6],[66,61.8],[82,61.8],[88,63.2],[95,67.1],[109,77.7],[116,80.9],[145,81.2],[158,77.7],[186,64.4],[201,61.8],[221,62.5],[228,65.7],[243,77],[249,80.2],[254,81.3],[270,81.4]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
