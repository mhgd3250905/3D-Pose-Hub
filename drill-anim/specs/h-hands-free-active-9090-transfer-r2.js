import original from './h-hands-free-active-9090-transfer.js';
const s=structuredClone(original);
s.id='h-hands-free-active-9090-transfer-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import planted from './t-9090-hip-switch-planted-r2.js';
const {hands}=s.pose.base;
s.pose=structuredClone(planted.pose);
s.pose.base.hands=hands;
const tracks=structuredClone(planted.timeline.tracks);
for(const track of Object.values(tracks))for(const key of track)key[0]*=s.timeline.duration/planted.timeline.duration;
s.timeline.tracks=tracks;
// The contact patch migrates across the rounded R3 heel as it rolls.
// Measured offsets in mm from the authored heel pivot, sampled every 100 ms.
const heelOffsets=[
 [0,17.8,-5.7,9.8,10.6],
 [45,17.8,-5.7,9.8,10.6],
 [48,17.8,-5.4,9.4,10.5],
 [51,17.6,-3.6,6.6,9.9],
 [54,17.4,0.3,1.6,8.2],
 [57,16.9,3.2,0,5.2],
 [60,13.6,2,1.3,2.2],
 [63,6.3,-0.3,3.6,0.5],
 [66,0.4,-1.6,5.4,0.3],
 [69,-3.7,-2.7,6.4,-1.3],
 [72,-4.5,-3.5,6.8,-1.9],
 [75,-4.5,-3.8,6.7,-2.1],
 [78,-4.4,-4,7.2,-2],
 [81,-4.8,-4.1,6.8,-2.7],
 [84,-5.3,-3.9,6.1,-3.4],
 [87,-5.6,-3.7,5.8,-3.6],
 [90,-5.7,-3.7,5.7,-3.7],
 [93,-5.7,-3.7,5.7,-3.7],
 [96,-5.7,-3.7,5.7,-3.7],
 [99,-5.7,-3.7,5.7,-3.7],
 [102,-5.7,-3.7,5.7,-3.7],
 [105,-5.8,-3.6,5.6,-3.7],
 [108,-6.1,-3.3,5.3,-3.9],
 [111,-6.9,-2.7,4.8,-4.1],
 [114,-7.2,-2,4.4,-4],
 [117,-6.6,-2.2,4.5,-3.8],
 [120,-6.7,-2,4.4,-3.5],
 [123,-6.4,-1.2,3.7,-2.7],
 [126,-5.4,0.3,-0.4,-1.5],
 [129,-3.6,0.4,-6.3,-0.2],
 [132,-1.3,2.1,-13.5,2.1],
 [135,0.1,5.1,-16.8,3.2],
 [138,-1.5,8.1,-17.4,0.1],
 [141,-6.6,9.8,-17.6,-3.8],
 [144,-9.5,10.4,-17.8,-5.5],
 [147,-9.9,10.5,-17.8,-5.8],
 [210,-9.5,10.4,-17.8,-5.5],
 [213,-6.6,9.8,-17.6,-3.8],
 [216,-1.5,8.1,-17.4,0.1],
 [219,0.1,5.1,-16.8,3.2],
 [222,-1.3,2.1,-13.5,2.1],
 [225,-3.6,0.4,-6.3,-0.2],
 [228,-5.4,0.3,-0.4,-1.5],
 [231,-6.4,-1.2,3.7,-2.7],
 [234,-6.7,-2,4.4,-3.5],
 [237,-6.7,-2.2,4.5,-3.8],
 [240,-7.2,-2,4.4,-4],
 [243,-6.9,-2.7,4.8,-4.1],
 [246,-6.1,-3.3,5.3,-3.9],
 [249,-5.8,-3.6,5.6,-3.7],
 [252,-5.7,-3.7,5.7,-3.7],
 [255,-5.7,-3.7,5.7,-3.7],
 [258,-5.7,-3.7,5.7,-3.7],
 [261,-5.7,-3.7,5.7,-3.7],
 [264,-5.7,-3.7,5.7,-3.7],
 [267,-5.6,-3.7,5.8,-3.6],
 [270,-5.3,-3.9,6.1,-3.4],
 [273,-4.8,-4.1,6.8,-2.7],
 [276,-4.4,-4,7.2,-2],
 [279,-4.5,-3.8,6.7,-2.1],
 [282,-4.5,-3.5,6.8,-1.9],
 [285,-3.7,-2.7,6.4,-1.3],
 [288,0.4,-1.6,5.4,0.3],
 [291,6.3,-0.3,3.6,0.5],
 [294,13.6,2,1.3,2.2],
 [297,16.9,3.2,0,5.2],
 [300,17.4,0.3,1.6,8.2],
 [303,17.6,-3.6,6.6,9.9],
 [306,17.8,-5.4,9.4,10.5],
 [309,17.8,-5.7,9.8,10.6],
 [360,17.8,-5.7,9.8,10.6]
];
function correction(frame,column){
 const i=heelOffsets.findIndex(r=>r[0]>=frame);
 if(i<1)return heelOffsets[0][column]/1000;
 const a=heelOffsets[i-1],b=heelOffsets[i];
 return (a[column]+(frame-a[0])/(b[0]-a[0])*(b[column]-a[column]))/1000;
}
for(const side of ['left','right']){
 const sign=side==='left'?1:-1;
 const foot=s.pose.base.feet[side];
 foot.at=[0,0];
 for(const dim of [0,1]){
  const name='feet_'+side+'_at_'+dim;
  s.pose.deltas[name]=structuredClone(original.pose.deltas[name]);
  tracks[name]=original.timeline.tracks[name].map(([t,a,e])=>[t,a+(dim ? .005 : sign*.22)+correction(t*30,(sign===1?1:3)+dim),e]);
 }
 const pitch='feet_'+side+'_pitch';
 tracks[pitch]=original.timeline.tracks[pitch].map(([t,a,e])=>[t,a-10*Math.max(0,(a+30)/20),e]);
 // Keep the rear kneecap resting on the floor as the heel rolls in.
 for(const [i,key] of tracks['feet_'+side+'_pole_1'].entries()){
  const roll=tracks['feet_'+side+'_roll'][i][1];
  key[1]+=.0116*Math.max(0,-sign*roll/85)**2-.002;
 }
 hands[side].elbowTwist=side==='left'?-25:25;
 hands[side].relax=0;
 for(const twist of ['thighTwist','kneeTwist']){
  delete s.pose.base.feet[side][twist];
  const key='feet_'+side+'_'+twist;
  delete s.pose.deltas[key];
  delete tracks[key];
 }
}
// Match the centre of the two planted heels during rotation.
for (const row of tracks.pelvis_0) row[1]*=1.03;
// Keep the seat grounded as the contact moves from outer thigh to hip.
for(const row of tracks.pelvis_1){
 const f=Math.min(row[0],11.8-row[0])*30;
 const settle=(center,width)=>Math.exp(-(((f-center)/width)**2));
 row[1]+=.0006-.0044*settle(70,3.4)-.0035*settle(122,3.4)-.0017*(settle(54,5)+settle(138,5));
}
export default s;
