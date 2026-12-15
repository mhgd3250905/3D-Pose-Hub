import original from './h-towel-overhead-side-bend.js';
const s=structuredClone(original);
s.id='h-towel-overhead-side-bend-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {arm,CAL} from './h-towel-overhead-side-bend.js';

// Hold close to the ears. Keep both grip bores collinear with the
// taut towel in chest space while the upper body bends as a unit.
for(const side of ['left','right']){
  const g=side==='left'?1:-1;
  const {W,pole}=arm(side,{...CAL,ABD:11,AZ:.04});
  const a=.14,c=Math.cos(a),b=Math.sin(a);
  const orient=([x,y,z])=>[-g*z,g*x*c+y*b,g*x*b-y*c];
  Object.assign(s.pose.base.hands[side],{
    wrist:W,poleUp:pole,upperArmTwist:-6.72*g,elbowTwist:-94.9*g,
    finger:orient([g*.98253144,.05483374,.17783482]),
    normal:orient([g*.06068526,-.99777448,-.02762938]),
  });
}
export default s;
