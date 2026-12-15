import original from './h-bridge-knee-open.js';
import {bodyX} from './_fb3h-body.mjs';
const s=structuredClone(original);
s.id='h-bridge-knee-open-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.solveShoulders=true;
s.v5={...s.v5,scapulaShift:true};
const p=s.pose.base,t=s.timeline.tracks;
p.shoulders={shift:[0,0,0]};
s.pose.deltas.retract={shoulders:{shift:[0,0,-.0305]}};
t.retract=[];
const y0=t.k1[0][1],dy=t.k1[60][1]-y0;
// Place the hips relative to a fixed shoulder line and keep the head on the mat.
t.k1.forEach(([time,y],i)=>{
 const u=(y-y0)/dy,a=-8+48*u,b=5+5.8*u;
 const hips={...p.hips,rot:[[[0,0,1],a]]};
 const B=bodyX([0,0,0],hips,[[[0,0,1],b-a]]);
 const q=B.shoulder('right'),offset=B.dirUp([0,0,-.0305*u]);
 t.k0[i][1]=-.4634-q[0]-offset[0];
 t.k1[i][1]=.104+.0265*u-q[1];
 t.k3[i][1]=a;
 t.k4[i][1]=b-a;
 t.retract.push([time,u,'linear']);
});
for(const [side,g] of [['left',-1],['right',1]]){
 const h=p.hands[side],foot=p.feet[side];
 foot.at=[.294,.115*g];
 foot.floor=.002;
 h.elbowTwist=-6.3*g;
 h.at=[0,.31*g];
 h.pole=[-.22,-.05,.65*g];
 const j=g<0?5:9;
 t['k'+j].forEach((key,i)=>{
  const u=t.retract[i][1],open=Math.abs(key[1])/12;
  key[1]=0;
  t['k'+(j+1)][i][1]=.294;
  t['k'+(j+3)][i][1]=g*(.129-.014*u+.19*open);
 });
}
export default s;


