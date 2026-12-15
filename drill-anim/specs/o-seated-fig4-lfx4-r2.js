import source from './o-seated-fig4-lfx4.js';
import original from './o-seated-fig4.js';
const s = structuredClone(source);
s.id = source.id + '-r2';
s.revisionOf = source.id;
s.props[0].seatY = .423;
s.timeline = structuredClone(original.timeline);
s.pose = structuredClone(original.pose);
const {base,deltas:{open}} = s.pose;
delete open.hands;
open.hips.rot[0][1] = 21;
open.chest.waist[0][1] = 3;
base.feet.right = {...base.feet.right, ankle:[.065,.612,.37],
  rot:[[[-.0596,.1773,.9823],90.6375]], thighTwist:138.66,kneeTwist:-11.75};
Object.assign(base.feet.left,{pole:[.084,.499,.425], thighTwist:4.565,kneeTwist:-.126});
open.feet = {left:{thighTwist:4.39,kneeTwist:-1.07},right:{thighTwist:161.62,kneeTwist:-31.7}};
base.hands = {
  left:{mode:'free', frame:'world', wrist:[.14,.697,.328],elbowTwist:67,finger:[-.9,-.22,.4],normal:[0,-1,0],pole:[.65,.85,.2]},
  right:{mode:'free', frame:'world', wrist:[-.325,.771,.26],elbowTwist:-64,finger:[.42,-.57,.7],normal:[0,-1,0],pole:[-.65,.85,.2]}
};
export default s;
