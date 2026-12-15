import original from './t-standing-neck-extensor-stretch.js';
const s=structuredClone(original);
s.id='t-standing-neck-extensor-stretch-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// The hand follows an outward arc before approaching the head.
// Each waypoint specifies wrist in mm, finger, palm and elbow pole.
for(const [key,d] of Object.entries(s.pose.deltas))if(d.hands){
 delete s.timeline.tracks[key];
 delete s.pose.deltas[key];
}
const down=[238,892,12,.105,-.994,.035,-1,-.1,0,325,1130,-170];
import {headXf} from '../lib/neck-relief-r1.mjs';
const back=[
 down,
 [375,1090,164,.16,-.45,.8,-.93,0,.25,455,1090,-100],
 [431,1380,67,-.28,.78,.32,-.96,0,.4,540,1140,20],
 [270,1545,-82,-.52,.82,-.1,-.76,-.17,.72,590,1290,45],
 [95,1596,-43,-.446,.877,-.180,-.637,-.169,.752,525,1260,40]
];

function pathAt(i){
 const row=along(back,Math.min((i-7)/41,(344-i)/44));
 const h=headXf(s.v5r2.head[i%360]);
 return [...h.pt(row.slice(0,3).map(v=>v*.001)).map(v=>v*1000),
  ...h.dir(row.slice(3,6)),...h.dir(row.slice(6,9)),...row.slice(9)];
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
const roll={"left":[[0,-41.2],[8,-41.6],[11,-46],[16,-56.5],[18,-59],[20,-59.4],[24,-55.6],[33,-70.9],[36,-73.4],[40,-71.1],[46,-62.6],[48,-61.3],[60,-61.8],[81,-67.4],[90,-68.6],[265,-68.5],[289,-61.8],[300,-61.3],[302,-62.5],[309,-71.5],[313,-73.4],[317,-69.6],[325,-56.2],[327,-56.1],[330,-59.4],[333,-58.3],[335,-55.4],[340,-45.5],[343,-41.6],[360,-41.2]],"right":[[0,41.2],[8,41.6],[11,46],[16,56.5],[18,59],[20,59.4],[24,55.6],[33,70.9],[36,73.4],[40,71.1],[46,62.6],[48,61.3],[60,61.8],[81,67.4],[90,68.6],[265,68.5],[289,61.8],[300,61.3],[302,62.5],[309,71.5],[313,73.4],[317,69.6],[325,56.2],[327,56.1],[330,59.4],[333,58.3],[335,55.4],[340,45.5],[343,41.6],[360,41.2]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
