// Pivot the rear leg around the planted instep. A slight change in knee angle
// lets the rear hip clear the mat without lifting the resting kneecap.
import original, {probe} from './h-pigeon-back-leg-lift.js';
import {bodyX, add, sub, mul, nrm, cross, len, TH, SH, legLen} from './_fr14q.mjs';
function front(l,target){
  const {P,h}=probe.pelvisOf(l);
  P[1]+=0.008*(1-l);
  const L=bodyX(P,h).hip('left'), A=probe.AL;
  P[2]+=A[2]+Math.sqrt(legLen(172.12+.88*l)**2-(L[0]-A[0])**2-(L[1]-A[1])**2)-L[2];
  // Place the folded leg on its outer calf. 65.74 mm is the rolled floor ankle height.
  const H=bodyX(P,h).hip('right'), F=[.06,.06574,.30];
  const D=sub(F,H), length=len(D), u=nrm(D);
  const dist=(TH**2-SH**2+length**2)/(2*length);
  const c=add(H,mul(u,dist)), r=Math.sqrt(TH**2-dist**2);
  const up=nrm(sub([0,1,0],mul(u,u[1]))), left=cross(u,up);
  const dy=(target-c[1])/up[1];
  const radial=add(mul(up,dy),mul(left,Math.sqrt(r*r-dy*dy)));
  return {P,pole:add(c,mul(radial,3))};
}

const s=structuredClone(original);
s.id='h-pigeon-back-leg-lift-r2';
const tracks=s.timeline.tracks;
if (!s.pose.deltas.k7?.feet?.right?.pole?.[1] || !s.pose.deltas.k11?.feet?.left?.pole?.[2]) {
  throw Error('Unexpected pigeon pole tracks');
}
// Align the local lateral axes of both front-leg bones with the bend-plane
// normal. The hip rolls, so the correction at full lift differs from rest.
const right=s.pose.base.feet.right;
for(const key of ['thighTwist','kneeTwist']){
  right[key]=0;
  tracks[key]=[];
  s.pose.deltas[key]={feet:{right:{[key]:1}}};
}
for(const [i,[time,l]] of tracks.lift.entries()){
  const {P,pole}=front(l,.1002-.0042*l);
  tracks.k1[i][1]=P[1];
  tracks.k2[i][1]=P[2];
  tracks.k11[i][1]=P[2]-.45;
  pole.forEach((v,k)=>{tracks['k'+(6+k)][i][1]=v;});
  tracks.thighTwist.push([time,165.3+6.5*l-1.8*l*(1-l),'linear']);
  tracks.kneeTwist.push([time,-35.2+17*l+.8*l*(1-l),'linear']);
}
export default s;
