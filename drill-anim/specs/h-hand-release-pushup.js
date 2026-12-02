import { keys } from '../lib/home-anim.mjs';
import { exercise, foot, hand, mat } from './_pushup-advanced-r1.mjs';

// The chest takes the load at the bottom. The torso and toes hold their pose
// through release and replant, so the palms move independently of the chest.
const lower = keys([[0,0],[0.28,0],[1.4,1],[2.46,1],[3.70,0]],4);
const release = keys([[0,0],[1.52,0],[1.82,1],[2.06,1],[2.35,0]],4);
function releaseHand(sign) {
  const support = {...hand(sign,0.243),at:[0.183,sign * 0.243]};
  return {
    plant:support, w:release, relax:0,
    free:{mode:'free',frame:'world',relativeToPlant:true,wrist:[0.014,0.067,sign * 0.012],
      finger:[-1,0,sign * 0.12],normal:[0,-1,0],poleUp:support.poleUp},
  };
}
const descriptor = {
  pelvis:[0.42,0.33,0],hips:{up:[-1,0,0],front:[0,-1,0],rot:[[[0,0,1],-11]]},
  // A slight upper-back extension lets the sternum rest while the face clears the mat.
  chest:{waist:[[[0,0,1],t => -5 * lower(t)]]},
  hands:{left:releaseHand(1),right:releaseHand(-1)},feet:{left:foot(1),right:foot(-1)},
  constraints:[
    {type:'reach',limb:'leftLeg',angle:177.5,weight:2},
    {type:'reach',limb:'rightLeg',angle:177.5,weight:2},
    {type:'legAlign',limb:'leftLeg',flex:0,weight:1},
    {type:'legAlign',limb:'rightLeg',flex:0,weight:1},
    {type:'point',frame:'chest',at:[0,1.29,0.150],axis:[0,1,0],
      value:t => 0.304 - 0.2965 * lower(t),weight:5},
  ],
  solve:{vars:['px','py','h0'],reg:{px:0.3,py:0.3,h0:0.005}},
};
const spec = exercise({
  id:'h-hand-release-pushup',name:'离手俯卧撑',nameEn:'Hand-Release Push-Up',
  descriptor,camera:[-0.30,0.15,1],props:[mat()],tracks:{down:lower,release},
  peaks:[0.12,1.43,1.95,2.4,3.7],
});
spec.v5 = {headFlexDeg:-10};
export default spec;
