import original from './h-sit-up.js';
const s=structuredClone(original);
s.id='h-sit-up-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

for(const [side,g] of [['left',1],['right',-1]]){
 const h=hands[side];
 h.palmAt=g>0?[-.062,1.31,.129]:[.095,1.39,.085];
 h.finger=[-.8*g,g>0?.32:.39,g>0?-.35:-.41];
 h.normal=[0,-.15,-1];
 h.poleUp=[.25*g,g>0?.95:1.4,.4];
}
hands.left.elbowTwist=-49.9;
hands.right.elbowTwist=80.4;
// V6 gluteal contact height in millimetres against the original sit-up phase.
const envelope=[[0,118.65],[.117,118.56],[.165,118.82],[.2204,119.95],[.281,122.15],[.345,125.09],[.413,128.69],[.4826,133.17],[.587,140.27],[.621,142.41],[.655,144.22],[.687,145.69],[.719,146.84],[.75,147.75],[.86,147.42],[.97,146.98],[1,147]];
for(const [i,[,u]] of s.timeline.tracks.up.entries()){
 const j=Math.max(1,envelope.findIndex(([p])=>p>=u));
 const [a,l]=envelope[j-1],[b,h]=envelope[j];
 s.timeline.tracks.k1[i][1]=(l+(u-a)*(h-l)/(b-a))/1000;
}
export default s;



