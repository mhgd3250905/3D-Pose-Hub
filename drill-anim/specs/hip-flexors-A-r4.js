import original from './hip-flexors-A-r2.js';
const s=structuredClone(original);
s.id='hip-flexors-A-r4';
s.revisionOf=original.id;
s.alignBendPlanes=true;

s.solveShoulders=true;
// Carry the solved shoulder translation through the V6 rig to the palms.
s.v5={...s.v5,scapulaShift:true};
const base=s.pose.base;
base.pelvis[1]=0.148;
base.chest.waist[0][1]=-21;
// The shoulder shift is included in the IK solve. Use fixed anchors instead
// of chasing unreachable endpoints with pelvis and waist corrections.
base.constraints=[];
base.solve={vars:[],reg:{}};
// At mid-lift the ankle travels 0.545 mm beyond the chord of its arc.
// Split the cosine ramp in half so both legs keep the same knee angle.
s.timeline.tracks.arc=[[0,0],[.4,0],[.8,1],[1.2,0],[2.6,0],[3,1],[3.4,0],
 [4.4,0],[4.8,1],[5.2,0],[6.6,0],[7,1],[7.4,0]];
s.pose.deltas.arc={feet:{}};
for(const side of ['left','right']){
 const g=side==='left'?1:-1;
 const hand=base.hands[side],foot=base.feet[side];
 hand.at[0]=0.4032;
 hand.elbowTwist=g*48.2;
 foot.at[0]=0.80688;
 foot.lift=.001;
 foot.pole=[.39,.7,-g*.08];
 s.pose.deltas.arc.feet[side]={at:[.807425,-g*.07]};
 Object.assign(s.pose.deltas.lift.feet[side],{lift:.061,at:[.80626,-g*.07]});
}
export default s;
