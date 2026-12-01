import { armDir, armWrist, build, keys, sg } from './_home-armfix-r1.mjs';

const duration=8, fps=30, step=.18, halfStance=.126;
const order=['right','left','right','left','left','right','left','right'];
const footX={left:halfStance,right:-halfStance}, shifts=[[0,0]], steps=[];
for (const [index,side] of order.entries()) {
  const planted=side==='left'?'right':'left';
  const from=12+index*30, to=from+12, direction=index<4?-1:1;
  // Shift over the stationary foot before unweighting the moving leg.
  const supported=footX[planted]-sg(planted)*.015;
  shifts.push([from/fps,supported],[to/fps,supported]);
  steps.push({side,from,to,direction});
  footX[side]+=direction*step;
  if(index===3) shifts.push([119/fps,(footX.left+footX.right)/2]);
}
const pelvisX=keys(shifts,duration);
function footAt(side,t) {
  let x=sg(side)*halfStance,clear=0;
  for(const s of steps) {
    if(s.side!==side) continue;
    const u=Math.max(0,Math.min(1,(t*fps-s.from)/(s.to-s.from)));
    x+=s.direction*step*(1-Math.cos(Math.PI*u))/2;
    clear+=.055*Math.sin(Math.PI*u)**2;
  }
  return [x,clear];
}
const foot=side=>({
  mode:'floor',at:t=>[footAt(side,t)[0],.0],lift:t=>footAt(side,t)[1],pitch:0,heading:sg(side)*4,
  pole:t=>[footAt(side,t)[0]+sg(side)*.02,.62,.95],
});
const hand=side=>({mode:'free',frame:'chest',wrist:armWrist(side,61,10,.395),finger:armDir(side,75,10),
  normal:[-sg(side),0,0],poleUp:[sg(side)*.42,.95,-.05]});
const motion=build(duration,{
  pelvis:t=>[pelvisX(t),.768,-.077],
  hips:{up:[0,1,0],front:[0,0,1],rot:[[[1,0,0],23]]},
  hands:{left:hand('left'),right:hand('right')},feet:{left:foot('left'),right:foot('right')},
  constraints:[],solve:{vars:[],reg:{}},
},{effort:t=>Math.max(footAt('left',t)[1],footAt('right',t)[1])/.055});
export default {
  id:'h-lateral-squat-walk',name:'半蹲侧向走',nameEn:'Lateral Squat Walk',
  modelProfile:'training-human-v2plus',alignClavicles:false,fps,size:1080,
  pose:{base:motion.base,deltas:motion.deltas},timeline:{duration,tracks:motion.tracks},
  props:[],highlight:{groups:['hip-abductors','glute-max','quadriceps'],side:'both',pulseTrack:'effort'},
  camera:{dir:[.24,.17,1],fit:['head','leftShoulder','rightShoulder','pelvis','leftKnee','rightKnee','leftToe','rightToe'],pad:.16,k:1,drift:0,at:.8},
  frame:{mode:'fit',width:790,cx:512,cy:512},keyFrames:[0,.6,.9,1.6,2.6,3.6,4,4.6,5.6,6.6,7.6],stillAt:.8,
  shadow:{joints:['pelvis','leftToe','rightToe'],blobs:[],bands:[]},qa:{pins:[],straight:[],allowContact:[]},
};
