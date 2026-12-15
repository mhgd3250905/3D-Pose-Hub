import source from './h-db-windmill.js';
import {keys} from '../lib/home-anim.mjs';
import {build,REST,UA,FA,DEG,sg} from './_home-armfix-r1.mjs';
import {add,sub,mul,nrm,cross,dot} from './_fb3h-body.mjs';

const mix=(a,b,t)=>add(mul(a,Math.cos(t)),mul(b,Math.sin(t)));
const frame=(a,n)=>{
  a=nrm(a);
  const b=nrm(sub(n,mul(a,dot(n,a))));
  return [a,b,cross(a,b)];
};

// The handle in the fixed fist is oblique to the hand bone. Align its
// shaft and palm together instead of using the hand's local Z as the bar.
function grip(g,F,palm,tilt){
  const from=frame([g*.33021816,.01961983,.94370071],[0,-1,0]);
  const shaft=nrm(cross(palm,mul(F,g)));
  const to=frame(mix(shaft,F,tilt*DEG),palm);
  const map=v=>[0,1,2].map(i=>to.reduce((n,c,k)=>n+c[i]*dot(from[k],v),0));
  return {finger:map([g*.98253144,.05483374,.17783482]),
    normal:map([g*.06068526,-.99777448,-.02762938])};
}


const DUR = 8, PY = 30;
const hs = keys([[0, 0], [0.5, 0], [2.6, 1], [4.5, 1], [6.2, 0]], DUR);       // hips push back / right (leads both ways)
const tr = keys([[0, 0], [0.9, 0], [3.5, 1], [4.5, 1], [6.5, 0]], DUR);       // trunk fold (lags both ways)
const A1 = 62, A2 = 34, TW = 32;                                                // pelvis tilt, spine side bend, chest opening at the bottom
const a1 = t => A1 * tr(t), A = t => (A1 + A2) * tr(t), cy = t => 12 * (1 - tr(t)), tw = t => TW * tr(t);
const D = Math.PI / 180;
const rot = (v, ax, deg) => { const c = Math.cos(deg * D), s = Math.sin(deg * D), [x, y, z] = v;
  return ax === 'x' ? [x, y * c - z * s, y * s + z * c] : ax === 'y' ? [x * c + z * s, y, -x * s + z * c] : [x * c - y * s, x * s + y * c, z]; };
const toChest = (t, v) => rot(rot(rot(v, 'x', tw(t)), 'z', A(t)), 'y', -cy(t));   // R^-1 v

const s=structuredClone(source),pose=s.pose.base;
s.id='h-db-windmill-r3';
s.revisionOf=source.id;
s.alignBendPlanes=true;
s.v5r2={fps:30,head:Array.from({length:240},(_,i)=>{
  const u=tr(i/30);
  return [-37+36*u,0,-25-31*u];
})};
pose.pelvis=t=>[-.15*hs(t),.95,-.06*hs(t)];
// Start with the pelvis and chest facing together to avoid the
// damped spine settling into a twist during the first few frames.
const yaw=t=>12+(PY-12)*hs(t);
pose.hips.rot[0][1]=yaw;
pose.hips.rot[1][1]=t=>-a1(t);
pose.chest.waist=[[[0,0,1],a1],[[0,1,0],t=>-yaw(t)+cy(t)],[[0,0,1],t=>-A(t)],[[1,0,0],t=>-tw(t)]];
pose.constraints[0].angle=t=>178-14*tr(t);
// Solve both arms at their actual lengths. Keep the upper implement
// stacked above the shoulder while the free hand slides down the leg.
for(const side of ['left','right']){
  const S=REST.shoulder(side),g=sg(side);
  const solve=t=>{
    const local=v=>toChest(t,v),u=tr(t);
    const dx=.06-.36*u,dz=.11+.30*hs(t)-.22*u;
    const a=g<0?nrm([-.033,1,-.008]):nrm([dx,-1,dz]);
    const F=g<0?nrm([.033,1,.008]):nrm([dx,-1,dz+.20]);
    const E=add(S,mul(local(a),UA)),W=add(E,mul(local(F),FA));
    const h=g<0?grip(g,F,[0,0,1],10):{finger:F,normal:[-1,-dx,0]};
    return {wrist:W,poleUp:sub(mul(E,3),add(S,W)),finger:local(h.finger),normal:local(h.normal)};
  };
  const h=pose.hands[side];
  h.elbowTwist=g<0?19:-9;
  for(const k of ['wrist','poleUp','finger','normal'])h[k]=t=>solve(t)[k];
}
const {base,deltas,tracks}=build(8,pose,{fold:tr});
s.pose={base,deltas};
s.timeline.tracks=tracks;
export default s;
