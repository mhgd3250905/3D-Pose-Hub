import original from './t-pike-hold.js';
import elevated from './t-elevated-pike-hold-r2.js';

const spec = structuredClone(original);
spec.id = 't-pike-hold-r2';
spec.revisionOf = original.id;
spec.solveShoulders = true;
const {base} = spec.pose;
// Keep the upper arms beside the ears after lowering the ankles onto hinged toes.
base.constraints.find(c => c.joint === 'shoulderCenter').value = .245;
base.hands = structuredClone(elevated.pose.base.hands);
for (const [side,sign] of [['left',1],['right',-1]]) {
  base.hands[side].wrist[2] = sign*.188;
  base.feet[side] = {
    mode:'free', frame:'world', ankle:[.95,.1658,.10*sign],
    rot:[[[1,0,0],42],[[0,1,0],-90]], pole:[.45,.16,sign*.085],
  };
}
spec.timeline.tracks.hinge = [[0,-42]];
spec.v6 = {forefoot:{left:'hinge',right:'hinge'}};
export default spec;
