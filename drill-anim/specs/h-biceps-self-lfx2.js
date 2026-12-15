import original from './h-biceps-self-lfx1.js';
const s=structuredClone(original);
// The action-owned finger profile checks the r8 runtime identity.
s.id='h-biceps-self-r8';
s.lfxId='h-biceps-self-lfx2';
s.revisionOf=original.lfxId;
s.alignBendPlanes=true;
// Point the elbow pole at the fixed elbow used by the r8 wrist trajectory.
s.pose.base.hands.right.poleUp=[-.17247,1.12848,.08068];
// Distribute palm rotation over the forearm while preserving the elbow hinge.
const roll={"left":[[0,45.7],[19,46.2],[37,49.2],[99,71.7],[122,75.8],[140,75.4],[152,72.8],[195,53.5],[210,48.4],[223,46.1],[240,45.7]],"right":[[0,94.6],[240,94.6]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value+(side==='left'?-1.35:.55),'linear']);
}
// Keep the resisting palm tangent to the rotating forearm in chest coordinates.
// offsets are [frame, vertical, forward] in metres.
const contact=[[0,0.0068,0.00246],[6,0.00734,0.00266],[12,0.00795,0.00287],[18,0.00842,0.00292],[24,0.00886,0.00283],[30,0.00926,0.0026],[36,0.00967,0.00224],[42,0.01027,0.00179],[48,0.01149,0.00127],[54,0.0125,0.00052],[60,0.01318,-0.00041],[66,0.01378,-0.00146],[72,0.01429,-0.00261],[78,0.01454,-0.00376],[84,0.01455,-0.00485],[90,0.01453,-0.00588],[96,0.01445,-0.00679],[102,0.0144,-0.0076],[108,0.01436,-0.00825],[114,0.01429,-0.00868],[120,0.0145,-0.00906],[126,0.01421,-0.00891],[132,0.01402,-0.00879],[138,0.01379,-0.0086],[144,0.01389,-0.00832],[150,0.0141,-0.00782],[156,0.01448,-0.00711],[162,0.01463,-0.00608],[168,0.01445,-0.00478],[174,0.01388,-0.00336],[180,0.01318,-0.002],[186,0.01226,-0.00075],[192,0.0111,0.00029],[198,0.00985,0.00107],[204,0.00926,0.00171],[210,0.00901,0.00225],[216,0.00873,0.00264],[222,0.00836,0.00285],[228,0.00791,0.00285],[234,0.00733,0.00266],[240,0.0068,0.00246]];
for(const [name,axis] of [['k10',1],['k11',2]]){
 for(const key of s.timeline.tracks[name]){
  const f=Math.round(30*key[0]),i=Math.min(contact.length-2,Math.floor(f/6));
  const a=contact[i],b=contact[i+1];
  key[1]+=a[axis]+(b[axis]-a[axis])*(f-a[0])/(b[0]-a[0]);
 }
}
export default s;
