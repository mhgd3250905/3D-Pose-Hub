import original from './lats-A-r3.js';
const s=structuredClone(original);
s.id='lats-A-r4';
s.revisionOf=original.id;
s.alignBendPlanes=true;

s.solveShoulders=true;
s.v5={...s.v5,scapulaShift:true};
const base=s.pose.base;
base.pelvis[1]=0.1515;
base.hips.rot[0][1]=20;
// Offset the scapulae in chest space to keep the arms extended over the palms.
const a=20*Math.PI/180;
const shift=(x,y)=>[0,-.03+y*Math.cos(a)-x*Math.sin(a),x*Math.cos(a)+y*Math.sin(a)];
base.shoulders.shift=shift(0,.0106);
base.constraints=[];
base.solve={vars:[],reg:{}};
// The hip moves slightly forward to keep the heels anchored.
s.pose.deltas.lift={pelvis:[.00355,.2015,0],shoulders:{shift:shift(-.00355,-.0394)}};
s.timeline.tracks.lift=[[0,0],[.35,0],[1,1],[3,1],[3.65,0],[4.35,0],[5,1],[7,1],[7.65,0]];
for(const side of ['left','right']){
 const g=side==='left'?1:-1;
 const hand=base.hands[side],foot=base.feet[side];
 delete hand.upperArmTwist;
 hand.at[0]=-0.12;
 hand.elbowTwist=g*36.05;
 foot.at[0]=0.83732;
 foot.lift=.001;
 foot.pole=[.39,.7,-g*.095];
}
export default s;
