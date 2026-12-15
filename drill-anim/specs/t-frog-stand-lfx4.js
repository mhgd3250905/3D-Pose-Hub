// Frog stand, V6 contact pass. Retain the original 8 s weight transfer,
// shoulder depression, elbow timing and camera. Replace the legacy V5 foot
// roll and ankle-lift correction with legs calibrated on the V6 surface.
import old from './t-frog-stand.js';
import { leg, legFields, scripted } from './_thomas-armfix-r1.mjs';

const s = structuredClone(old);
const { tracks } = s.timeline;
for (const key in tracks) {
  if (!key.startsWith('feet.')) continue;
  delete tracks[key];
  delete s.pose.deltas[key];
}

// As in tools/thomas-sup/frog-legs.py, solve against the hip and arm path.
// For V6 use the inner distal thigh surface against the upper arm, not
// the V5 capsule radii. Rows: lean + lift, hip-relative ankle, hip-relative
// knee pole (metres), foot pitch/yaw/roll (degrees). Mirror the left leg.
// During the lean each big toe pivots at x = +/-243 mm, z = -263 mm.
const path = [
  [0.0, 0.0494503, -0.1994618, 0.0083468, 0.281457, -0.009231, 0.2976297, 32.6031931, 53.0, 4.0],
  [0.0495156, 0.0528712, -0.2048315, 0.0034986, 0.2806648, -0.0175447, 0.2980037, 33.8748672, 53.0, 4.0],
  [0.1090843, 0.0571789, -0.2108838, -0.0026613, 0.2797117, -0.0273505, 0.2981611, 35.4475867, 53.0, 4.0],
  [0.1882551, 0.0633559, -0.2182628, -0.0112046, 0.2784449, -0.0397684, 0.297949, 37.6526535, 53.0, 4.0],
  [0.2830581, 0.0705893, -0.2267933, -0.0223979, 0.2769281, -0.05579, 0.2967912, 40.1686722, 53.0, 4.0],
  [0.3887395, 0.0792961, -0.2352913, -0.0351348, 0.2752372, -0.0725317, 0.2947378, 43.1161264, 53.0, 4.0],
  [0.5, 0.0886625, -0.2435771, -0.0488377, 0.273457, -0.08982, 0.2916168, 46.2036428, 53.0, 4.0],
  [0.6112605, 0.0979012, -0.2514715, -0.0627199, 0.2721219, -0.1067303, 0.2871324, 49.1788621, 53.0, 4.0],
  [0.7169419, 0.106411, -0.2587566, -0.0759173, 0.2708537, -0.12251, 0.2819863, 51.8682078, 53.0, 4.0],
  [0.8117449, 0.1134686, -0.2653007, -0.08789, 0.2697161, -0.1367536, 0.276475, 54.0674634, 53.0, 4.0],
  [0.8909157, 0.1193086, -0.2706625, -0.0976532, 0.268766, -0.1480095, 0.2715598, 55.8691961, 53.0, 4.0],
  [0.9504844, 0.1234853, -0.2747232, -0.1049799, 0.2680512, -0.1563503, 0.2675628, 57.148968, 53.0, 4.0],
  [1.0, 0.1268028, -0.2781774, -0.111061, 0.267457, -0.163211, 0.2640372, 58.1608486, 53.0, 4.0],
  [1.0954915, 0.1274029, -0.270531, -0.1137142, 0.2681254, -0.1629245, 0.2635357, 57.6916616, 56.4376941, 8.3926091],
  [1.3454915, 0.1295786, -0.2503562, -0.1202051, 0.2698754, -0.1621745, 0.2622087, 56.6472754, 65.4376941, 19.8926091],
  [1.6545085, 0.1334917, -0.2251216, -0.127306, 0.2720386, -0.1612475, 0.2605398, 55.7278551, 76.5623059, 34.1073909],
  [1.9045085, 0.1376711, -0.2044974, -0.1322869, 0.2737886, -0.1604975, 0.2591662, 55.290064, 85.5623059, 45.6073909],
  [2.0, 0.1395124, -0.1965797, -0.1340049, 0.274457, -0.160211, 0.2586359, 55.1963694, 89.0, 50.0],
];

function legsAt(t) {
  const i = Math.round(t * 30) % tracks.up.length;
  const u = tracks.up[i][1], phase = u + tracks.lift[i][1];
  const pitch = 78 + 27 * u;
  const k = path.findIndex(row => row[0] >= phase);
  const a = path[Math.max(0, k - 1)], b = path[k];
  const blend = k ? (phase - a[0]) / (b[0] - a[0]) : 0;
  const [,x,y,z,kx,ky,kz,pf,yaw,roll] = a.map((v,j) => v + (b[j] - v) * blend);
  const out = {};
  for (const [side, sign] of [['left',1], ['right',-1]]) {
    const l = leg(side, null, pitch, 0, 0, [sign*kx,ky,kz], [sign*x,y,z]);
    l.rot = [[[1,0,0], -pitch], [[0,0,1], sign*roll], [[1,0,0], pf], [[0,1,0], sign*yaw]];
    Object.assign(out, legFields(side, l));
  }
  return out;
}
for (const foot of Object.values(s.pose.base.feet)) foot.rot = [];
const plan = scripted(s.pose.base, legsAt, 8);
Object.assign(tracks, plan.tracks);
Object.assign(s.pose.deltas, plan.deltas);

// Fixed wrists. Pronation belongs in the forearms, not in the wrist seams.
for (const [side, sign] of [['left',1], ['right',-1]]) {
  const { poleUp } = s.pose.base.hands[side];
  s.pose.base.hands[side] = {
    mode:'free', frame:'world', wrist:[sign*.18,.02985,0], poleUp,
    finger:[sign*.12,sign === 1 ? 0 : -.004,1], normal:[0,-1,0], relax:0,
    elbowTwist:sign*66,
  };
}

export default {
  ...s, id:'t-frog-stand-lfx4', revisionOf:'t-frog-stand-lfx2', alignBendPlanes:true,
  reviewed:false, userAccepted:false, releaseEligible:false,
};
