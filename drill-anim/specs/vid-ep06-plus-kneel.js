// vid-ep06-plus-kneel (EP.06 N3, beginner): kneeling plank, elbows locked, only the blades move (+-5 cm); r2: the push-away end
// also domes the upper back (arch: extra protraction + trunk rotation, gaze ahead). See _ep06-serratus.mjs.
import { plusKneel } from './_ep06-serratus.mjs';
export default plusKneel({ id: 'vid-ep06-plus-kneel', name: '跪姿俯卧撑+（入门）', nameEn: 'Kneeling Push-Up Plus', shiftPlus: [0, 0, 0.05],
  arch: { shift: 0.04, bodyDeg: -32, headDeg: -22 } });
