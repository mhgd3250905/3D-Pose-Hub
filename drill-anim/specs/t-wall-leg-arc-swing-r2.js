import original from './t-wall-leg-arc-swing.js';
const s=structuredClone(original);
s.id='t-wall-leg-arc-swing-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import {REST,rot,add,mul} from './_home-armfix-r1.mjs';
const b=s.pose.base,T=s.timeline.tracks;
// Transport the knee direction with the existing arc, before pointing the toes.
const poles=T.k9.map(([,e],i)=>{
  const axis=[T.k6[i][1],T.k7[i][1],T.k8[i][1]];
  const front=e===0?[0,0,1]:rot([0,0,1],axis,e);
  return add(REST.hip('right'),mul(front,.6));
});
delete b.feet.left.poleLow;
b.feet.left.pole=[.1,.5,1];
b.feet.right.poleLow=[0,0,0];
for(let j=0;j<3;j++){
  const name='knee'+j;
  s.pose.deltas[name]={feet:{right:{poleLow:[0,1,2].map(k=>j===k?1:0)}}};
  T[name]=T.k9.map(([t],i)=>[t,poles[i][j],'linear']);
}
for(const [side,g] of [['left',1],['right',-1]]){
  const h=b.hands[side];
  delete h.poleUp;
  h.pole=[.24*g,.55,.47];
  h.wrist[1]=1.274;
  h.elbowTwist=g*72;
}
export default s;
