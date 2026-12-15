import original from './t-standing-clasp-chest-opener-lfx4.js';
const s=structuredClone(original);
s.id='t-standing-clasp-chest-opener-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Lift the joined wrists together to stay just inside both reach limits.
const t=s.timeline.tracks;
for(let i=0;i<t.k0.length;i++){
 const amount=t.k0[i][1]/-5;
 t.k2[i][1]*=.06;
 t.k3[i][1]*=.06;
 for(const k of ['k5','k14'])t[k][i][1]+=.0075*amount;
 for(const k of ['k6','k15'])t[k][i][1]+=.01504*amount;
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-80.3],[31,-80.5],[69,-85],[190,-85],[221,-80.6],[240,-80.3]],"right":[[0,70.8],[31,71.2],[58,76.1],[69,76.9],[190,76.9],[200,75.8],[221,71.3],[240,70.8]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
