import original from './h-wall-leg-swing-fb.js';
const s=structuredClone(original);
s.id='h-wall-leg-swing-fb-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Plant the left palm and let the free hand hang clear of the swinging leg.
const {left,right}=s.pose.base.hands;
Object.assign(left,{elbowTwist:64.7,wrist:[.669,1.304,.02],poleUp:[.36,1.07,-.17]});
Object.assign(right,{elbowTwist:26.4,wrist:[-.267,.92,.042],finger:[-.08,-1,.45],normal:[1,0,.12],poleUp:[-.25,1.1,-.06]});
s.props[0].at[0]=.699;
export default s;
