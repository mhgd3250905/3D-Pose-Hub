import original from './h-inchworm-walkout.js';

const s = structuredClone(original);
s.id='h-inchworm-walkout-r2';
s.revisionOf = original.id;
s.alignBendPlanes = true;
const T = s.timeline.tracks;
const rad = Math.PI / 180;
const {sin, cos, sqrt, hypot, atan2, acos} = Math;
const mix = (a,b,u) => a+(b-a)*u;
const smooth = v => { const u = Math.max(0,Math.min(1,v)); return u*u*(3-2*u); };
const trunk = hypot(.454312,.007893);
const yaw = 2*rad;
// The V5 forefoot landmark in foot-local coordinates rotates around the ankle.
const shift = p => .1823*(1-cos(p))+.0822*sin(p);
const get = (k,i) => T['k'+k][i][1];
const put = (k,i,v) => { T['k'+k][i][1] = v; };
const reach = [0,.21,.40,.59,.78,.96,.96];
function step(i,side) {
  const t = Math.min(i,240-i);
  let dz=0, lift=0;
  for (let n=side;n<6;n+=2) {
    let u=smooth((t-52.5-9*n)/9);
    if (n===5) u=smooth(u);
    dz=mix(dz,reach[n+1],u);
    lift+=.045*sin(Math.PI*u);
  }
  return {z:.39+dz*1.099, lift};
}
for (const [side,sign] of [['left',1],['right',-1]]) {
  s.pose.base.feet[side].lift=.00035;
  s.pose.base.feet[side].pole = [sign*.1,-.55,1.75];
  s.pose.base.hands[side].elbowTwist = 0;
}
for (let i=0;i<T.fold.length;i++) {
  const f=T.fold[i][1], w=T.walk[i][1], p=get(30,i)*rad;
  const ax=.12+shift(p)*sin(yaw), az=shift(p)*cos(yaw);
  const hands=[step(i,0),step(i,1)];
  if (i>=53 && i<=187) {
    const ay=.08402*cos(p)+(.207+.01835*smooth(p/.39))*sin(p);
    const leg=sqrt(mix(.781,.823,w)**2-(ax-.081543)**2);
    // Set the shoulder height from the farther supporting wrist, then solve
    // the upper intersection of ankle/shoulder circles for the hip.
    const sz=[1,2,3,2,1].reduce((sum,wt,j)=>sum+wt*(step(i+j-2,0).z+step(i+j-2,1).z),0)/18-.013*(1-w)-.024*smooth(w/.25)*(1-smooth((w-.94)/.06));
    const sy=Math.min(.49+.022*w-.014*smooth(w/.25)*(1-smooth((w-.92)/.08)),...hands.map(h=>.02845+h.lift+sqrt(.4831**2-(h.z-sz)**2)));
    const dist=Math.min(leg+trunk-.00015,hypot(sy-ay,sz-az));
    const theta=atan2(sy-ay,sz-az)+acos((dist*dist+leg*leg-trunk*trunk)/(2*dist*leg));
    const hy=ay+leg*sin(theta), hz=az+leg*cos(theta);
    const r=atan2(sz-hz,sy-hy)+atan2(.007893,.454312);
    put(1,i,hy+.04759*cos(r)-.004532*sin(r));
    put(2,i,hz+.04759*sin(r)+.004532*cos(r));
    put(3,i,r/rad);
  }
  for (let n=0;n<2;n++) {
    const sign=1-2*n, k=4+n*12, foot=28+n*3;
    put(foot,i,sign*ax); put(foot+1,i,az);

    const h=hands[n];
    const floorY=n===0 ? .0293 : .02847;
    const y=get(k+1,i);
    put(k+1,i,w>0 ? floorY+h.lift : y+(floorY-.032)*smooth((f-.96)/.04));
    put(k+2,i,mix(get(k+2,i),h.z,smooth((f-.96)/.04)));
    put(k+9,i,sign*.28);
    put(k+10,i,get(k+1,i)+.24);
    put(k+11,i,get(k+2,i)-.34);
  }
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-23.2],[13,-23],[24,-24.7],[33,-23.2],[35,-21.3],[36,-18.5],[37,-12.8],[38,-3],[40,25.3],[41,37.3],[42,45.7],[43,51.3],[45,57.6],[50,64.4],[57,66.3],[61,59.9],[67,65.7],[71,66.3],[74,68.3],[76,66.3],[79,59.8],[84,64.6],[89,65],[92,67.8],[94,66.2],[97,58.9],[103,61.3],[109,61.8],[135,61.7],[143,58.9],[145,64],[147,67.5],[149,67.3],[151,65],[156,64.6],[161,59.8],[164,66.3],[166,68.3],[169,66.3],[173,65.7],[179,59.9],[183,66.3],[185,66.4],[191,63.6],[195,57.6],[197,51.3],[198,45.7],[199,37.3],[200,25.3],[202,-3],[203,-12.8],[204,-18.5],[205,-21.3],[206,-22.6],[216,-24.7],[227,-23],[240,-23.2]],"right":[[0,23.2],[13,23],[24,24.7],[33,23.2],[35,21.3],[36,18.5],[37,12.8],[38,3],[40,-25.3],[41,-37.3],[42,-45.7],[43,-51.3],[45,-57.6],[50,-64.3],[62,-64.9],[65,-68.4],[67,-66.6],[70,-60.1],[75,-65],[80,-65.6],[83,-68],[85,-66.1],[88,-58.8],[93,-64],[99,-64.3],[102,-67.6],[105,-62.1],[106,-61.4],[134,-61.4],[135,-62.1],[138,-67.6],[141,-64.3],[147,-64],[152,-58.8],[155,-66.1],[157,-68],[160,-65.6],[165,-65],[170,-60.1],[173,-66.6],[175,-68.4],[178,-64.9],[190,-64.3],[194,-59.3],[196,-55.2],[197,-51.3],[198,-45.7],[199,-37.3],[200,-25.3],[202,3],[203,12.8],[204,18.5],[205,21.3],[207,23.2],[216,24.7],[227,23],[240,23.2]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
