// Standard push-up. Elbow angle alone left a 16 cm chest gap on the R3 body.
// Move both planted palms 5 cm towards the ribs before the rep, keeping the
// original width, straight trunk, toe roll, tempo and oblique elbow paths.
import { floorPushup } from './_floor-pushup-r1.mjs';

const exercise = floorPushup({
  id: 'h-standard-pushup-r2', name: '标准俯卧撑', nameEn: 'Standard Push-Up',
  bottomAngle: 61,
});
for (const hand of Object.values(exercise.pose.base.hands)) hand.at[0] = 0.05;
export default exercise;
