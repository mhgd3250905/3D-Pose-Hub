import original from './obliques-A-lfx1.js';
import {build,keys,DEG} from '../lib/home-anim.mjs';
import {add,sub,mul,cross,nrm,len,qList,qRot,bodyX,TH,SH,FA,UA,reach,rotV,win} from './_fb4a-body.mjs';

const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],tuck=73;
const right=keys([[0,0],[.4,0],[1.6,1],[2.4,1],[3.6,0]],8);
const left=t=>right((t+4)%8);
const hips=(roll,tilt)=>({up:X,front:[0,-1,0],rot:[[X,roll],[Z,tilt]]});
const palm=s=>[0,.0298,s*.2];
const elbow=s=>[-.5,.27,s*.48];
function arm(s,v,b) {
  const wrist=palm(s),pole=elbow(s),finger=[1,0,s*.1],normal=[0,-1,0];
  if(!v)return {wrist,pole,finger,normal};
  const lift=a=>rotV(a,X,-s*167*v);
  const orient=a=>lift(rotV(a,Z,-78*v));
  const root=[-.08,.0298+Math.sqrt(reach(UA,FA,176.5)**2-.08**2-(.2-.187907)**2),s*.187907];
  const shoulder=b.shoulder(s>0?'right':'left');
  return { wrist:add(shoulder,lift(sub(wrist,root))),pole:add(shoulder,lift(sub(pole,root))),
           finger:orient(finger),normal:orient(normal) };
}

// Keep the V6 toe joint over its pad while the shoe turns and the heel settles.
// The small arch term compensates for pad deformation during the turn.
function support(s,u,H) {
  const h=90-s*97*u, p=tuck*(1-u**1.7);
  const axis=rotV(Z,Y,h);
  const x=.1457756*Math.cos(p*DEG)-.0640207653*Math.sin(p*DEG);
  const y=.02036+.00082*Math.sin(Math.PI*u)**2+.1457756*Math.sin(p*DEG)+.0640207653*Math.cos(p*DEG);
  const ankle=add([-.85,y,s*.155],mul(axis,-x));
  const along=nrm(sub(H,ankle));
  const side=rotV(X,Y,h);
  const pole=add(H,cross(side,along));
  return {ankle,pole,rot:qList([[X,p],[Y,h]]),toe:-p};
}
// Hip flexion, abduction, axial turn, knee flexion, then their tangents.
// Hermite interpolation keeps shin clearance as the leg passes the pivot.
const keysLeg=[
  [0.0, 104.6354, 4.98655, 8.27491, 115.9864, 88.26052, -28.1718, 18.36519, 106.36916],
  [0.14645, 116.70436, 1.56882, 11.06286, 128.68916, 70.71517, -13.66957, 20.38143, 47.48134],
  [0.32899, 126.40837, 1.02036, 16.03865, 130.43588, 39.91977, 0.24872, 38.49842, 7.1465],
  [0.5, 132.0004, 0.69774, 21.28346, 132.45778, 26.62185, -2.26134, 0.39405, -9.8019],
  [0.62941, 133.22699, 3.48373, 13.54172, 123.90046, -21.07299, 68.05958, -140.362, -142.50582],
  [0.75, 127.17217, 13.23727, -4.96426, 97.86136, -67.51974, 41.97381, -85.67436, -272.91424],
  [0.88302, 115.8361, 12.31788, 2.29471, 54.98908, -114.57022, -4.70107, 171.0574, -376.32965],
  [0.96985, 104.74346, 17.50163, 24.7527, 18.30391, -127.37715, 153.72101, 373.34132, -476.60178],
  [1.0, 101.0, 23.0, 37.0, 3.5, -122.53056, 196.65687, 422.57326, -498.12174],
];
function angles(u){
  const i=keysLeg.findIndex(k=>k[0]>=u);
  const a=keysLeg[i-1],b=keysLeg[i],d=b[0]-a[0],v=(u-a[0])/d;
  return [1,2,3,4].map(k=>(1-v)**2*((1+2*v)*a[k]+v*d*a[k+4])
    +v*v*((3-2*v)*b[k]-(1-v)*d*b[k+4]));
}
function thread(s,u,H,roll,tilt) {
  const [flex,lat,twist,knee]=angles(u);
  const thigh=[[Y,s*twist],[Z,-s*lat],[X,-flex],[Y,90],[Z,-90],[X,roll],[Z,tilt]];
  const shin=[[X,knee],...thigh];
  const pole=add(H,qRot(qList(thigh),[0,-TH,0]));
  const ankle=add(pole,qRot(qList(shin),[0,-SH,0]));
  const v=Math.max(0,1-2*u)**2;
  // Dorsiflex as the foot clears the other shin, releasing the toes gradually.
  const offset=[-20+12*u-7.64586*v-17*Math.exp(-((u-.62)**2)/.021),s*6.69154*v,s*7.08689*v];
  const rot=qList([[nrm(offset),len(offset)],...shin]);
  return {ankle,pole,rot,toe:-tuck*(1-u)};
}
function state(t) {
  const r=right(t),l=left(t),u=r+l,s=l?-1:1;
  const roll=-s*100*u, tilt=1+34*win(u,.22,1);
  const x=-.08-.18*u,z=-s*(.187907-.045*u);
  // Solve the shoulder height from the planted wrist and the actual arm reach.
  const S=[x,.0298+Math.sqrt(reach(UA,FA,176.5)**2-x*x-(z+s*.20)**2),z];
  const body=hips(roll,tilt);
  const pelvis=sub(S,bodyX([0,0,0],body).shoulder(s>0?'left':'right'));
  const b=bodyX(pelvis,body);
  return {roll,tilt,pelvis,L:arm(-1,l,b),R:arm(1,r,b),
    footL:r?thread(-1,r,b.hip('left'),roll,tilt):support(-1,l,b.hip('left')),
    footR:l?thread(1,l,b.hip('right'),roll,tilt):support(1,r,b.hip('right'))};
}
const frames=Array.from({length:240},(_,i)=>state(i/30));
// Use a continuous hemisphere for each ankle track through touchdown.
for(const key of ['footL','footR']){
  let prev=frames[0][key].rot;
  for(const f of frames){
    let q=f[key].rot;
    if(q.reduce((a,v,i)=>a+v*prev[i],0)<0) q=mul(q,-1);
    prev=q;
    const axis=q.slice(0,3);
    f[key].axis=nrm(axis);
    f[key].deg=2*Math.atan2(len(axis),q[3])/DEG;
  }
}
const get=t=>frames[Math.round(t*30)%240];
const hand=k=>({mode:'free',frame:'world',wrist:t=>get(t)[k].wrist,pole:t=>get(t)[k].pole,
                normal:t=>get(t)[k].normal,finger:t=>get(t)[k].finger,relax:0});
const foot=k=>({mode:'free',frame:'world',ankle:t=>get(t)[k].ankle,pole:t=>get(t)[k].pole,
                rot:[[t=>get(t)[k].axis,t=>get(t)[k].deg]]});
const motion=build(8,{
  pelvis:t=>get(t).pelvis,hips:hips(t=>get(t).roll,t=>get(t).tilt),
  hands:{left:hand('L'),right:hand('R')},feet:{left:foot('footL'),right:foot('footR')},
  constraints:[],solve:{vars:[],reg:{}},
},{R:right,L:left,rot:t=>right(t)+left(t),padL:t=>get(t).footL.toe,padR:t=>get(t).footR.toe});
export default {...original,id:'obliques-A-lfx2',revisionOf:original.id,alignBendPlanes:true,
 props:[{type:'mat',at:[-.449,0,0],size:[1.473,1.752,.006],yaw:0}],
 qa:{...original.qa,hipFlexMax:135,allowContact:[],
    pins:[{c:'handL',when:'params.L<0.001'},{c:'handR',when:'params.R<0.001'}],
    jointPins:[{j:'rightWrist',when:'params.R<0.001'},{j:'leftWrist',when:'params.L<0.001'}],
    straight:original.qa.straight.map(v=>({...v,when:v.when.replace('TR','R').replace('TL','L')}))},
 pose:{base:motion.base,deltas:motion.deltas},timeline:{duration:8,tracks:motion.tracks},
 v6:{forefoot:{left:'padL',right:'padR'}},reviewed:false,userAccepted:false,releaseEligible:false};
