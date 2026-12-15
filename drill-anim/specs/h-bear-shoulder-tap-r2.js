import old from './h-bear-shoulder-tap.js';
import {bearAt,bearMotion} from './h-bear-plank-r5.js';
import {DEG} from '../lib/home-anim.mjs';
import {UA,FA,bodyX,reach,sub,add,mul,lerp,slerpV,rotV} from './_fb4a-body.mjs';

const base=bearAt(0,.137);
const {tapR,tapL}=old.timeline.tracks;
const H=bodyX(base.pelvis,{up:[1,0,0],front:[0,-1,0],rot:[[[0,0,1],base.tilt]]});
function pose(t){
  const i=Math.round(t*30)%tapR.length, data={...base};
  for(const [side,g,a] of [['right',1,tapR[i][1]],['left',-1,tapL[i][1]]]){
    const shoulder=H.shoulder(side),ground=[0,.02978,g*.208];
    const target=[base.sx+.0618,base.sy-.105,-g*.093];
    const start=sub(ground,shoulder),end=sub(target,shoulder);
    const alpha=Math.acos((UA*UA+FA*FA-Math.hypot(...end)**2)/(2*UA*FA))/DEG;
    const wrist=a===0?ground:add(shoulder,mul(slerpV(start,end,a),
      reach(UA,FA,lerp(175,alpha,a)-23*Math.sin(a*Math.PI))));
    const pole=add(shoulder,[-.5+.41*a,-.4*a,g*.38*(1-a)]);
    const spin=v=>rotV(rotV(rotV(v,[1,0,0],g*180*a),[0,1,0],g*70*a),[0,0,1],48*a*a);
    const finger=spin([1,g===1?-.004:0,g*.12*(1-a)]),normal=spin([0,-1,0]);
    data[side]={wrist,pole,finger,normal,twist:-g*(30+20*a-95*a*a+3*Math.sin(2*Math.PI*a))};
  }
  return data;
}
function hand(g,at){
  const field=k=>t=>at(t)[g===1?'right':'left'][k];
  return {mode:'free',frame:'world',wrist:field('wrist'),finger:field('finger'),
    normal:field('normal'),pole:field('pole'),elbowTwist:field('twist'),relax:0};
}
export default bearMotion(old,'h-bear-shoulder-tap-r2',{tapR,tapL},pose,hand);
