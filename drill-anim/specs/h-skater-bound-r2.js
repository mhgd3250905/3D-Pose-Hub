// Four alternating skater bounds. Keep the 60-frame beats, 64 cm stance
// separation and the original take-off and landing frames.
import old from './h-skater-bound.js';
import { build, keys, DEG } from '../lib/home-anim.mjs';
import { add, sub, mul, nrm, lerp, bodyX, UA, FA, midJoint } from './_fb4a-body.mjs';

const phase = t => (t % 2) * 30;
const direction = t => Math.floor(t / 2) % 2 ? -1 : 1;
const clip = u => Math.max(0,Math.min(1,u));
const progress = (f,start,end) => clip((f-start)/(end-start));
const mix = (a,b,u) => lerp(a,b,u*u*(3-2*u));
const flight = t => .5 * 9.81 * Math.max(0,(phase(t)-24)*(36-phase(t))) / 900;
const curve = frames => keys(frames.map(([f,value]) => [f/30,value]),2);
const lean = curve([[0,25],[16,31],[24,12],[36,12],[44,31],[55,25]]);
const hipZ = curve([[0,-.07],[16,-.09],[24,-.01],[36,-.01],[44,-.09],[55,-.07]]);
const hips = a => ({up:[0,1,0], front:[0,0,1], rot:[[[1,0,0],a]]});

// Build speed through extension. Mirror the eight-frame push on landing,
// bending the knee to absorb the descent before settling on the new foot.
const lateral = .29 / .4;
function push(a,b,u,speed) {
  return mix(a,b,u) - (8/30)*speed*u*u*(1-u);
}
function pelvis(t) {
  const f = phase(t);
  let x,y;
  if (f < 16) {
    x = mix(-.295,-.302,f/16);
    y = mix(.79,.75,f/16);
  } else if (f < 24 || f > 36 && f < 44) {
    const u = (Math.min(f,60-f)-16)/8;
    x = (f<24 ? -1 : 1)*push(.302,.145,u,-lateral);
    y = push(.75,.93,u,1.54);
  } else if (f <= 36) {
    x = -.145 + (f-24)*lateral/30;
    y = .93 + flight(t);
  } else {
    const u = progress(f,44,55);
    x = mix(.302,.295,u);
    y = mix(.75,.79,u);
  }
  return [direction(t)*x,y,hipZ(t)];
}

// Each tuple is [outward ankle position, height, forward position,
// shoe pitch, V6 toe angle]. Rotate about the fixed forefoot during stance.
const turn = 5;
function support(pitch) {
  const c = Math.cos(pitch*DEG), s = Math.sin(pitch*DEG);
  const roll = .1457756*(1-c) + .0640207653*s;
  return [.32 + roll*Math.sin(turn*DEG), .02056+.0640207653*c+.1457756*s,
    roll*Math.cos(turn*DEG), pitch, -pitch];
}
const crossed = [-.372,.296,-.438,62,0];
const lead = [.08,.242,.005,22,0];
const trailing = [.04,.29,-.26,46,0];
function step(t,sign) {
  const f = phase(t), departing = sign !== direction(t), air = progress(f,24,36);
  let pose;
  if ((departing && f<=24) || (!departing && f>=36)) {
    pose = support(25*progress(Math.min(f,60-f),20,24)**2.45);
  } else if (departing && f<=36) {
    pose = mix(support(25),trailing,air);
  } else if (!departing && f>=24) {
    pose = mix(lead,support(25),air);
  } else {
    pose = departing ? mix(trailing,crossed,progress(f,36,45)) : mix(crossed,lead,progress(f,11,24));
  }
  // The pushing leg finishes extending in flight. The free ankle travels
  // through its low point before it gathers behind the supporting calf.
  const u = departing ? air : 1-air, v = clip((departing ? f-36 : 24-f)/8);
  const height = pose[1] + flight(t) - .336*u*(1-u)**3 - .25*v*(1-v)**2;
  return [sign*pose[0],height,...pose.slice(2)];
}
function foot(sign) {
  const ankle = t => step(t,sign).slice(0,3);
  return {
    mode:'free', frame:'world', ankle,
    pole:t => {
      const p = ankle(t), out = mix(.085,.27,clip((-p[2]-.12)/.318));
      return add(p,[sign*out,0,1]);
    },
    rot:[[[1,0,0],t => step(t,sign)[3]],[[0,1,0],sign*turn]],
  };
}

// The hand opposite the catching foot swings forwards. Rotate the elbow
// target with the shoulder and keep the fingers following the forearm.
const swing = curve([[0,52],[12,45],[26,-25],[36,-31],[52,-25],[60,-25]]);
function hand(sign) {
  function arm(t) {
    const a = (sign===direction(t) ? swing(t) : 27-swing(t))*DEG;
    const b = 15*DEG, dir = [sign*Math.sin(b),-Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a)];
    const shoulder = bodyX(pelvis(t),hips(lean(t))).shoulder(sign===1?'left':'right');
    const wrist = add(shoulder,mul(dir,.415)), pole = add(shoulder,[sign*.12,-Math.sin(a),-Math.cos(a)]);
    return {wrist,pole,finger:nrm(sub(wrist,midJoint(shoulder,wrist,UA,FA,pole)))};
  }
  return {
    mode:'free', frame:'world', wrist:t=>arm(t).wrist, pole:t=>arm(t).pole,
    finger:t=>arm(t).finger, normal:[-sign,0,0], relax:0,
  };
}
const motion = build(8,{
  pelvis, hips:hips(lean), hands:{left:hand(1),right:hand(-1)}, feet:{left:foot(1),right:foot(-1)},
  constraints:[], solve:{vars:[],reg:{}},
},{flight:t=>flight(t)/.1962,hingeL:t=>step(t,1)[4],hingeR:t=>step(t,-1)[4]});

export default {
  ...old, id:'h-skater-bound-r2', revisionOf:old.id, alignBendPlanes:true,
  timeline:{duration:8,tracks:motion.tracks}, pose:{base:motion.base,deltas:motion.deltas},
  v6:{forefoot:{left:'hingeL',right:'hingeR'}}, reviewed:false, releaseEligible:false,
};
