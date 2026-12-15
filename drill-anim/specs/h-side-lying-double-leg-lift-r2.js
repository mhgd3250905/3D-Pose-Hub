import original from './h-side-lying-double-leg-lift.js';
const s=structuredClone(original);
s.id='h-side-lying-double-leg-lift-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;
const t=s.timeline.tracks;

hands.left.pole=[-.021,.05,-.012];
hands.right.finger=[.35,.5,.85];
hands.right.poleUp=[-.43,1.2,-.4];

s.pose.base.pelvis[1]=.1685;
s.pose.base.chest.waist[0][1]=57.5;
hands.left.at[0]=-.021;
for(const k of [0,4]){
 t.lift.forEach(([,u],i)=>{
  const x=t['k'+k][i],y=t['k'+(k+1)][i],h=k?-.0815:.0815;
  const r=Math.hypot(x[1]-h,y[1]-.9157);
  x[1]-=.0125*(1-u);
  y[1]=.9157-Math.sqrt(r*r-(x[1]-h)**2);
 });
}

s.pose.deltas.lift={pelvis:[{},.1615],chest:{waist:[[{},58.7]]}};
hands.right.palmAt=[-.191,1,.0058];
const roll={"left":[[0,81.6],[42,81],[108,81.6],[193,81],[240,81.6]],"right":[[0,-50.2],[17,-50.3],[42,-52],[76,-52],[108,-50.2],[136,-50.3],[160,-52],[193,-52],[222,-50.3],[240,-50.2]]};
for(const side of ['left','right']){
 const key=side+'ForearmRoll';
 hands[side].elbowTwist=0;
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 t[key]=roll[side].map(([i,v])=>[i/30,v,'linear']);
}
export default s;

