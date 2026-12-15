// V6 R3. Use the same palm targets throughout. The shoulder offset is
// included in the arm-length solve, with the knees in their bend planes.
import source from './t-straddle-planche.js';
import {floorDrill,curve,reach} from './_thomas-armfix-r1.mjs';

const T = 8, rad = Math.PI / 180;
// Open to 100 degrees in 1.4 s, hold for 5 s, then close over 1.6 s.
// Use a horizontal hip-to-ankle chord, with the knees facing down.
const open = curve([[0,0],[1.4,1],[6.4,1],[8,0]],T);
const length = reach(178);
const leg = (g,a) => ({
  rel:[g*length*Math.sin(a),0,-length*Math.cos(a)], pf:32, kneeUp:[0,-1,0],
});
const handAngle = 78*rad;
const hand = g => ({
  mode:'free', frame:'world', wrist:[g*.20,.02978,0], relax:0,
  finger:[g*Math.sin(handAngle),g>0 ? 0 : -.005,Math.cos(handAngle)], normal:[0,-1,0],
  poleUp:[g*.5,.2,-1], upperArmTwist:-17*g, elbowTwist:-59*g,
});
const motion = floorDrill({
  T, camera:source.camera, alignBendPlanes:true,
  handsDesc:{left:hand(1), right:hand(-1)},
  fn:t => {
    const u = open(t), a = (20+30*u)*rad;
    return {
      pitch:85, waist:5, py:.318+.047*u, pw:2, pz:-.060-.041*u, pzw:.3,
      shift:.010, elbow:177.5, legs:{left:leg(1,a),right:leg(-1,a)},
    };
  },
  solve:{vars:['py','pz'],reg:{py:.1,pz:.05},iters:80},
  extra:() => ({'constraints.0.weight':20,'constraints.1.weight':20,'shoulders.shift.2':.020}),
  tags:{up:open},
});
export default {
  ...source, id:'t-straddle-planche-r2', revisionOf:source.id,
  pose:motion.pose, timeline:motion.timeline, alignBendPlanes:true, solveShoulders:true,
  v5:{...source.v5,scapulaShift:true}, reviewed:false, userAccepted:false, releaseEligible:false,
};
