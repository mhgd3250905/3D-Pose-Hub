import base from './h-floor-nordic-hand-reset-gc2.js';

const spec = structuredClone(base);
spec.id = 'h-floor-nordic-hand-reset-vision1';
spec.revisionOf = base.id;

// The rear of the low four-legged bench meets the wall. A padded rail
// projects below its front apron; its underside meets both raised heels.
// The two wall brackets connect the bench frame to its fixed support.
const wallZ = -0.68;
const rollerZ = -0.380;
const radius = 0.046;
const rollerY = 0.1373 + radius;
const bracketFront = rollerZ + 0.015;
spec.props = [
  spec.props.find(prop => prop.type === 'mat'),
  { type: 'wall', at: [0, 0, wallZ], size: [0.73, 0.48, 0.065], base: '#bdc7c7' },
  { type: 'chair', at: [0, 0, -0.5275], width: 0.56, depth: 0.305,
    height: 0.324, back: 0, colour: '#72645a', padColour: '#827972' },
  ...[-0.239, 0.239].flatMap(x => [
    { type: 'wall', at: [x, rollerY - 0.07, wallZ + 0.014],
      size: [0.084, 0.14, 0.014], base: '#788789' },
    { type: 'wall', at: [x, rollerY - 0.020, bracketFront],
      size: [0.032, 0.040, bracketFront - (wallZ + 0.014)], base: '#657276' },
  ]),
  { type: 'foamRoller', at: [0, rollerY, rollerZ], r: radius,
    length: 0.49, colour: '#567c83' },
];
export default spec;
