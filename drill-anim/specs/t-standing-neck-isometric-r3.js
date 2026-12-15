import original from './t-standing-neck-isometric-r2.js';
const s=structuredClone(original);
s.id='t-standing-neck-isometric-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// The hand follows an outward arc before approaching the head.
// Each waypoint specifies wrist in mm, finger, palm and elbow pole.
for(const [key,d] of Object.entries(s.pose.deltas))if(d.hands){
 delete s.timeline.tracks[key];
 delete s.pose.deltas[key];
}
const down=[238,892,12,.105,-.994,.035,-1,-.1,0,325,1130,-170];
const front=[
 down,
 [310,1130,245,-.2,-.36,.92,-.98,.10,-.15,370,1050,45],
 [235,1410,336,-.38,.76,.45,-.75,-.14,-.62,380,1170,180],
 [86,1570,247,-.25,.92,.05,-.22,-.36,-.94,305,1220,380],
 [11,1609,188,-.161,.920,-.358,0,-.363,-.932,215,1260,475]
];
const sideHold=[
 down,
 [345,1110,207,-.08,-.38,.94,-1,0,0,415,1100,-85],
 [353,1395,195,-.10,.78,.6,-1,0,0,470,1105,60],
 [212,1550,91,-.31,.95,.14,-1,0,0,525,1210,155],
 [125,1589,42,-.117,.985,.126,-.991,-.107,-.08,510,1230,180]
];
const back=[
 down,
 [375,1090,164,.16,-.45,.8,-.93,0,.25,455,1090,-100],
 [431,1380,67,-.28,.78,.32,-.96,0,.4,540,1140,20],
 [270,1545,-82,-.52,.82,-.1,-.76,-.17,.72,590,1290,45],
 [95,1596,-43,-.446,.877,-.180,-.637,-.169,.752,525,1260,40]
];
function pathAt(i,g){
 const k=i%180;
 const path=[g<0&&front,g<0&&sideHold,g>0&&sideHold,back][Math.floor(i/180)];
 return path?along(path,Math.min(k,180-k)/40):down;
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
const roll={"left":[[0,-41.2],[364,-41.1],[367,-43.4],[379,-62.3],[384,-68.5],[388,-71.6],[396,-73.3],[507,-72.9],[513,-71.1],[517,-67.5],[521,-62.3],[534,-42.2],[540,-41.2],[543,-44.3],[548,-55.1],[550,-58.3],[553,-59.3],[556,-55.7],[557,-55.9],[565,-70.3],[567,-72.8],[569,-73.4],[572,-71.3],[578,-62.7],[580,-61.3],[680,-61.3],[682,-62.7],[688,-71.3],[692,-73.4],[695,-70.3],[703,-55.9],[704,-55.7],[707,-59.3],[710,-58.3],[712,-55.1],[717,-44.3],[720,-41.2]],"right":[[0,41.2],[8,43.3],[12,46.8],[15,52.4],[20,65.5],[26,78.4],[29,83.5],[32,85.6],[40,82.5],[140,82.5],[147,85.5],[149,85.3],[151,83.5],[154,78.4],[160,65.5],[165,52.4],[168,46.8],[172,43.3],[180,41.2],[186,42.2],[199,62.3],[205,69.5],[209,72],[216,73.3],[327,72.9],[333,71.1],[337,67.5],[341,62.3],[353,43.4],[356,41.1],[540,41.2],[543,44.3],[548,55.1],[550,58.3],[553,59.3],[556,55.7],[557,55.9],[565,70.3],[567,72.8],[569,73.4],[572,71.3],[578,62.7],[580,61.3],[680,61.3],[682,62.7],[688,71.3],[692,73.4],[695,70.3],[703,55.9],[704,55.7],[707,59.3],[710,58.3],[712,55.1],[717,44.3],[720,41.2]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
