// V6 R3. Use the same palm targets throughout. The shoulder offset is
// included in the arm-length solve, with the knees in their bend planes.
import source from './t-tuck-planche-r6.js';
import {floorDrill} from './_thomas-armfix-r1.mjs';

const T = 8, rad = Math.PI / 180;
// The exercise is the airborne hold. Centre the hips, bring the knees
// under the chest and lean over the palms without lowering the feet.
const leg = g => ({rel:[g*.010,-.175,-.117], pf:32, kneeUp:[0,-.6,1]});
const handAngle = 65*rad;
const hand = g => ({
  mode:'free', frame:'world', wrist:[g*.22,.02978,0], relax:0,
  finger:[g*Math.sin(handAngle),g>0 ? 0 : -.005,Math.cos(handAngle)], normal:[0,-1,0],
  poleUp:[g*.5,.2,-1], upperArmTwist:-10*g, elbowTwist:-27*g,
});
const motion = floorDrill({
  T, camera:source.camera, alignBendPlanes:true,
  handsDesc:{left:hand(1), right:hand(-1)},
  fn:() => ({
    pitch:78, waist:5, py:.407, pw:2, pz:-.21, pzw:.3, shift:.021, elbow:177.5,
    legs:{left:leg(1),right:leg(-1)},
  }),
  solve:{vars:['py','pz'],reg:{py:.1,pz:.05},iters:80},
  extra:() => ({'constraints.0.weight':20,'constraints.1.weight':20,'shoulders.shift.2':.024}),
  tags:{up:() => 1},
});
export default {
  ...source, id:'t-tuck-planche-r7', revisionOf:source.id,
  pose:motion.pose, timeline:motion.timeline, alignBendPlanes:true, solveShoulders:true,
  v5:{...source.v5,scapulaShift:true}, reviewed:false, userAccepted:false, releaseEligible:false,
};
