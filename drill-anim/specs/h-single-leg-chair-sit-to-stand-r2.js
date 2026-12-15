// Left-foot chair rise. The free heel and both hands stay clear of the floor and seat.
import { build, keys, sg } from './_home-armfix-r1.mjs';
import { REST, UA, FA, add, sub, mul, nrm, cross, rotV, bodyX, reach } from './_fb4a-body.mjs';

const duration = 8, X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
// One second ready, two to come up, one standing, three back to sitting,
// and one to settle. Lead with a hip hinge before the seat unloads.
const rise = keys([[0,0],[1.65,0],[3,1],[4,1],[6.1,0]],duration);
const lean = keys([[0,0],[1,0],[1.65,1],[1.95,1],[3,0],[4,0],[5.65,1],[6.1,1],[7,0]],duration);
const shift = keys([[0,0],[1,0],[1.95,1],[5.65,1],[7,0]],duration);
const hinge = t => 3 + 26*lean(t);
const hips = t => ({up:Y,front:Z,rot:[[X,hinge(t)]]});
const pelvis = t => {
  const r = rise(t), u = lean(t);
  // The contact point rolls along the seat during the initial hinge.
  const seated = .588 - .001*u - .00308*u*u;
  return [.044 + .030*shift(t), seated + (.955-seated)*r, .032+.052*u*(1-r)+.264*r];
};
const hip = (s,t) => add(pelvis(t),rotV(sub(REST.hip(s),REST.pelvis),X,hinge(t)));
const balance = t => -6*shift(t);
const shoulder = (s,t) => bodyX(pelvis(t),hips(t),[[Z,balance(t)]]).shoulder(s);
const finger = (s,t) => nrm([.10*sg(s),-.24*(1-lean(t))*(1-rise(t)),1]);
const hand = s => ({
  mode:'free',frame:'world',
  wrist:t=>add(shoulder(s,t),mul(finger(s,t),reach(UA,FA,171))),
  finger:t=>finger(s,t),normal:[0,-1,0],pole:t=>add(shoulder(s,t),[.35*sg(s),-.13,0]),
});

// The support ankle stays fixed. Keep the knee close to that shoe's
// centreline and let the raised foot rotate with its shin.
const support = [.126,.08422,.308];
const free = t => [-.065+.060*shift(t), .144+.057*rise(t), .679+.038*lean(t)*(1-rise(t))-.125*rise(t)];
const pole = (s,t,A,x) => {
  const h = hip(s,t);
  return add(h,add(nrm(cross(sub(A,h),X)),[x,0,0]));
};
const motion = build(duration,{
  pelvis,hips:{up:Y,front:Z,rot:[[X,hinge]]},
  chest:{waist:[[Z,balance]]},
  hands:{left:hand('left'),right:hand('right')},
  feet:{
    left:{mode:'free',frame:'world',ankle:support,rot:[[X,0]],
      pole:t=>pole('left',t,support,-(.05 + .075*rise(t)**4)*shift(t))},
    right:{mode:'free',frame:'world',ankle:free,rot:[[X,t=>-36+30*rise(t)]],
      pole:t=>pole('right',t,free(t),0)},
  },
  constraints:[],solve:{vars:[],reg:{}},
},{effort:t=>.7*lean(t)+.3*rise(t)});

export default {
  id:'h-single-leg-chair-sit-to-stand-r2',revisionOf:'h-single-leg-chair-sit-to-stand',
  name:'单腿椅子坐站',nameEn:'Single-Leg Chair Sit-to-Stand',
  modelProfile:'training-human-v2plus',alignClavicles:false,alignBendPlanes:true,
  fps:30,size:1080,breath:0,
  pose:{base:motion.base,deltas:motion.deltas},timeline:{duration,tracks:motion.tracks},
  // The 43 cm seat supports the hips without cutting into the thighs.
  props:[{type:'chair',at:[.025,0,-.055],yaw:0,height:.43,width:.48,depth:.43}],
  highlight:{groups:['quadriceps','glute-max','hip-abductors'],side:'left',pulseTrack:'effort',pulseBase:.3},
  camera:{dir:[.55,.19,1],fit:['head','leftPalm','rightPalm','leftKnee','rightKnee','leftToe','rightToe','pelvis'],
    pad:.20,k:1,at:2.1,drift:0,fitTimeline:true},
  frame:{mode:'fit',width:770,cx:512,cy:512},stillAt:2.1,keyFrames:[0,1,1.65,2.1,3,4,5.65,6.1,7],
  shadow:{joints:['pelvis','leftToe','rightToe'],blobs:[],bands:[]},
  qa:{pins:[{c:'footL',when:'always'}],straight:[],allowContact:[]},
  reviewed:false,releaseEligible:false,
};
