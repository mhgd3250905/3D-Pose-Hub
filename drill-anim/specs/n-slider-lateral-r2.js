import original from './n-slider-lateral-lfx1.js';
const s=structuredClone(original);
s.id='n-slider-lateral-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// The physical disc is 8 mm thick. Set the sole on its top face.
const b=s.pose.base;
b.feet.right.floor=.008;
for(const k of Object.keys(s.pose.deltas))if(k.startsWith('lfxOff')){
  delete s.pose.deltas[k]; delete s.timeline.tracks[k];
}
// Hands face inward, aligned with the forearms, clear of the moving thigh.
for(const side of ['left','right']){
  const g=side==='left'?1:-1;
  b.hands[side]={mode:'free',frame:'chest',wrist:[g*.125,1.223,.27],
    elbowTwist:-9.1*g,poleUp:[g*.26,1.07,.022],finger:[-g*.38,.48,.83],normal:[-g,-.2,-.25]};
}
// Solve the lateral position for a nearly straight sliding leg.
import {REST,TH,SH,DEG,restToWorld,sub,add} from './_home-armfix-r1.mjs';
const t=s.timeline.tracks;
const leg2=TH**2+SH**2+2*TH*SH*Math.cos(7*DEG);
t.k7=t.k7.map(([time],i)=>{
  const at=k=>t[k][i][1];
  const hips={...b.hips,rot:[[[1,0,0],at('k3')],[[0,0,1],at('k4')]]};
  const hip=add([at('k0'),at('k1')+at('kn1y'),at('k2')],restToWorld(hips,sub(REST.hip('right'),REST.pelvis)));
  return [time,hip[0]-Math.sqrt(leg2-(hip[1]-.09202)**2-(hip[2]-at('k8'))**2),'linear'];
});
export default s;
