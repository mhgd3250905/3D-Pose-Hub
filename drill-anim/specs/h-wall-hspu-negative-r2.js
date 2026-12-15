// Wall negative, followed by a bent-knee wall walk instead of a push-up.
import source from './h-wall-hspu-negative.js';
import { R, TH, SH, rotX, scripted, cosE } from './_thomas-armfix-r1.mjs';

const s = structuredClone(source);
s.id = 'h-wall-hspu-negative-r2';
s.revisionOf = source.id;
s.alignBendPlanes = true;
s.reviewed = false;
s.releaseEligible = false;
const { base:b } = s.pose;
delete b.constraints;
delete b.solve;
const D = Math.PI / 180;
const sides = [['left',1],['right',-1]];
const sum = (a,b) => a.map((x,i) => x+b[i]);
const sub = (a,b) => a.map((x,i) => x-b[i]);
const mix = (a,b,t) => a+(b-a)*t;
const phase = (i,a,b) => cosE((i-a)/(b-a));
// Wall-normal support radius of the shoe at the tip (mm), 110 to 220 degrees.
const toe = [154.30,169.74,183.92,196.72,208.03,217.75,225.82,232.17,236.75,
  239.52,240.55,239.77,237.16,232.85,227.61,221.16,213.05,203.76,192.97,180.77,
  167.24,152.43,136.49];
function wall(angle) {
  const f=(angle-110)/5, j=Math.min(Math.floor(f),toe.length-2);
  return (mix(toe[j],toe[j+1],f-j)+.48)/1000;
}

const start=.312;
for(const [side,g] of sides){
  b.hands[side]={ mode:'free',frame:'world',relax:0,normal:[0,-1,0],finger:[-.05*g,0,1] };
  b.feet[side]={ mode:'free',frame:'world',rot:[[[1,0,0],0]] };
}
// Each station spans one hand transfer. Trunk tilt from inversion,
// nominal thigh and shin angles from +Y toward the wall, shoe pitch,
// and shoulder height. Interpolate without stopping between transfers.
const stations=[
  [-5, 6.3, 2.8, 220, .364], [-10, 25, -2, 218, .4],
  [-17, 45, 1, 212, .4], [-24, 65, 9, 206, .4],
  [-34, 83, 19, 195, .4], [-47, 114, 34, 175, .4],
  [-63, 135, 62, 139, .4], [-77, 145, 82, 110, .37665],
];
function walk(x,k) {
  const j=Math.min(6,Math.floor(x)), f=x-j;
  const y=i=>stations[Math.max(0,Math.min(7,i))][k];
  const m=i=>i===0||i===7?0:(y(i+1)-y(i-1))/2;
  return mix(y(j),y(j+1),f*f*(3-2*f))+f*(1-f)*((1-f)*m(j)-f*m(j+1));
}
function place(x,g){
  const front=g>0?0:1;
  let w=start,h=g>0 ? .0298 : .02905;
  for(let j=front;j<7;j+=2){
    const f=cosE(x-j);
    w+=(j===0||j===6 ? .192 : .384)*f;
    h+=.045*4*f*(1-f);
  }
  return {w,h};
}
// Stagger the foot slides in opposite phases, peeling only one toe at a time.
// Both feet reach the mat at the base of the wall before the return.
function stepFoot(x,g) {
  const a=x+Math.min(1,x*x)*g*Math.sin(Math.PI*x)/Math.PI;
  const lift=.020*Math.max(0,g*Math.cos(Math.PI*x))**2*Math.min(x,7-x,1);
  const p=walk(a,0),th=walk(a,1),sh=walk(a,2),alpha=walk(a,3);
  const footY=walk(a,4)+rotX(sub(R.hip.left,[0,1.370247,-.004196]),180+p)[1]
     +TH*Math.cos(th*D)+SH*Math.cos(sh*D);
  return {footY,alpha,footZ:wall(alpha)+lift};
}
const fn = t => {
  // 1 s top, 4 s eccentric, .2 s hover, 2.1 s walk down, .3 s on
  // the mat, 2.1 s walk back, then settle at the starting height.
  const i=t*30;
  const x=Math.max(0,Math.min(7,(i-156)/9,(291-i)/9));
  const up=1-phase(i,30,150)+phase(i,275,297);
  const p=walk(x,0),thigh=walk(x,1),shin=walk(x,2),alpha=walk(x,3);
  const knee=rotX([0,TH,0],-thigh);
  const foot=sum(knee,rotX([0,SH,0],-shin));
  const hip=rotX(sub(R.hip.left,R.pelvis),180+p);
  const shoulder=rotX(sub([0,1.370247,-.004196],R.pelvis),180+p);
  const sz=wall(alpha)-foot[2]-hip[2]+shoulder[2];
  const sy=walk(x,4)+(.5096-.364)*up;
  const sway=-.032*Math.sin(Math.PI*x);
  const pelvis=[sway,sy-shoulder[1],sz-shoulder[2]];
  const fields={ 'pelvis.0':sway,'hips.rot.0.1':p,'pelvis.1':pelvis[1],'pelvis.2':pelvis[2] };
  for(const [side,g] of sides){
    const hipY=pelvis[1]+hip[1], hipZ=pelvis[2]+hip[2];
    const next=stepFoot(x,g);
    const ankle=[g*hip[0],next.footY+(.5096-.364)*up,next.footZ];
    const pole=[sway+g*hip[0],hipY-Math.cos((90-thigh)*D)*.5,hipZ-Math.cos(thigh*D)*.5];
    const {w,h}=place(x,g);
    const hand=[g*.19,h,w];
    const elbow=[sway+g*.65,(sy+h)/2,(sz+w)/2+(w-sz)*1.42-.12*cosE(x)];
    fields['feet.'+side+'.rot.0.1']=next.alpha;
    // R3 forearm roll measured against a flat palm, with the upper arm
    // oriented to the elbow hinge.
    const A=.25678045, B=.22804655, dz=sz-w;
    const d=Math.hypot(g*.002093-sway,sy-h,dz);
    const flex=Math.acos((d*d-A*A-B*B)/(2*A*B))/D;
    fields['hands.'+side+'.elbowTwist']=g*(-11+.434*flex+184*dz+157*g*sway+13.3*cosE(x)-107*dz*dz);
    for (const [path,v] of [['feet.'+side+'.ankle',ankle],['feet.'+side+'.pole',pole],
        ['hands.'+side+'.wrist',hand],['hands.'+side+'.pole',elbow]]) {
      v.forEach((x,k) => fields[path+'.'+k]=x);
    }
  }
  return fields;
};
const {tracks,deltas}=scripted(b,fn,10);
tracks.lower=[[0,0,'linear'],[1,0,'smooth'],[5,1,'linear'],[5.2,1,'smooth'],[6,0,'linear']];
tracks.plant=[[0,1,'linear'],[5.2,1,'linear'],[5.3,0,'linear'],[9.6,0,'linear'],[9.8,1,'linear']];
s.timeline={ duration:10,tracks };
s.pose.deltas={ ...deltas,lower:{},plant:{} };
s.props[0]={ ...s.props[0],at:[0,0,.9],size:[1,1.8,.006] };
s.qa.pins=s.qa.pins.map(pin=>({...pin,when:'params.plant>0.999'}));
s.qa.straight=s.qa.straight.map(rule=>({...rule,when:'params.plant>0.999'}));
s.stillAt=5;
s.camera.at=5;
s.keyFrames=[0,3,5,6.5,7.4,8.8];
export default s;
