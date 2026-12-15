import source, { probe } from './h-db-bent-press.js';
import { UA, FA, add, sub, mul, nrm, dot, cross, midJoint, reach, lerp, win, rotV } from './_fb3h-body.mjs';

const s=structuredClone(source);
s.id='h-db-bent-press-r2';
s.revisionOf=source.id;
const b=s.pose.base,t=s.timeline.tracks;
const project=(v,a)=>nrm(sub(v,mul(a,dot(v,a))));
const X=[1,0,0], Y=[0,1,0];
const lateral=Math.hypot(.02992,.006), radius=Math.hypot(FA+.09564,lateral);
const up=mul(Y,reach(UA,radius,170)), rack=add(probe.BU(1).shoulder('right'),up);
function load(time) {
  const sh=probe.S(time), p=win(time,6.6,7.7), u=probe.tr(time);
  const c=time<=4.3?rack:add(lerp(add(sh,up),rack,p),[-.075*Math.sin(Math.PI*p),0,0]);
  // Solve to the grip centre rather than pinning the wrist.
  const k=time<=4.3?u:1-p;
  const pole=add(sh,[-.3-.6*k,-1,.9-.5*k]);
  const e=midJoint(sh,c,UA,radius,pole), d=nrm(sub(c,e));
  const a=project(X,d), f=mul(sub(mul(d,FA+.09564),mul(a,lateral)),1/radius);
  const y=add(mul(d,lateral/radius),mul(a,(FA+.09564)/radius));
  const n=mul(add(mul(y,.02992),mul(cross(f,y),.006)),1/lateral);
  const hand=([i,j,k])=>add(add(mul(f,-i),mul(n,-j)),mul(cross(f,n),k));
  return {wrist:add(e,mul(f,FA)),pole:sub(mul(e,2),sh),
    finger:hand([-.98253144,.05483374,.17783482]), normal:hand([-.06068526,-.99777448,-.02762938])};
}
for (const [k,start] of [['wrist',32],['pole',35],['finger',38],['normal',41]]) {
  b.hands.right[k]=[0,0,0];
  for(let j=0;j<3;j++){
    const key='k'+(start+j);
    s.pose.deltas[key]={hands:{right:{[k]:[0,1,2].map(i=>+(i===j))}}};
    t[key]=t.fold.map(([time])=>[time,load(time)[k][j],'linear']);
  }
}
// Match the toes to the fixed knee planes and soften the unloaded arm.
b.feet.left.heading=39;
b.feet.right.heading=17;
for (const [i,[time]] of t.fold.entries()) {
  const {d}=probe.armL(time);
  const pole=[29,30,31].map(k=>t["k"+k][i][1]);
  const f=nrm(sub(d,mul(project(pole,d),.15)));
  const normal=rotV([26,27,28].map(k=>t["k"+k][i][1]),f,-55);
  for(let j=0;j<3;j++) {
    t["k"+(23+j)][i][1]=f[j];
    t["k"+(26+j)][i][1]=normal[j];
  }
  for (let j=0;j<3;j++) t['k'+(20+j)][i][1]+=d[j]*.013;
}
// Roll measured from the knee and elbow planes and each grip frame.
// Frame, left upper arm/forearm/thigh/shin, right in the same order, degrees.
const rolls=[
  [0,37.4,49.2,-23.6,-24.1,65.1,147.2,-1.5,-0.7],
  [9,37.4,49.2,-23.6,-24.1,65.1,147.2,-1.5,-0.7],
  [13,36.5,48.9,-23.6,-24.1,65.9,147.9,-1.5,-0.7],
  [17,33.7,47.8,-23.6,-24.2,68.4,150,-1.5,-0.7],
  [24,25.6,44.1,-23.7,-24.6,77.7,157.6,-1.4,-0.9],
  [30,16.6,39.1,-24,-25.1,91.1,168.4,-1.5,-1.1],
  [39,1.5,28.6,-25,-26.5,117.6,190.1,-1.9,-1.8],
  [45,-9.3,19.5,-26.1,-27.9,134.4,204.4,-2.5,-2.6],
  [53,-24.5,5.1,-28.5,-30.6,151.7,220.8,-3.9,-4.3],
  [66,-50.3,-22.2,-34.5,-36.7,171.6,245.4,-7.3,-8.1],
  [72,-61.2,-34.5,-37.9,-39.9,179.5,254.8,-9.2,-10.3],
  [76,-67.7,-41.9,-40.3,-42,184.8,259.7,-10.5,-11.7],
  [82,-75.6,-51.4,-43.8,-45,192.8,264.4,-12.3,-13.7],
  [86,-79.5,-56.3,-45.7,-46.6,198.4,265.9,-13.3,-14.8],
  [91,-83,-60.5,-47.6,-48.2,206.4,265.9,-14.3,-15.8],
  [94,-84.3,-62.2,-48.4,-48.8,213,265.2,-14.7,-16.2],
  [98,-85.1,-63.2,-48.9,-49.2,227.1,264.3,-14.9,-16.5],
  [99,-85.1,-63.3,-48.9,-49.2,228.6,264.3,-14.9,-16.5],
  [129,-85.1,-63.3,-48.9,-49.2,228.6,264.3,-14.9,-16.5],
  [133,-84,-61.7,-48.2,-48.6,227.3,262.8,-14.6,-16.1],
  [136,-81.5,-58.7,-46.8,-47.5,224.5,259.4,-13.8,-15.4],
  [140,-76.1,-52,-44,-45.2,218.6,252.7,-12.4,-13.8],
  [144,-68.4,-42.9,-40.6,-42.3,210.2,243.5,-10.6,-11.9],
  [151,-50.3,-22.2,-34.5,-36.7,192,222.6,-7.3,-8.1],
  [161,-20.6,8.9,-27.8,-29.9,164.2,191.4,-3.5,-3.8],
  [166,-6.5,21.9,-25.8,-27.5,152,178.4,-2.3,-2.4],
  [171,6.7,32.5,-24.6,-25.9,142,167.9,-1.7,-1.5],
  [177,21.3,41.8,-23.8,-24.8,133.1,158.9,-1.4,-1],
  [182,31.3,46.6,-23.7,-24.3,128.4,154.2,-1.4,-0.8],
  [186,36.2,48.8,-23.6,-24.2,126.4,152.2,-1.5,-0.7],
  [189,37.4,49.2,-23.6,-24.1,125.9,151.8,-1.5,-0.7],
  [198,37.4,49.2,-23.6,-24.1,125.9,151.8,-1.5,-0.7],
  [200,37.4,49.2,-23.6,-24.1,112.7,152.1,-1.5,-0.7],
  [202,37.4,49.2,-23.6,-24.1,107,152.6,-1.5,-0.7],
  [207,37.4,49.2,-23.6,-24.1,103.1,155.6,-1.5,-0.7],
  [213,37.4,49.2,-23.6,-24.1,99.5,161.6,-1.5,-0.7],
  [217,37.4,49.2,-23.6,-24.1,94.5,163.5,-1.5,-0.7],
  [221,37.4,49.2,-23.6,-24.1,85.4,160.6,-1.5,-0.7],
  [227,37.4,49.2,-23.6,-24.1,69.3,150.3,-1.5,-0.7],
  [229,37.4,49.2,-23.6,-24.1,66.1,148,-1.5,-0.7],
  [231,37.4,49.2,-23.6,-24.1,65.1,147.2,-1.5,-0.7],
  [240,37.4,49.2,-23.6,-24.1,65.1,147.2,-1.5,-0.7],
];
for (const [side,start] of [['left',1],['right',5]]) {
  for (const [j,key] of ['upperArmTwist','elbowTwist','thighTwist','kneeTwist'].entries()) {
    const limb=j<2?'hands':'feet';
    b[limb][side][key]=0;
    s.pose.deltas[side+key]={[limb]:{[side]:{[key]:1}}};
    t[side+key]=rolls.map(row=>[row[0]/30,row[start+j]+(start===5&&j===1?22.68:0),'linear']);
  }
}
export default s;
