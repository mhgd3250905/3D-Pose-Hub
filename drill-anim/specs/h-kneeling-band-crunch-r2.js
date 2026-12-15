// Keep the door anchor and the two original grips. Aim both fists
// along the forearms and share pronation above the wrist.
import source,{state,uOf,kneeOf,handRest} from './h-kneeling-band-crunch.js';
import {build,sg,sub,add} from '../lib/home-anim.mjs';
import {SH} from './_fb3h-body.mjs';
const {duration}=source.timeline;
const hand=s=>({...source.pose.base.hands[s],...handRest(s),
  finger:[-sg(s)*.08,.42,-.9],elbowTwist:sg(s)*68,upperArmTwist:sg(s)*32});
const foot=s=>{
  const k=kneeOf(s),y=.03815;
  return {mode:'free',frame:'world',ankle:[k[0]-Math.sqrt(SH**2-(y-k[1]+.014)**2),y,k[2]],
    rot:[[[1,0,0],158.28],[[0,1,0],90]],pole:add(k,[.5,-.25,0])};
};
const p=build(duration,{...source.pose.base,
  pelvis:t=>sub(state(uOf(t)).P,[0,.014,0]),
  hips:{...source.pose.base.hips,rot:[[[0,0,1],t=>-state(uOf(t)).th]]},
  chest:{waist:[[[0,0,1],t=>-state(uOf(t)).curl]]},
  hands:{left:hand('left'),right:hand('right')},feet:{left:foot('left'),right:foot('right')}
},{crunch:uOf});
export default {...source,id:'h-kneeling-band-crunch-r2',revisionOf:source.id,
  pose:{base:p.base,deltas:p.deltas},timeline:{duration,tracks:p.tracks}};
