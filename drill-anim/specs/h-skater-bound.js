import { armDir, armWrist, build, sg } from '../lib/home-anim.mjs';

const duration = 8, half = 2;
// Starting on the right foot, push left, catch with the left, absorb and
// balance. Reflect the same trajectory for the return bound.
const keys = [
  // frame, hip x/y/z, trunk lean, departure foot x/z/lift/pitch,
  // arrival foot x/z/lift/pitch, forward swing of the departure-side arm
  [ 0,-.295,.79,-.070,25, -.32,0,0,0,   -.15,-.25,.11,18,  50],
  [11,-.300,.74,-.090,33, -.32,0,0,0,   -.20,-.29,.14,23,  34],
  [24,-.145,.963,-.01,10, -.32,.017,0,13, .08,-.035,.13, 3, -24],
  [36, .145,.940,-.015,12, .03,-.15,.13,22,  .32,.011,0,8, -48],
  [44, .294,.752,-.080,31, .19,-.27,.14,22, .32,0,0,0, -30],
  [55, .295,.790,-.070,25, .15,-.25,.11,18, .32,0,0,0, -24],
  [60, .295,.790,-.070,25, .15,-.25,.11,18, .32,0,0,0, -24],
];
// During flight horizontal hip travel stays linear. Ease other joins so a
// planted foot stays planted while the free foot gathers behind the body.
function channel(f, col) {
  const i = keys.findIndex((_,i) => i+1<keys.length && f<=keys[i+1][0]);
  const a=keys[i], b=keys[i+1], u=(f-a[0])/(b[0]-a[0]);
  let blend = (1-Math.cos(Math.PI*u))/2;
  if (col === 1 && a[0] === 11) blend = u*u;
  if (col === 1 && a[0] === 24) blend = u;
  if (col === 1 && a[0] === 36) blend = u*(1.3 + u*(0.4-0.7*u));
  return a[col]+(b[col]-a[col])*blend;
}
function phase(t) {
  const n = Math.floor(t / half), f = (t % half)*30;
  const elapsed = (f-24)/30;
  const flight = f>24 && f<36 ? 0.5*9.81*elapsed*(0.4-elapsed) : 0;
  return {f,mirror:n%2 ? -1 : 1,flight};
}
function foot(side) {
  const values = t => {
    const {f,mirror,flight}=phase(t);
    const i=sg(side)===mirror ? 9 : 5;
    return [mirror*channel(f,i),channel(f,i+1),channel(f,i+2)+flight,channel(f,i+3)];
  };
  return {mode:'floor',at:t=>values(t).slice(0,2),lift:t=>values(t)[2],pitch:t=>values(t)[3],
    heading:sg(side)*3,pole:t=>[values(t)[0],.64,.8]};
}
function hand(side) {
  const swing=t=>{
    const {f,mirror}=phase(t), drive=channel(f,13);
    // Contralateral arm reaches forward as the landing hip settles.
    return (sg(side)===mirror ? 26-drive : drive)+channel(f,4);
  };
  return {mode:'free',frame:'chest',wrist:t=>armWrist(side,swing(t),14,.415),
    finger:t=>armDir(side,swing(t),14),normal:[-sg(side),0,0],poleUp:[sg(side)*.52,1.11,-.14]};
}
const motion=build(duration,{
  pelvis:t=>{const {f,mirror,flight}=phase(t);return [mirror*channel(f,1),channel(f,2)+flight,channel(f,3)];},
  hips:{up:[0,1,0],front:[0,0,1],rot:[[[1,0,0],t=>channel(phase(t).f,4)]]},
  hands:{left:hand('left'),right:hand('right')}, feet:{left:foot('left'),right:foot('right')},
  constraints:[],solve:{vars:[],reg:{}},
},{flight:t=>phase(t).flight/.1962});
export default {
  id:'h-skater-bound',name:'滑冰侧跳',nameEn:'Skater Bound',
  modelProfile:'training-human-v2plus',alignClavicles:false,fps:30,size:1080,
  timeline:{duration,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
  props:[],highlight:{groups:['glute-max','quadriceps','hip-abductors'],side:'both',pulseTrack:'flight'},
  camera:{dir:[.32,.18,1],fit:['head','leftWrist','rightWrist','pelvis','leftKnee','rightKnee','leftToe','rightToe'],pad:.19,k:1,drift:0,at:1},
  frame:{mode:'fit',width:790,cx:512,cy:512},stillAt:1,keyFrames:[0,11/30,.8,1,1.2,44/30,2,3,104/30],
  shadow:{joints:['pelvis','leftToe','rightToe'],blobs:[],bands:[]},qa:{pins:[],straight:[],allowContact:[]},
};
