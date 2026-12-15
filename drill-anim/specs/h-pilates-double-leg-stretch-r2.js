import original from './h-pilates-double-leg-stretch.js';
const s=structuredClone(original);
s.id='h-pilates-double-leg-stretch-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base,t=s.timeline.tracks;
// Counter-rotate the leg paths so the lumbar support does not tilt the diagonal reach.
import {bodyX,add,sub,mul,cross,nrm,rotV,REST} from './_fb3h-body.mjs';
p.pelvis[1]=.12;
p.hips.rot=[[[0,0,1],15.6]];
p.chest.body=[[[0,0,1],-21.6]];
p.chest.waist[0][1]=-26;
const upper=bodyX(p.pelvis,{...p.hips,rot:[[[0,0,1],-6]]},p.chest.waist);
for(const [side,g,k,j] of [['left',1,0,26],['right',-1,13,33]]){
 const A=REST.hip(side),S=upper.shoulder(side);
 t.reach.forEach(([,u],i)=>{
  const get=k=>[0,1,2].map(n=>t['k'+(k+n)][i][1]);
  const set=(k,v)=>v.forEach((x,n)=>t['k'+(k+n)][i][1]=x);
  for(const q of [j,j+3])set(q,add(A,rotV(sub(get(q),A),[1,0,0],15.6)));
  t['k'+(j+6)][i][1]=-40+74*u;
  const W=add(get(k),sub(S,[-.339,.324,-g*.1879]));
  const tuck=Math.max(0,1-u*2);
  W[0]-=.061*tuck;
  W[1]+=.02*tuck;
  W[2]-=g*.033*tuck;
  const d=nrm(sub(W,S)),n=get(k+6);
  set(k,add(S,mul(d,Math.min(.4841,Math.hypot(...sub(W,S))))));
  set(k+3,nrm(add(mul(d,1-tuck),mul([1,.42,g*.12],tuck))));
  set(k+9,add(W,add(mul(cross(d,n),.26*g*(1-.45*tuck)),[0,0,-.35*g*tuck])));
  t['k'+(k+12)][i][1]=0;
 });
}





const roll=[[0,-83.1],[13,-82.7],[15,-79.7],[16,-77],[18,-69.7],[19,-65.3],[21,-54.1],[23,-40.2],[27,-9.3],[78,-9.3],[79,-8.2],[80,-9.1],[81,-11.2],[83,-17.2],[84,-21.8],[86,-32.4],[88,-45],[89,-50.6],[91,-60.3],[92,-64.3],[95,-73.8],[96,-76.3],[98,-80.1],[100,-82.3],[102,-83.1],[132,-83.1],[134,-81.6],[135,-79.7],[137,-73.5],[139,-65.3],[140,-60.1],[142,-47.5],[147,-9.3],[198,-9.3],[199,-8.2],[200,-9.1],[201,-11.2],[203,-17.2],[204,-21.8],[206,-32.4],[208,-45],[209,-50.6],[211,-60.3],[212,-64.3],[214,-70.9],[216,-76.3],[217,-78.4],[219,-81.4],[221,-82.9],[240,-83.1]];
for(const [key,g] of [['k12',1],['k25',-1]])t[key]=roll.map(([i,v])=>[i/30,g*v,'linear']);
export default s;

