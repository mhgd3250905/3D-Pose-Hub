import original from './t-standing-scalene-stretch.js';
const s=structuredClone(original);
s.id='t-standing-scalene-stretch-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// The hand follows an outward arc before touching the opposite collarbone.
// Each waypoint specifies wrist in mm, finger, palm and elbow pole.
for(const [key,d] of Object.entries(s.pose.deltas))if(d.hands){
 delete s.timeline.tracks[key];
 delete s.pose.deltas[key];
}
const down=[238,892,12,.105,-.994,.035,-1,-.1,0,325,1130,-170];
const cross=[
 down,
 [270,1080,281,-.3,-.38,.9,-.72,.1,-.52,385,1040,15],
 [151,1240,336,-.8,.56,.27,-.25,-.13,-.94,365,1010,164],
 [5,1341,241,-.94,.31,-.10,.10,-.2,-.9,363,998,310],
 [-10,1383,148,-.982,.03,-.186,.142,-.533,-.834,438,1020,252]
];
function pathAt(i,g){
 const k=i%240;
 return (i<240)===(g>0)?along(cross,Math.min((k-5)/43,(238-k)/34)):down;
}
function along(path,u){
 const t=Math.min(1,Math.max(0,u))*(path.length-1);
 const k=Math.min(Math.floor(t),path.length-2),v=t-k;
 return path[k].map((a,j)=>{
  const b=path[k+1][j], m=k===0?0:(b-path[k-1][j])/2;
  const q=k+2===path.length?0:(path[k+2][j]-a)/2;
  return a+(b-a)*v*v*(3-2*v)+v*(1-v)*(m*(1-v)-q*v);
 });
}
for(const [side,g] of [['left',1],['right',-1]]){
 const h=s.pose.base.hands[side]={mode:'free',frame:'world',relax:0};
 const path=Array.from({length:30*s.timeline.duration+1},(_,i)=>pathAt(i,g));
 for(const [j,key] of ['wrist','finger','normal','pole'].entries()){
  h[key]=[0,0,0];
  for(let i=0;i<3;i++){
   const id=side+key+i,axis=[0,0,0];axis[i]=1;
   s.pose.deltas[id]={hands:{[side]:{[key]:axis}}};
   const scale=(i===0?g:1)*(j===0||j===3?.001:1);
   s.timeline.tracks[id]=path.map((r,k)=>[k/30,+((r[3*j+i])*scale).toFixed(6),'linear']);
  }
 }
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-41.2],[6,-40.9],[11,-34.1],[13,-34],[19,-40.2],[24,-50],[27,-54.5],[31,-57.8],[35,-59.1],[38,-58.4],[45,-47.5],[48,-45.5],[204,-45.5],[207,-48.5],[212,-58.5],[214,-59.1],[217,-58.1],[220,-55.4],[223,-49.9],[227,-40.1],[232,-33.8],[233,-33.9],[236,-39.4],[238,-41.2],[480,-41.2]],"right":[[0,41.2],[245,41.2],[247,40.1],[250,35.4],[252,33.7],[259,40.2],[264,50],[267,54.5],[271,57.8],[275,59.1],[278,58.4],[285,47.5],[288,45.5],[444,45.5],[447,48.5],[452,58.5],[454,59.1],[457,58.1],[460,55.4],[463,49.9],[467,40.1],[472,33.8],[474,35.3],[477,40.8],[480,41.2]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
