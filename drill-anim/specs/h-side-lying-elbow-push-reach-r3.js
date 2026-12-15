import original from './h-side-lying-elbow-push-reach.js';
import {build,keys,add,sub,mul,rot,REST,UA,FA,TH,SH,DEG} from './_home-armfix-r1.mjs';
import {perFrame} from '../lib/flare2-r3.mjs';

const {duration}=original.timeline;
const push=keys([[0,0],[.4,0],[1.8,1],[8.2,1],[9.4,0]],duration);
const open=keys([[0,0],[2.2,0],[4.6,1],[5.6,1],[8.2,0]],duration);
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const {cos,sin,sqrt}=Math;
const pelvis=[-.42,.1756,0];
const hips={up:X,front:Z};

// Stack bent knees and ankles. Set their heights separately so the bottom
// thigh, calf and shoe can share the mat without rolling the pelvis.
function leg(side,kneeY,ankleY) {
  const hip=add(pelvis,rot(sub(REST.hip(side),REST.pelvis),Z,-90));
  const segment=(length,dy,a)=>{
    const r=sqrt(length**2-dy**2);
    return [-r*cos(a*DEG),dy,r*sin(a*DEG)];
  };
  const pole=add(hip,segment(TH,kneeY-hip[1],50));
  const ankle=add(pole,segment(SH,ankleY-kneeY,-45));
  return {mode:'free',frame:'world',ankle,pole,rot:[[Z,-90],[Y,-50]]};
}

// Fix the entire lower arm. Express its stationary shoulder in the moving
// chest frame so the scapula can slide as the chest rises and turns.
const elbow=[.02,.04426,-.01],wrist=[.02,.0297,elbow[2]+sqrt(FA**2-(elbow[1]-.0297)**2)];
const shoulder=add(elbow,[0,sqrt(UA**2-.009**2),.009]);
const bend=t=>25+10*push(t);
const tilt=t=>40+13*push(t);
const turn=t=>-24*open(t);
const roll=t=>-14*open(t);
const axis=t=>rot(X,Z,tilt(t));
const center=t=>add(pelvis,rot(sub(REST.waist,REST.pelvis),Z,bend(t)-90));
const local=(t,v)=>rot(rot(rot(v,X,-turn(t)),axis(t),-roll(t)),Z,90-tilt(t));
const left=t=>sub(local(t,sub(shoulder,center(t))),sub(REST.shoulder('left'),REST.waist));
const right=t=>[0,0,.05*push(t)*(1-open(t))];

// Sweep the straight arm in world space through vertical in one continuous
// motion. The return retraces the same arc; the scapula releases afterwards.
const radius=sqrt(UA**2+FA**2-2*UA*FA*cos(176*DEG));
const elevation=t=>(-10-23*push(t)+146*open(t))*DEG;
const sweep=t=>-29+24*push(t)-4*open(t);
const dir=t=>[sin(sweep(t)*DEG),cos(sweep(t)*DEG)*sin(elevation(t)),cos(sweep(t)*DEG)*cos(elevation(t))];
const tangent=t=>[0,cos(elevation(t)),-sin(elevation(t))];
const palm=t=>rot(tangent(t),dir(t),140);
const top=t=>add(REST.shoulder('right'),right(t));
const g=build(duration,{
  pelvis,hips,
  chest:{body:[[Z,bend]],waist:[[Z,t=>tilt(t)-bend(t)],[axis,roll],[X,turn]]},
  shoulders:{left,right},
  hands:{
    left:{mode:'free',frame:'world',wrist,pole:elbow,finger:Z,normal:[0,-1,0]},
    right:{mode:'free',frame:'chest',wrist:t=>add(top(t),mul(local(t,dir(t)),radius)),
      poleUp:t=>sub(top(t),local(t,X)),finger:t=>local(t,dir(t)),normal:t=>local(t,palm(t))}
  },
  feet:{left:leg('left',.058,.066),right:leg('right',.187,.187)},
  constraints:[],solve:{vars:[]}
},{push,reach:push,open});
const head=perFrame(duration,t=>[39-54*open(t)-10*sin(Math.PI*open(t)),0,-27+21*push(t)-54*open(t)]);
export default {...original,solveShoulders:true,id:original.id+'-r3',revisionOf:original.id,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration,tracks:g.tracks},
  v5r2:{...original.v5r2,head},reviewed:false,userAccepted:false,releaseEligible:false};
