import original from './h-db-sit-up-press.js';
const s=structuredClone(original);
s.id='h-db-sit-up-press-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {cu,hu} from './h-db-sit-up-press.js';
const T=s.timeline.tracks;
// Settle the upper back first, then rotate through the hips.
s.pose.base.chest.body=[[[0,0,1],0]];
s.pose.deltas.thorax={chest:{body:[[{},1]]}};
T.thorax=T.up.map(([t])=>[t,-5.878108*(1-cu(t)),'linear']);
// Support height measured from the rolling pelvic surface at equal sit-up phases (mm).
const support=[.4,1,3.5,7,13.3,19.2,23.8,26.4,27,25.7,24.5,23.9,22.7,20.5,17.7,14.6,11.4,8,4.5,1,-2.4,-5.4,-7.9,-9.5,-10];
const rolls=[24.7,39,43,41,35,29,23,19,15,15,20];
for(let i=0;i<T.up.length;i++){
  const t=T.up[i][0],u=cu(t),v=hu(t);
  const a=24*T.up[i][1],h=Math.min(23,Math.floor(a));
  const lift=support[h]+(support[h+1]-support[h])*(a-h);
  T.k1[i][1]=.106176+.003*v+.001*lift;
  T.k3[i][1]=-4-72*v;
  T.k4[i][1]=13.217504-41.217504*u+16*v;
  const p=T.press[i][1]*10,j=Math.min(9,Math.floor(p));
  const roll=rolls[j]+(rolls[j+1]-rolls[j])*(p-j);
  T.k17[i][1]=-roll;
  T.k30[i][1]=roll;
}
export default s;
