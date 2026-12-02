import { depth, exercise, foot, hand, mat, plank } from './_pushup-advanced-r1.mjs';

const seat = 0.34;
const elbow = t => 176 - 89 * depth(t);
const descriptor = plank({
  hands:{left:hand(1),right:hand(-1)},
  feet:{left:foot(1,seat),right:foot(-1,seat)},
  elbows:{left:elbow,right:elbow},planted:{left:1,right:1},
  pelvis:[0.43,0.48,0],tilt:0,lead:t => -0.04 - 0.06 * depth(t),
});
export default exercise({
  id:'h-decline-pushup',name:'下斜俯卧撑（脚抬高）',nameEn:'Feet-Elevated Push-Up',
  descriptor,camera:[-0.12,0.21,1],
  props:[mat(),{type:'chair',at:[1.2,0,0],yaw:90,height:seat,width:0.50,depth:0.50,back:0}],
});
