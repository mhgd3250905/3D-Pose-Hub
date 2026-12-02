// Apply the R3 pose first. In a simultaneous large bend, roll and deviation,
// shift the palm heel towards the fingers and dorsum, then restore section volume.
import {createCandidateDriver as createR3Driver} from '../../round3/r3/runtime.mjs';

// Midpoints of transverse bind-space extents at the 17 wrist stations, in metres.
const centerlines = {
  leftForearm: [
    [-0.045823903477, 0.000882637296, -0.003299265239],
    [-0.039842368548, 0.000595265226, -0.002697558845],
    [-0.033887659609, 0.000127965063, -0.002570721372],
    [-0.027909717701, -0.001197156514, -0.002545082809],
    [-0.021922865588, -0.001856201818, -0.003013675928],
    [-0.015907913518, -0.002774721285, -0.003758381901],
    [-0.009854240807, -0.003470592043, -0.004254198532],
    [-0.003806113033, -0.003623906529, -0.004959286516],
    [0.002222139198, -0.0031991254, -0.005492257851],
    [0.008322280326, -0.002904944374, -0.006360344674],
    [0.0143470394, -0.002385567095, -0.006401867614],
    [0.020222017457, -0.002111891111, -0.004288457182],
    [0.026075227298, -0.001819351231, -0.002342848505],
    [0.031806392253, -0.002454554775, 0.000507312381],
    [0.037657188307, -0.003328750118, 0.001733183617],
    [0.04351009146, -0.003840589753, 0.00335373693],
    [0.049398476676, -0.004101533317, 0.004269401926],
  ],
  rightForearm: [
    [0.045825139748, 0.000581293965, -0.003728992712],
    [0.03985765312, 0.000642918429, -0.002556649665],
    [0.033894859148, 0.000286107681, -0.002453004647],
    [0.027911150586, -0.000773181153, -0.002269465645],
    [0.021926044212, -0.001946612699, -0.00289730864],
    [0.015908970033, -0.002817373775, -0.003445391962],
    [0.0098890338, -0.003713147103, -0.004326874612],
    [0.003864205959, -0.00415514188, -0.0048968598],
    [-0.00218833238, -0.004157763889, -0.00535687673],
    [-0.008256066995, -0.003265088884, -0.006347633572],
    [-0.014233724877, -0.002481557518, -0.006535109202],
    [-0.020186459573, -0.002111588659, -0.004229315583],
    [-0.02606224443, -0.001868699661, -0.00223466031],
    [-0.031805559927, -0.002451625328, 0.000556022255],
    [-0.037663270694, -0.003325619868, 0.001733446366],
    [-0.043515730805, -0.003834632457, 0.003354195682],
    [-0.049410205906, -0.004045925782, 0.00426986338],
  ],
};

function smoothstep(value, low, high) {
  const t = Math.max(0, Math.min(1, (value - low) / (high - low)));
  return t * t * (3 - 2 * t);
}

export function createCandidateDriver(THREE, root, rules) {
  const base = createR3Driver(THREE, root, rules);
  const chains = rules.chains.map(chain => ({
    forearm: root.getObjectByName(chain.source),
    hand: root.getObjectByName(chain.target),
    axis: new THREE.Vector3(...chain.axis).normalize(),
    active: false,
    helpers: chain.helpers.map(helper => {
      const [start, end] = chain.intervalM;
      const meters = start + (end - start) * helper.station;
      const center = new THREE.Vector3(...centerlines[chain.source][Math.round(helper.station * 16)]);
      const bone = root.getObjectByName(helper.name);
      return {bone, bind: bone.position.clone(), center, legacyHand: helper.legacyHand,
        centerWeight: smoothstep(meters, -.030, .002), weight: Math.sin(Math.PI * helper.station)};
    }),
  }));
  const forearmQ = new THREE.Quaternion();
  const handQ = new THREE.Quaternion();
  const twist = new THREE.Quaternion();
  const swing = new THREE.Quaternion();
  const offset = new THREE.Vector3();
  const approvedCenter = new THREE.Vector3();
  const posedCenter = new THREE.Vector3();
  const radToDeg = 180 / Math.PI;

  function update(options) {
    base.update(options);
    let changed = false;
    for (const chain of chains) {
      chain.forearm.getWorldQuaternion(forearmQ);
      chain.hand.getWorldQuaternion(handQ);
      handQ.premultiply(forearmQ.invert()).normalize();
      const axis = chain.axis;
      const projection = handQ.x*axis.x + handQ.y*axis.y + handQ.z*axis.z;
      const roll = 2 * Math.atan2(Math.abs(projection), Math.abs(handQ.w)) * radToDeg;
      // In the V3R3 bind pose the back of the hand faces +Y. Swing around Z
      // bends the wrist and swing around Y deviates the hand side to side.
      let strength = 0;
      if (roll > 95 && Math.hypot(projection, handQ.w) > 1e-7) {
        twist.set(axis.x*projection, axis.y*projection, axis.z*projection, handQ.w).normalize();
        swing.copy(handQ).multiply(twist.invert()).normalize();
        const norm = Math.hypot(swing.x, swing.y, swing.z);
        const scale = norm > 1e-9 ? 2 * Math.acos(Math.min(1, Math.abs(swing.w))) * radToDeg / norm : 0;
        strength = smoothstep(roll, 95, 145) * smoothstep(Math.abs(swing.z) * scale, 35, 60)
          * smoothstep(Math.abs(swing.y) * scale, 10, 25);
      }
      if (strength === 0 && !chain.active) continue;
      chain.active = strength !== 0;
      changed = true;
      offset.copy(axis).multiplyScalar(.01036);
      offset.y += .00912;
      offset.z -= .00055;
      offset.applyQuaternion(handQ);
      for (const helper of chain.helpers) {
        const wave = helper.weight * strength;
        helper.bone.position.copy(helper.bind).addScaledVector(offset, wave);
        // Return part of each ring's centre displacement toward its original
        // forearm or hand surrogate. The R3 skin weights blend the two centres.
        approvedCenter.copy(helper.center);
        if (helper.legacyHand) approvedCenter.applyQuaternion(handQ);
        posedCenter.copy(helper.center).applyQuaternion(helper.bone.quaternion).multiplyScalar(helper.bone.scale.x);
        helper.bone.position.addScaledVector(approvedCenter.sub(posedCenter), .365 * strength * helper.centerWeight);
        helper.bone.scale.x += .028 * wave;
        helper.bone.scale.y += .225 * wave;
        helper.bone.scale.z -= .106 * wave;
      }
    }
    if (changed) root.updateMatrixWorld(true);
  }
  return {update};
}

