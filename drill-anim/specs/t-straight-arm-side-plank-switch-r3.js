import old from './t-straight-arm-side-plank-switch-vision-r1.js';
import { build, DEG, keys } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH, UA, FA, sub, add, mul, nrm, lerp, rotV } from './_fb4a-body.mjs';
import { mix, perFrame } from '../lib/flare2-r3.mjs';

const X=[1,0,0], Y=[0,1,0], Z=[0,0,1], sides=['left','right'];
const hips=(roll,pitch)=>({up:[-1,0,0],front:[0,-1,0],rot:[[X,roll],[Z,pitch]]});
const turn=keys([[0,0],[.65,0],[2.3,1],[3.3,1],[4.85,0]],6);
const h=.02978, width=.208, leg=reach(TH,SH,177), arm=reach(UA,FA,177);
// Shoe support heights in mm, lower then upper foot, at original 30 fps.
const profile=[[240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.256,240.213,240.121,239.965,239.725,239.476,239.136,238.64,237.946,237.013,235.79,234.452,232.821,230.793,228.653,226.054,223.303,220.08,216.342,212.402,208.005,203.11,198.087,192.621,186.751,180.795,174.604,168.2,161.893,155.505,149.318,143.22,137.325,131.795,126.398,121.38,116.624,112.256,108.319,104.823,101.71,99.111,96.838,94.898,93.351,92.127,91.168,90.481,90.069,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,89.931,90.088,90.554,91.332,92.418,93.803,95.591,97.832,100.395,103.463,107.007,111.057,115.613,120.599,125.9,131.613,137.521,143.787,150.315,156.918,163.733,170.474,177.246,183.668,190.02,196.031,201.521,206.793,211.597,215.812,219.857,223.306,226.231,228.957,231.21,233.276,234.902,236.301,237.466,238.332,238.95,239.37,239.644,239.919,240.1,240.207,240.255,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261],[240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.267,240.316,240.407,240.525,240.648,240.748,240.788,240.73,240.527,240.146,239.74,239.065,238.066,236.689,234.889,232.807,230.366,227.419,223.959,219.955,215.685,211.021,205.864,200.26,194.331,188.354,182.091,175.628,169.163,162.795,156.425,150.364,144.442,138.913,133.62,128.557,123.973,119.693,115.717,112.148,108.987,106.155,103.666,101.528,99.789,98.374,97.273,96.489,96.021,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,95.864,96.041,96.572,97.461,98.71,100.314,102.3,104.751,107.574,110.78,114.393,118.503,122.978,127.778,133.115,138.734,144.643,150.936,157.447,164.249,170.989,177.94,184.759,191.277,197.604,203.753,209.4,214.529,219.124,223.465,227.214,230.369,232.943,235.148,236.989,238.356,239.316,239.926,240.338,240.653,240.778,240.771,240.681,240.554,240.425,240.323,240.268,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261,240.261]];
const cache=new Map();
function at(t){
  const i=Math.round(t*30)%360;
  if(cache.has(i))return cache.get(i);
  const dir=i<180?1:-1, r=turn(i/30), roll=dir*90*r, pitch=-12.1-12.45*r;
  const support=dir>0?'left':'right';
  // Roll the torso and pelvis together with the loaded wrist fixed.
  const sx=.019-.01*r+.012*Math.sin(Math.PI*r), sz=dir*lerp(.187907,width,r);
  const sy=h+Math.sqrt(arm**2-sx*sx-(sz-dir*width)**2);
  const B=bodyX([0,0,0],hips(roll,pitch));
  const pelvis=sub([sx,sy,sz],B.shoulder(support));
  const p={roll,pitch,pelvis,r};
  for(const side of sides){
    const sign=side==='left'?1:-1, high=side!==support, u=high?r:0;
    const A=add(pelvis,B.shoulder(side)), H=add(pelvis,B.hip(side));
    const ay=profile[+high][i%180]/1000;
    const az=sign*.147+dir*.104*Math.sin(90*r*DEG);
    const ax=H[0]+Math.sqrt(leg**2-(H[1]-ay)**2-(H[2]-az)**2);
    const footPitch=66+(high?35:24)*r;
    // Follow a straight-arm arc from a flat palm to a vertical reach.
    const sweep=v=>rotV(v,X,-sign*180*u);
    const W=[0,h,sign*width], O=[.019,h+Math.sqrt(arm**2-.019**2-(width-.187907)**2),sign*.187907];
    const wrist=u===0?W:add(A,sweep(mul(nrm(lerp(sub(W,O),[0,-1,0],u)),arm)));
    const relax=Math.sin(Math.min(1,u/.8)*Math.PI/2);
    const palm=v=>sweep(rotV(v,Z,90*relax));
    const finger=palm([-1,sign===-1?-.004:0,sign*.12*(1-relax)]);
    const normal=palm([0,-1,0]);
    const pole=add(A,sweep([.55,0,sign*.45]));
    p[side]={ankle:[ax,ay,az],footPitch,wrist,finger,normal,pole,twist:sign*(29+12*relax),relax};
  }
  cache.set(i,p);return p;
}
const hands={}, feet={}, shapes={};
for(const s of sides){
  const get=k=>t=>at(t)[s][k];
  hands[s]={mode:'free',frame:'world',wrist:get('wrist'),finger:get('finger'),normal:get('normal'),
    pole:get('pole'),elbowTwist:get('twist'),relax:0};
  feet[s]={mode:'free',frame:'world',ankle:get('ankle'),rot:[[X,get('footPitch')],[Y,-90],[X,t=>at(t).roll],[Z,t=>-22*at(t).r]]};
  shapes[s]=perFrame(12,t=>mix({flat:1-at(t)[s].relax,relax:at(t)[s].relax}));
}
const motion=build(12,{
  pelvis:t=>at(t).pelvis,hips:hips(t=>at(t).roll,t=>at(t).pitch),hands,feet,
  constraints:[],solve:{vars:[],reg:{}},
},{turn:old.timeline.tracks.turn});
export default {
  ...old,id:'t-straight-arm-side-plank-switch-r3',revisionOf:old.id,alignBendPlanes:true,
  timeline:{duration:12,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
  v5r2:{fps:30,hands:shapes},
  reviewed:false,userAccepted:false,releaseEligible:false,
};
