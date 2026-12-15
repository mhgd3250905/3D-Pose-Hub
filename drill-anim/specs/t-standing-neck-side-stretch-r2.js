import original from './t-standing-neck-side-stretch.js';
const s=structuredClone(original);
s.id='t-standing-neck-side-stretch-r2';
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
 [114,1727,-22,-.87,-.39,.12,.41,-.89,.21,555,1820,-105]
];
const press=[304,904,12,.24,-.97,.035,-1,0,0,400,1130,-165];
function pathAt(i,g){
 const k=i%240;
 const active=(i<240)===(g<0);
 const u=Math.min((k-4)/44,(236-k)/38);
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
const roll={"left":[[0,-41.2],[12,-42.1],[35,-48.9],[46,-50.7],[202,-50.5],[230,-41.9],[244,-41.2],[245,-40.4],[246,-37.8],[247,-33.7],[250,-16.5],[251,-12.1],[252,-9.5],[253,-9.1],[254,-10.4],[256,-15.9],[262,-35.1],[263,-40],[264,-46.8],[267,-74.3],[268,-82.3],[269,-88.6],[270,-92.8],[273,-98.2],[277,-101.5],[280,-101.1],[285,-90.8],[288,-88.2],[438,-88.2],[440,-89.8],[444,-99.5],[446,-101.8],[448,-101.2],[451,-98.2],[453,-94.5],[454,-90.8],[455,-84.5],[456,-75.7],[458,-53.9],[459,-44.5],[460,-37.5],[461,-32.9],[466,-14.6],[468,-9.3],[469,-9.3],[470,-12.3],[471,-17.7],[473,-31.2],[474,-36.7],[475,-40.1],[476,-41.2],[480,-41.2]],"right":[[0,41.2],[5,40.4],[6,37.8],[7,33.7],[10,16.5],[11,12.1],[12,9.5],[13,9.1],[14,10.4],[21,31.8],[22,35.1],[23,40],[24,46.8],[27,74.3],[28,82.3],[29,88.6],[30,92.8],[33,98.2],[38,101.8],[40,101.1],[45,90.8],[48,88.2],[198,88.2],[200,89.8],[204,99.5],[206,101.8],[208,101.2],[211,98.2],[213,94.5],[214,90.8],[215,84.5],[216,75.7],[218,53.9],[219,44.5],[220,37.5],[221,32.9],[226,14.6],[228,9.3],[229,9.3],[230,12.3],[234,36.7],[235,40.1],[236,41.2],[251,41.9],[283,50.4],[439,50.7],[449,49],[469,42.1],[480,41.2]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
