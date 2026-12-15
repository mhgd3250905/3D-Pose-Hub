import original from './h-supine-bilateral-leg-raise-vision1.js';
const s=structuredClone(original);
s.id='h-supine-bilateral-leg-raise-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base,t=s.timeline.tracks;
// Keep the pelvis fixed while both legs follow the approved lift.

s.solveShoulders=true;
s.v5={...s.v5,scapulaShift:true,headFlexDeg:-7};
p.shoulders={shift:[0,0,.013]};
for(const [side,g] of [['left',-1],['right',1]])p.hands[side]={mode:'free',frame:'world',wrist:[.056,.031,.31*g],finger:[1,0,.06*g],normal:[0,-1,0],pole:[-.22,-.05,.65*g],elbowTwist:-7.1*g};
p.pelvis[1]=.113;
p.hips.rot[0][1]=17.8;
for(const v of t.k0)v[1]=-14.95;
for(const v of t.k1)v[1]=-2.6;
export default s;
