import original from './scapular-A-r5.js';
const s=structuredClone(original);
s.id='scapular-A-r6';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
const {hands,feet}=s.pose.base;
const t=s.timeline.tracks;

s.pose.base.pelvis[1]=.151;
for(const [side,g] of [['left',1],['right',-1]]){
 const foot=feet[side];
 foot.ankle=[g*.083,.097,.098];
 foot.poleLow=[g*.083,.5,.6];
 hands[side].elbowTwist=0;
}
s.pose.base.hips.rot[0][1]=1.7;
s.pose.base.solve={vars:[],reg:{}};
s.pose.base.constraints=[];
s.pose.base.chest={waist:[[[0,0,1],-4.45]]};
// Keep thumbs high with a slight inward palm tilt in W.
t.nz=t.wx.map(([time,x],i)=>{
 const r=Math.hypot(x-.1879,t.wy[i][1]-1.3702,t.wz[i][1]+.0042);
 return [time,.24*Math.max(0,Math.min(1,(.47-r)/.13)),'linear'];
});
s.pose.deltas.nz={hands:{left:{normal:[0,0,1]},right:{normal:[0,0,1]}}};
// Preserve the arm reach as the hands approach the floor.
t.wx.forEach(([,x],i)=>{

 const shift=.024;
 const z=t.wz[i][1]+.0042,r=Math.hypot(x-.1879,t.wy[i][1]-1.3702);
 const scale=Math.sqrt(1+(z*z-(z-shift)**2)/(r*r));
 t.wx[i][1]=.1879+(x-.1879)*scale;
 t.wy[i][1]=1.3702+(t.wy[i][1]-1.3702)*scale;
 t.wz[i][1]-=shift;
});
t.wx.forEach(([,x],i)=>{
 t.ex[i][1]=.1879+.52*(x-.1879)+.12*t.fy[i][1];
 t.ey[i][1]=1.3702+.52*(t.wy[i][1]-1.3702)-.12*t.fx[i][1];
 t.ez[i][1]=.52*t.wz[i][1]+.01+.065*Math.max(0,Math.min(1,(Math.hypot(x-.1879,t.wy[i][1]-1.3702,t.wz[i][1]+.0042)-.35)/.125));
});


// Allow the scapulae to initiate each repetition.
for(const track of Object.values(t)){
 const copy=track.map(p=>p[1]);
 track.forEach((p,i)=>{
  const phase=i%80;
  if(phase>=27)return;
  const x=i-phase+Math.max(0,phase-6)*27/21;
  p[1]=copy[Math.floor(x)]*(1-x%1)+copy[Math.ceil(x)]*(x%1);
 });
}
// Retract before each hand lift, release after the lowering phase.
s.solveShoulders=true;
s.v5={...s.v5,scapulaShift:true};
s.pose.base.shoulders={shift:[0,0,0]};
s.pose.deltas.squeeze={shoulders:{shift:[0,0,-.009]}};
t.squeeze=t.wx.map(([time],i)=>{
 const phase=i%80;
 const u=Math.min(1,phase/7,Math.max(0,(57-phase)/8));
 const v=u*u*(3-2*u);
 t.wz[i][1]-=.009*v;
 t.ez[i][1]-=.009*v;
 return [time,v,'linear'];
});



// Counter-rotate the arm paths about the shoulder as the forehead comes down.
const angle=-6.75*Math.PI/180;
for(const key of ['w','e','f','n']){
 const point=key==='w'||key==='e';
 const y0=point?1.3702:0,z0=point?-.0042:0;
 t[key+'y'].forEach((p,i)=>{
  const z=t[key+'z'][i],a=p[1]-y0,b=z[1]-z0;
  p[1]=y0+a*Math.cos(angle)-b*Math.sin(angle);
  z[1]=z0+a*Math.sin(angle)+b*Math.cos(angle);
 });
}

const roll=[[0,-66.4],[29,-67.3],[57,-66.4],[109,-67.1],[141,-66.3],[145,-68.6],[147,-70.5],[149,-73.1],[154,-81.3],[155,-80.5],[173,-80.4],[186,-82.1],[204,-80.4],[218,-80.5],[219,-81.3],[225,-71.6],[228,-68.4],[232,-66.1],[240,-66.4]];
for(const [side,g] of [['left',1],['right',-1]]){
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 t[key]=roll.map(([i,v])=>[i/30,g*v,'linear']);
}
export default s;
