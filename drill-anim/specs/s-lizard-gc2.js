// Both palms were floating ~21 mm above the yoga blocks. Raise and widen
// the pads, retaining the two planted palm targets and arm reach constraints.
import original from './s-lizard-gc1.js';

const spec = structuredClone(original);
spec.id = 's-lizard-gc2';
const [mat,left,right] = spec.props;
mat.at[0] = -.095;
mat.size[0] = .79;
for (const [block,height] of [[left,.1799],[right,.1807]]) {
  block.block = true;
  block.at[1] = height;
  block.size = [.15,.23,height];
}

// Bring the foot alongside the blocks. Keep the front knee outside the arm,
// orienting both leg segments with the actual bend plane as the hips descend.
const {base,deltas:{open}} = spec.pose;
Object.assign(base.feet.right,{
  at:[-.31,.44], heading:-25, pole:[-.63,.80,.62],
  thighTwist:73, kneeTwist:35,
});
open.feet = {right:{thighTwist:78.5,kneeTwist:36}};
base.feet.left.ankle[1] = .05065;
base.constraints[0].at[1] = .05455;
open.constraints[0].at[1] = .0527;
export default spec;
