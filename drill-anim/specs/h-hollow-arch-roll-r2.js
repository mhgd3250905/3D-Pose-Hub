import original from './h-hollow-arch-roll.js';
const s=structuredClone(original);
s.id='h-hollow-arch-roll-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

hands.left.upperArmTwist=hands.right.upperArmTwist=0;
// Sampled V6 support envelope in mm, from hollow through shoulder contact to arch.
const height=[129.1,129.2,129.6,130.3,131.1,132.2,133.8,136,138.3,140.3,142.5,148,158,168.6,181,193.4,205.2,216.5,226.7,234.9,241.9,249.5,256.6,261.6,262.7,258.3,249.2,235.6,218.2,198.4,176.8,155.7,155.8,157.6,158.4,158.5,158.3,157.9,157.5,157,156.7,156.6,156.3,156,155.9,155.8];
for(const [i,row] of s.timeline.tracks.k1.entries()){
 const f=i%180;
 row[1]=height[Math.max(0,Math.min(45,f-45,180-f))]/1000;
}
const roll={"left":[[0,-4.6],[50,-4.7],[64,-9.4],[70,-5.2],[77,5],[80,8.2],[84,10.1],[90,10.4],[142,9.8],[147,6.3],[156,-6.2],[162,-9.6],[172,-5.2],[178,-4.6],[230,-4.7],[244,-9.4],[250,-5.2],[259,7.4],[263,9.8],[267,10.4],[320,10.2],[326,7.4],[335,-5.2],[340,-9.1],[343,-9.5],[353,-5],[360,-4.6]],"right":[[0,4.6],[50,4.7],[63,9.6],[69,6.2],[78,-6.3],[83,-9.8],[137,-10.4],[142,-9.8],[145,-8.2],[148,-5],[155,5.2],[161,9.4],[175,4.7],[227,4.6],[233,5.2],[243,9.6],[246,8.5],[250,5.2],[257,-5],[260,-8.2],[264,-10.1],[270,-10.4],[321,-10.1],[326,-7.4],[335,5.2],[340,9.1],[343,9.5],[353,5],[360,4.6]]};
for(const side of ['left','right']){
 const key=side+'Roll';
 hands[side].elbowTwist=0;
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([i,v])=>[i/30,v,'linear']);
}
export default s;
