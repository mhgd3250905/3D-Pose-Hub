// The lfx1 support elbow was 71 mm from the shoulder's vertical line.
// Transfer support back to the forearm, shin and outside of the lower foot.
// Keep the eight-second hold, torso orientation, hand twist and trailing toes.
import original from './h-short-side-plank-lfx1.js';

const spec = structuredClone(original);
spec.id = 'h-short-side-plank-lfx2';
const { pelvis, hands, feet } = spec.pose.base;
pelvis[1] += .005;
hands.left.pole = [-.003408, .043190, -.021];
hands.left.palmAt = [-.003408, .004530, .274167];

// Ankle targets are in the hips frame. World knee poles keep the bent shins
// parallel behind the body. Roll both shoes together onto the lower edge.
for (const [side, ankle, pole] of [
  ['left', [.074151, .506525, -.376530], [-.832429, .053200, .032]],
  ['right', [-.047319, .502013, -.376274], [-.887820, .173000, .032]],
]) {
  const foot = feet[side];
  foot.ankle = ankle;
  delete foot.poleLow;
  foot.pole = pole;
  foot.rot.push([[1, 0, 0], 6]);
}

export default spec;
