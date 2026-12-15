import original from './h-side-er-sc1.js';
const s=structuredClone(original);
s.id='h-side-er-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;
const t=s.timeline.tracks;

s.pose.base.pelvis[1]=.168;
for(const k of Object.keys(s.pose.deltas))if(k.startsWith('scR'))delete s.pose.deltas[k];
const h=hands.right;
delete h.poleUp;
h.frame='world';
h.pole=[-.424,.361,.056];
t.rot.forEach(([,u],i)=>{
 const a=(-5+76*u)*Math.PI/180;
 const d=[-.51*Math.sin(a),.86*Math.sin(a),Math.cos(a)];
 const E=h.pole;
 const n=[.86+.51*Math.cos(a),.51-.86*Math.cos(a),Math.sin(a)];
 [...d.map((v,j)=>E[j]+.228*v),...d,...n].forEach((v,j)=>t['k'+j][i][1]=v);
});

feet.right.ankle[0]-=.025;
const roll={"left":[[0,19.2],[240,19.2]],"right":[[0,55.7],[10,55.7],[14,54.8],[19,52],[28,45.1],[33,42.1],[39,40.2],[45,39.7],[66,39.7],[75,40.9],[83,43.8],[101,53.6],[106,55.2],[111,55.7],[129,55.7],[133,55.1],[139,52],[151,43.1],[158,40.4],[164,39.7],[188,39.8],[195,40.9],[201,42.9],[218,52.2],[224,54.7],[229,55.7],[240,55.7]]};
for(const side of ['left','right']){
 const key=side+'ForearmRoll';
 hands[side].elbowTwist=0;
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 t[key]=roll[side].map(([i,v])=>[i/30,v,'linear']);
}
export default s;
