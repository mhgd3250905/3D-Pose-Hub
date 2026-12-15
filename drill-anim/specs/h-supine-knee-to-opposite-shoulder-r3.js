// The right hip flexes and adducts. The palms follow the upper shin from both sides.
import {build,keys,TH,SH,lerp} from './_home-armfix-r1.mjs';

const duration=10, rad=Math.PI/180;
const stretch=keys([[0,0],[0.5,0],[2.5,1],[7.5,1],[9.5,0]],duration);
const flex=t=>118+12*stretch(t), adduct=t=>4+27*stretch(t);
const shinAngle=t=>flex(t)-(135+12*stretch(t));
const hip=[-0.04759,0.10847,-0.08154];
function segment(point,length,angle,t){
  const phi=angle*rad, roll=adduct(t)*rad;
  return [point[0]-length*Math.cos(phi), point[1]+length*Math.sin(phi)*Math.cos(roll), point[2]+length*Math.sin(phi)*Math.sin(roll)];
}
const knee=t=>segment(hip,TH,flex(t),t);
const ankle=t=>segment(knee(t),SH,shinAngle(t),t);
const palm=(side,t)=>{
  const centre=lerp(knee(t),ankle(t),0.13), sign=side==='left'?1:-1;
  const p=stretch(t);
  const offset=side==='left'?0.0925-0.005*p+0.0014*Math.sin(Math.PI*p)**4:0.0976+0.038*p+0.011*p*(1-p);
  return [centre[0]-0.005,centre[1]+0.010,centre[2]+sign*offset];
};
const hands={};
for(const side of ['left','right']){
  const sign=side==='left'?1:-1;
  hands[side]={mode:'free',frame:'world',palmAt:t=>palm(side,t),finger:[-0.54,0.84,-sign*0.28],normal:[0.01,-0.20,-sign*0.98],pole:[0.33,0.075,sign*0.56],elbowTwist:side==='left'?-78:77,relax:0};
}
const motion=build(duration,{
  pelvis:[0,0.1198,0],hips:{up:[1,0,0],front:[0,1,0]},hands,
  feet:{
    left:{mode:'floor',at:[-0.872,0.096],heading:-90,pitch:-79,lift:0.0005,pole:[-0.41,0.50,0.103]},
    right:{mode:'free',frame:'world',ankle,pole:knee,rot:[[[0,1,0],-90],[[0,0,1],t=>-90-shinAngle(t)],[[1,0,0],adduct]]},
  },constraints:[],solve:{vars:[],reg:{}},
},{stretch});

const s = {
  revisionOf:'h-supine-knee-to-opposite-shoulder',alignBendPlanes:true,name:'仰卧屈膝斜抱臀部拉伸',nameEn:'Supine Knee-to-Opposite-Shoulder Glute Stretch',
  modelProfile:'training-human-v2plus',v2plus:{outfit:'compression',torso:'base',limbs:'base',hands:'base',skin:'realistic'},
  alignClavicles:false,fps:30,size:1080,timeline:{duration,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
  highlight:{groups:['glute-max'],side:'right',pulseTrack:'stretch',pulseBase:0.30},
  camera:{dir:[-0.46,0.85,-0.82],fit:['head','rightKnee','leftKnee','rightToe','leftToe','leftPalm','rightPalm','pelvis'],pad:0.13,k:1,drift:0,at:5},
  frame:{mode:'fit',width:820,cx:512,cy:520},props:[{type:'mat',at:[-0.08,0,0],size:[1.90,0.79,0.006]},{type:'mat',at:[0.66,0.027,0],size:[0.24,0.25,0.027]}],
  keyFrames:[0.3,1.5,5,8.5],stillAt:5,qa:{pins:[],jointPins:[{j:'pelvis'},{j:'leftAnkle'}],allowContact:['handL|shinR','handR|shinR']},
};
s.id='h-supine-knee-to-opposite-shoulder-r3';
export default s;
