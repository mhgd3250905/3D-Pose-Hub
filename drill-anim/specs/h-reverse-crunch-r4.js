import original from './h-reverse-crunch-r2.js';
const s=structuredClone(original);
s.id='h-reverse-crunch-r4';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
const p=s.pose.base,t=s.timeline.tracks;
// Rotate the pelvis about the waist while keeping the shoulder line still.
import {bodyX} from './_fb3h-body.mjs';
p.chest.body=[[[0,0,1],-8]];
t.up.forEach(([,u],i)=>{
 const a=t.k3[i][1]-8;
 t.k4[i][1]=5-a;
 const B=bodyX([0,0,0],{...p.hips,rot:[[[0,0,1],a]]},[[[0,0,1],5-a]]);
 const S=B.shoulder('right');
 t.k0[i][1]=-.4634-S[0];t.k1[i][1]=.104-S[1];
 for(const j of [8,12])t['k'+j][i][1]=-12+32*u;
});
for(const [side,g] of [['left',-1],['right',1]])p.hands[side]={mode:'free',frame:'world',wrist:[-.001,.031,.31*g],finger:[1,0,.06*g],normal:[0,-1,0],pole:[-.22,-.05,.65*g],elbowTwist:-6.3*g};
export default s;
