import original from './t-seated-straddle-ext-r6.js';
const s=structuredClone(original);
s.id='t-seated-straddle-ext-r7';
s.revisionOf=original.id;
s.alignBendPlanes=true;

// The built-in alignment follows the bend plane throughout the extension.
s.pose.base.pelvis[0]=0;
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=side==='left'?68.85:-68.85;
 s.pose.base.hands[side].at[1]=.36;
 for(const name of ['thighTwist','kneeTwist']){
  const channel='feet.'+side+'.'+name;
  delete s.pose.base.feet[side][name];
  delete s.pose.deltas[channel];
  delete s.timeline.tracks[channel];
 }
}

// Offset the changing seat contour during knee extension. Translate the
// scapulae in the opposite direction to keep both palms weight-bearing.
const b=s.pose.base,tracks=s.timeline.tracks;
const angle=31*Math.PI/180;
b.chest.waist[0][1]=31;
s.v5={...s.v5,scapulaShift:true};
const seatMm=[42.87,42.87,42.87,42.87,42.87,42.87,42.87,42.86,42.83,42.77,42.71,42.62,42.53,42.38,42.22,42.01,41.72,41.36,40.98,40.54,40.06,39.53,38.76,37.94,36.93,35.52,33.83,31.6,28.75,23.71,21.45];
const samples=tracks.ext.map(([t],i)=>{
 const phase=i%60;
 return [t,(1.5-seatMm[Math.min(phase,66-phase,30)])*.001];
});
tracks['pelvis.1']=samples.map(([t,dy])=>[t,dy,'linear']);
tracks['shoulders.shift.1']=samples.map(([t,dy])=>[t,(-0.04506-dy)*Math.cos(angle),'linear']);
s.pose.deltas.scapulaZ={shoulders:{shift:[{},{},1]}};
tracks.scapulaZ=samples.map(([t,dy])=>[t,-(-0.04506-dy)*Math.sin(angle),'linear']);
export default s;
