import original from './n-prone-ir-fa1.js';
const s=structuredClone(original);
s.id='n-prone-ir-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
const {hands,feet}=s.pose.base;
const t=s.timeline.tracks;

hands.left.elbowTwist=54.8;
hands.right.elbowTwist=-54.8;
s.pose.base.pelvis[1]=.1364;
for(const [k,g] of [[0,1],[7,-1]]){
 t.turn.forEach(([,u],i)=>{
  const a=35*u*Math.PI/180;
  const v=[.089*g+.4165*g*Math.sin(a),.515-.082*Math.cos(a),.084+.005*u-.4083*Math.cos(a),0,.089*g,.515,.084+.005*u];
  for(const j of [0,1,2,4,5,6])t['k'+(k+j)][i][1]=v[j];
 });
}
export default s;
