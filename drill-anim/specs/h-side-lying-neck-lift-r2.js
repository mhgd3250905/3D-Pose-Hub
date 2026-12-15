import source from './h-side-lying-neck-lift.js';
const s=structuredClone(source), {pelvis,feet,hands}=s.pose.base;
s.id='h-side-lying-neck-lift-r2';
s.revisionOf=source.id;
pelvis[1]=.172;
feet.left.ankle=[-.859,.082,-.0082];
feet.right.ankle=[-.884,.1989,-.0082];
Object.assign(hands.left,{wrist:[.392,.032,.4176],pole:[.302,.047,.208],
  finger:[.395,0,.919],upperArmTwist:-44,elbowTwist:11});
Object.assign(hands.right,{upperArmTwist:-21,elbowTwist:20});
s.props[0]={...s.props[0],size:[1.92,.84,.006],at:[-.16,0,.215]};
s.props[1].at[1]=s.props[1].r=.0657;
export default s;
