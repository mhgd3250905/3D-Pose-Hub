import original from './h-supine-pelvic-tilt.js';
const s=structuredClone(original);
s.id='h-supine-pelvic-tilt-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base,t=s.timeline.tracks;
// Counter-rotate the upper trunk while the pelvis tilts in place.
s.solveShoulders=true;
s.v5={...s.v5,scapulaShift:true,headFlexDeg:-5};
p.shoulders={shift:[0,0,.013]};
for(const [side,g] of [['left',-1],['right',1]])p.hands[side]={mode:'free',frame:'world',wrist:[.056,.031,.31*g],finger:[1,0,.06*g],normal:[0,-1,0],pole:[-.22,-.05,.65*g],elbowTwist:-7.1*g};
p.chest.body=[[[0,0,1],-4]];
s.pose.deltas.tilt={chest:{body:[[[0,0,1],-14.8]]}};
t.tilt.forEach(([,u],i)=>{
 t.k0[i][1]=.115;t.k1[i][1]=7+11.4*u;t.k2[i][1]=-2.25-.94*u;
});
for(const f of Object.values(p.feet)){f.at[0]=.45;f.floor=.002}
export default s;
