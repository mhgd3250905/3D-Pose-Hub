// Two 3.5 s repetitions after the one-second lead. Land, absorb and
// hold the squat for a full second before standing back up.
import source from './o-squat-jump-stick.js';
import { build, DEG } from './_home-armfix-r1.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, dot, nrm, len, cross, reach, bodyX, rotV, win, lerp } from './_fb4a-body.mjs';

const { duration } = source.timeline;
const X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
const hipX = REST.hip('left')[0], heading = 7;
const from=18, take=26, peak=32, land=38, until=45, stand=75;
const start=148, end=142;
const zAt = i => -.008 - .138*win(i,0,from) + .136*win(i,from,take)
                  - .13*win(i,land,until-1) + .132*win(i,stand,105);
function footAt(i) {
  const angle = i <= take ? 22 * (Math.max(i-take+5,0)/5)**5 :
    i >= land ? 19 * (Math.max(land+5-i,0)/5)**5 :
      22 + 2*win(i,take,peak) - 5*win(i,peak,land);
  const p = angle * DEG;
  const forward = rotV(Z,Y,heading);
  // Keep the toe pad over the same ground point throughout the roll.
  const roll = .1457756 * (1-Math.cos(p)) + .0640208 * Math.sin(p);
  const pad = .02014 + .00048 * Math.sin(Math.PI*angle/62);
  const y = pad + .1457756*Math.sin(p) + .0640208*Math.cos(p);
  const ankle = add([.108,y,0],mul(forward,roll));
  const release = win(i,take,peak)-win(i,peak,land);
  return { ankle, angle, toe: 18*release-angle };
}
function height(i,knee) {
  const { ankle:[x,y,z] }=footAt(i);
  return y+Math.sqrt(reach(TH,SH,knee)**2-(x-hipX)**2-(z-zAt(i))**2);
}
// Match both vertical velocities to the free flight of the hips.
const bottom=height(from,95), caught=height(until,104);
const y0=height(take,start), y1=height(land,end);
const time=(land-take)/30, v0=(y1-y0)/time+4.905*time, v1=v0-9.81*time;
function cubic(u,a,b,dt,va,vb) {
  return lerp(a,b,u*u*(3-2*u))+dt*u*(1-u)*(va*(1-u)-vb*u);
}
function hipY(i) {
  if(i<=from) return height(i,lerp(169,95,win(i,0,from)));
  if(i>=until) return height(i,lerp(104,169,win(i,stand,105)));
  if(i<take) return cubic((i-from)/(take-from),bottom,y0,(take-from)/30,0,v0);
  if(i>land) return cubic((i-land)/(until-land),y1,caught,(until-land)/30,v1,0);
  const t=(i-take)/30;
  return y0+t*(v0-4.905*t);
}
function sample(i) {
  const tilt=3+29*(win(i,0,from)-win(i,from,take))+25*(win(i,land-1,until)-win(i,stand,105));
  const hip=[hipX,hipY(i),zAt(i)], {ankle,angle,toe}=footAt(i);
  let k;
  if(i>take && i<land) {
    k=i<peak ? lerp(start,173,1-((peak-i)/6)**2) : lerp(173,end,((i-peak)/6)**2);
    ankle[1]+=hip[1]-height(i,k);
  } else {
    const L=len(sub(ankle,hip));
    k=Math.acos((TH*TH+SH*SH-L*L)/(2*TH*SH))/DEG;
  }
  const pelvis=sub(hip,rotV(sub(REST.hip('left'),REST.pelvis),X,tilt));
  const shoulder=bodyX(pelvis,{up:Y,front:Z,rot:[[X,tilt]]}).shoulder('left');
  const leg=sub(ankle,hip), L=len(leg), axis=nrm(leg), lateral=rotV(X,Y,heading);
  const across=nrm(sub(lateral,mul(axis,dot(axis,lateral))));
  const a=(TH**2-SH**2+L**2)/(2*L);
  const radius=Math.sqrt(TH**2-a**2);
  const steer=dot(sub(ankle,add(hip,mul(axis,a))),lateral)/(radius*dot(lateral,across));
  const c=Math.max(-.15,Math.min(.23,steer));
  const direction=add(mul(across,c),mul(cross(axis,across),Math.sqrt(1-c*c)));
  const knee=add(add(hip,mul(axis,a)),mul(direction,radius));
  const sweep=(4-36*win(i,0,from-1)+155*win(i,from-1,peak-1)
              -65*win(i,peak,until)-54*win(i,stand,105))*DEG;
  const finger=nrm([.12,-Math.cos(sweep),Math.sin(sweep)]);
  const normal=nrm([-1,-.12*Math.cos(sweep),.12*Math.sin(sweep)]);
  const elbow=add(shoulder,[.32,-Math.sin(sweep),-Math.cos(sweep)]);
  const wrist=add(shoulder,mul(finger,reach(UA,FA,165)));
  return {pelvis,tilt,ankle,knee,angle,toe,wrist,finger,normal,elbow,k,airborne:Math.max(0,(i-take)*(land-i)/36)};
}

const poses=Array.from({length:105},(_,i)=>sample(i));
const at=t=>poses[Math.max(0,Math.round(t*30)-30)%105];
const hands={}, feet={};
for(const side of ['left','right']) {
  const g=sg(side);
  const mirror=key=>t=>{
    const [x,y,z]=at(t)[key];
    return [g*x,y,z];
  };
  feet[side]={
    mode:'free',frame:'world',ankle:mirror('ankle'),pole:mirror('knee'),
    rot:[[X,t=>at(t).angle],[Y,g*heading]],
  };
  hands[side]={
    mode:'free',frame:'world',relax:0,
    wrist:mirror('wrist'),pole:mirror('elbow'),
    finger:mirror('finger'),normal:mirror('normal'),elbowTwist:-18*g,
  };
}
const motion=build(duration,{
  pelvis:t=>at(t).pelvis,hips:{up:Y,front:Z,rot:[[X,t=>at(t).tilt]]},
  chest:{waist:[]},hands,feet,
  constraints:[],solve:{vars:[],reg:{}},
},{effort:t=>Math.max(0,(169-at(t).k)/74),hinge:t=>at(t).toe,
   airborne:t=>at(t).airborne});
export default {
  ...source,id:'o-squat-jump-stick-r2',revisionOf:source.id,
  alignBendPlanes:true,breath:0,
  timeline:{duration,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
  v6:{forefoot:{left:'hinge',right:'hinge'}},
  stillAt:62/30,camera:{...source.camera,at:62/30},
  keyFrames:[0,1,1.6,56/30,62/30,68/30,2.5,3.5,4.5],
  reviewed:false,releaseEligible:false,
};
