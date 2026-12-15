import original from './h-wall-neck-bridge-hold.js';
const s=structuredClone(original);
s.id='h-wall-neck-bridge-hold-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Stack the forearms at separate heights across the chest.
const {left,right}=s.pose.base.hands;
Object.assign(left,{palmAt:[-.116,1.195,.143],finger:[-1,-.07,-.15],normal:[0,-.4,-1],poleUp:[.185,1.084,.230]});
Object.assign(right,{palmAt:[.120,1.337,.115],finger:[1,.27,-.2],normal:[0,-.4,-1],poleUp:[-.19,1.245,.26]});
left.elbowTwist=-26;
right.elbowTwist=52.6;
// A 25 mm pad leaves 0.47 mm clearance behind the head at full lean.
s.props[0].at[2]=-.459;
s.props[1].at[2]=-.4465;
export default s;
