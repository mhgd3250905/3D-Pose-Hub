// Keep the two 4 s sequences, first turning onto the left palm.
import old from './chest-A-r3.js';
import { build, DEG } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH, UA, FA, sub, add, mul, nrm, lerp, rotV } from './_fb4a-body.mjs';

const X=[1,0,0], Y=[0,1,0], Z=[0,0,1], sides=['left','right'];
const hips = (roll,pitch) => ({ up:X, front:[0,-1,0], rot:[[X,roll],[Z,pitch]] });
const {down, rotR, rotL, rot} = old.timeline.tracks;
const h = .02978, width=.217, leg=reach(TH,SH,177);
// Ankle heights (mm) at the 31 roll samples. V6 shoe minima plus 0.4 mm,
// lower leg first, then upper. Mirror for the opposite turn and return.
const profile = [
  [240.261,240.203,240.002,239.611,239.092,238.143,236.561,234.375,231.443,227.798,223.292,217.722,211.139,203.346,194.88,185.224,175.222,164.77,154.276,144.088,134.567,125.636,117.505,110.448,104.491,99.719,96.012,93.284,91.425,90.308,89.931],
  [240.261,240.328,240.501,240.698,240.788,240.594,240.013,239.021,237.149,234.154,230.358,225.241,218.667,211.245,202.574,192.863,182.715,172.02,161.524,151.241,141.643,132.846,124.844,117.881,111.814,106.826,102.768,99.712,97.567,96.293,95.864]
];
const cache = new Map();
function at(t) {
  const i = Math.round(t*30)%240;
  if(cache.has(i))return cache.get(i);
  const d=down[i][1], r=rot[i][1], dir=i<120?1:-1, roll=-dir*90*r;
  const a=Math.min(30,Math.max(0,i%120-51),120-i%120);
  const support=dir>0?'left':'right';
  // Solve each arm from its actual span. The support wrist stays at W.
  const sx=-.019+.026*d+.01*r-.012*Math.sin(Math.PI*r), sz=-dir*lerp(.187907,width,r);
  const sy=h+Math.sqrt(reach(UA,FA,lerp(177,85,d))**2-sx*sx-(sz+dir*width)**2);
  const S=[sx,sy,sz], pitch=12.1-8*d+12*r;
  const B=bodyX([0,0,0],hips(roll,pitch));
  const pelvis = sub(S,B.shoulder(support));
  const p={roll,pitch,pelvis};
  for(const [k,side] of sides.entries()){
    const sign=k===0?-1:1, high=side!==support, u=high?r:0;
    const A=add(pelvis,B.shoulder(side)), H=add(pelvis,B.hip(side));
    const ay=profile[+high][a]/1000;
    const az=sign*.105-dir*.159*Math.sin(90*r*DEG);
    // Both feet roll onto their edges without forcing a leg extension.
    const ax=H[0]-Math.sqrt(leg**2-(H[1]-ay)**2-(H[2]-az)**2);
    const footPitch=66+(high?35:24)*r;
    // The free arm sweeps twice the trunk angle. Unbend the palm on the way up.
    const sweep = v=>rotV(v,X,-sign*180*u);
    const W=[0,h,sign*width], O=[-.019,0,sign*.187907];
    O[1]=h+Math.sqrt(reach(UA,FA,177)**2-O[0]**2-(width-.187907)**2);
    const wrist=u===0?W:add(A,sweep(mul(nrm(lerp(sub(W,O),[0,-1,0],u)),reach(UA,FA,177))));
    const relax=Math.sin(Math.min(1,u/.8)*Math.PI/2);
    const palm = v=>sweep(rotV(v,Z,-90*relax));
    const finger=palm([1,sign===1?-.004:0,sign*.12*(1-relax)]);
    const normal=palm([0,-1,0]);
    const pole=add(A,sweep([-.55,0,sign*.45]));
    p[side]={ankle:[ax,ay,az],footPitch,wrist,finger,normal,pole,twist:-sign*lerp(29,54,d)-sign*12*relax};
  }
  cache.set(i,p);return p;
}
const hands={}, feet={};
for(const s of sides){
  const get=k=>t=>at(t)[s][k];
  hands[s]={mode:'free',frame:'world',wrist:get('wrist'),finger:get('finger'),normal:get('normal'),
    pole:get('pole'),elbowTwist:get('twist'),relax:0};
  feet[s]={mode:'free',frame:'world',ankle:get('ankle'),rot:[[X,get('footPitch')],[Y,90],[X,t=>at(t).roll],[Z,t=>22*rot[Math.round(t*30)%240][1]]]};
}
const motion=build(8,{
  pelvis:t=>at(t).pelvis,hips:hips(t=>at(t).roll,t=>at(t).pitch),hands,feet,
  constraints:[],solve:{vars:[],reg:{}},
},{down,rotR,rotL,rot});
export default {
  ...old,id:'chest-A-r4',revisionOf:old.id,alignBendPlanes:true,
  timeline:{duration:8,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
  reviewed:false,userAccepted:false,releaseEligible:false,
};
