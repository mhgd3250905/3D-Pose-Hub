import source from './t-seated-forearm-rotation.js';

const s=structuredClone(source);
s.id='t-seated-forearm-rotation-r2';
s.revisionOf=source.id;
// The wrist helpers distribute the turn while the elbow stays fixed.
const b=s.pose.base;
s.props[0].height=.4426;
Object.assign(b.hands.left, {
  wrist:[.185,.6176,.255],finger:[-.70,-.32,.68],normal:[-.18,-.97,-.18],upperArmTwist:24.05,elbowTwist:-74.96,
});
export default s;
