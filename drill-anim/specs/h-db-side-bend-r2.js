import source,{bendOf,arm} from './h-db-side-bend.js';
import {build,REST} from './_home-armfix-r1.mjs';
import {add,sub,rotV} from './_fb3h-body.mjs';

// Reduce abduction on the loaded side as the shoulder moves outwards.
// Let the dumbbell descend alongside the thigh without swinging away.
const s=structuredClone(source);
s.id='h-db-side-bend-r2';
s.revisionOf=source.id;
s.alignBendPlanes=true;
const pose=s.pose.base;
pose.chest.waist[0][1]=t=>20*bendOf(t);
for(const side of ['left','right']){
  const right=side==='right',h=pose.hands[side],S=REST.shoulder(side);
  for(const [key,k] of Object.entries({wrist:'W',poleUp:'pole',finger:'finger',normal:'normal'})){
    h[key]=t=>{
      const p=arm(side,t,right)[k];
      if(!right)return p;
      const point=k==='W'||k==='pole';
      const v=rotV(point?sub(p,S):p,[0,0,1],3+9*bendOf(t));
      return point?add(v,S):v;
    };
  }
  h.elbowTwist=right?23.5:-23.5;
}
const {base,deltas,tracks}=build(10,pose,{bend:bendOf});
s.pose={base,deltas};
s.timeline.tracks=tracks;
export default s;
