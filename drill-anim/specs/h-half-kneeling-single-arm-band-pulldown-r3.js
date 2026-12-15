import old from './h-half-kneeling-single-arm-band-pulldown-r2.js';

const spec = structuredClone(old);
spec.id = 'h-half-kneeling-single-arm-band-pulldown-r3';
spec.revisionOf = old.id;
const Z = 0.065, X = -.081543;
// Same support as h-db-half-kneeling-press-r3, facing +Z.
const {base} = spec.pose;
base.pelvis = [0, .50438698, Z];
base.feet = {
  right: {mode:'free', frame:'world', ankle:[X,.08405,Z + .44250], rot:[[[1,0,0],0]], pole:[X,.25,.96]},
  left: {mode:'free', frame:'world', ankle:[-X,.03815,Z - .421176], rot:[[[1,0,0],158.28]], pole:[-X,.25,.96]},
};
base.constraints = [];
base.solve = {vars:[], reg:{}};

// Rest the palm against the lateral hip, with the fingers pointing
// down and forward. Leave every right-hand key and band attachment intact.
base.hands.left = {
  mode:'free', frame:'world', wrist:[.1736,.585,0],
  normal:[-1,0,0], finger:[.04,-.87,.60], pole:[.457,.67,-.23],
};
export default spec;
