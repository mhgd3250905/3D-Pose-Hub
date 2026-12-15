import original from './h-extended-side-angle.js';
const s=structuredClone(original);
s.id='h-extended-side-angle-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Track the raised hand's thumb edge as the palm rotates through the arc.
// Keep the lower forearm's original rest on the forward thigh.
const t=s.timeline.tracks;
for(let i=0;i<t.k17.length;i++){
 const value=k=>t['k'+k][i][1];
 const [x,y,z]=[20,21,22].map(value),[a,b,c]=[23,24,25].map(value);
 const thumb=[b*z-c*y,c*x-a*z,a*y-b*x];
 for(let j=0;j<3;j++)t['k'+(26+j)][i][1]=value(17+j)-.23*value(20+j)+.20*thumb[j];
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-9.3],[12,-9.2],[15,-7.8],[22,-1.6],[25,-2.6],[27,-8],[28,-13.2],[29,-20.6],[30,-30.1],[32,-51.4],[33,-60.6],[34,-67.7],[35,-73],[37,-79.7],[40,-84.5],[41,-74],[42,-68.9],[43,-65.3],[46,-58.3],[50,-54.3],[123,-54.1],[130,-54.3],[134,-58.3],[136,-62.5],[138,-68.9],[139,-74],[140,-84.5],[143,-79.7],[145,-73],[146,-67.7],[147,-60.6],[148,-51.4],[150,-30.1],[151,-20.6],[152,-13.2],[153,-8],[155,-2.6],[158,-1.6],[165,-7.8],[168,-9.2],[180,-9.3]],"right":[[0,9.3],[19,9.2],[35,7.7],[50,9.1],[129,9.1],[145,7.7],[161,9.2],[180,9.3]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
