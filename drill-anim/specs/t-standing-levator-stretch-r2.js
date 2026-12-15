import original from './t-standing-levator-stretch.js';
const s=structuredClone(original);
s.id='t-standing-levator-stretch-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// The hand follows an outward arc before approaching the head.
// Each waypoint specifies wrist in mm, finger, palm and elbow pole.
for(const [key,d] of Object.entries(s.pose.deltas))if(d.hands){
 delete s.timeline.tracks[key];
 delete s.pose.deltas[key];
}
const down=[238,892,12,.105,-.994,.035,-1,-.1,0,325,1130,-170];
const reach=[
 down,
 [406,1075,141,.49,-.54,.61,-.8,-.59,.09,360,1090,-165],
 [561,1362,119,.84,.48,.24,-.43,-.62,.86,475,1220,-130],
 [453,1622,49,.1,.97,.21,-.86,-.18,.45,575,1420,-142],
 [247,1755,10,-.81,.58,.15,-.43,-.9,.08,565,1740,-95],
 [34,1725.5,22,-.681,-.287,.674,.577,-.776,.254,540,1790,-190]
];
const press=[304,904,12,.24,-.97,.035,-1,0,0,400,1130,-165];
function pathAt(i,g){
 const k=i%240;
 const active=(i<240)===(g>0);
 const u=Math.min((k-4)/56,(236-k)/41);
 return along(active?reach:[down,press],u);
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
const roll={"left":[[0,-41.2],[4,-41.2],[6,-39.1],[8,-33],[11,-19.3],[13,-11.8],[14,-9.7],[16,-9.5],[19,-15.2],[26,-32.7],[28,-39.2],[30,-50.3],[34,-79.1],[36,-89.3],[37,-92.6],[40,-97.4],[46,-101.8],[49,-101.6],[51,-98.1],[53,-90.3],[56,-75],[57,-70.9],[59,-66],[60,-65.4],[195,-65.4],[196,-66.6],[197,-70],[198,-75.4],[201,-95.4],[202,-99.5],[203,-101.5],[204,-102],[206,-101.3],[209,-98.2],[211,-94.9],[212,-92],[213,-86.8],[214,-79.4],[217,-50],[218,-42],[219,-36.1],[226,-12.1],[228,-9],[229,-10.5],[230,-14.4],[233,-32.6],[234,-37.3],[235,-40.2],[236,-41.2],[254,-42.1],[290,-50.1],[437,-50.7],[447,-49],[469,-42],[480,-41.2]],"right":[[0,41.2],[14,42.1],[44,49.1],[57,50.7],[200,50.4],[229,42],[245,40.7],[246,39.1],[248,33],[251,19.3],[253,11.8],[255,9],[256,9.5],[258,12.9],[266,32.7],[268,39.2],[270,50.3],[274,79.1],[276,89.3],[277,92.6],[280,97.4],[285,101.3],[289,101.6],[291,98.1],[293,90.3],[296,75],[297,70.9],[299,66],[300,65.4],[435,65.4],[436,66.6],[437,70],[438,75.4],[441,95.4],[442,99.5],[443,101.5],[444,102],[446,101.3],[449,98.2],[451,94.9],[452,92],[453,86.8],[454,79.4],[457,50],[458,42],[459,36.1],[465,15.3],[467,9.8],[468,9],[469,10.5],[470,14.4],[473,32.6],[474,37.3],[475,40.2],[476,41.2],[480,41.2]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
