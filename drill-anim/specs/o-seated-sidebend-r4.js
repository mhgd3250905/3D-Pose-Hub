import source from './o-seated-sidebend-r3.js';
const s=structuredClone(source);
s.id='o-seated-sidebend-r4';
s.revisionOf=source.id;
const {hands,feet}=s.pose.base;
hands.right.finger=[.09,.975,.17];
hands.right.normal=[-1,0,0];
for (const [side,sign] of [['left',1],['right',-1]]) {
  Object.assign(feet[side],{thighTwist:.38*sign,kneeTwist:-4.92*sign});
}
s.props[0].height=.369;
export default s;
