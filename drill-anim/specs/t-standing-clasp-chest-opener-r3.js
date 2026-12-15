import original from './t-standing-clasp-chest-opener-lfx4.js';
const s=structuredClone(original);
s.id='t-standing-clasp-chest-opener-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Lift the joined wrists together to stay just inside both reach limits.
const t=s.timeline.tracks;
for(let i=0;i<t.k0.length;i++){
 const amount=t.k0[i][1]/-5;
 // Give the curled fingers room and preserve extension at the new hand spacing.
 t.k4[i][1]=.05255;
 t.k13[i][1]=-.05255;
 for(const k of ['k5','k14'])t[k][i][1]-=.0093+.0031*amount;
 t.k2[i][1]*=.06;
 t.k3[i][1]*=.06;
 for(const k of ['k5','k14'])t[k][i][1]+=.0075*amount;
 for(const k of ['k6','k15'])t[k][i][1]+=.01504*amount;
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-79.4],[31,-79.6],[69,-83.5],[190,-83.5],[221,-79.7],[240,-79.4]],"right":[[0,70.5],[31,70.8],[58,75.3],[69,76.1],[190,76],[221,70.9],[240,70.5]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
