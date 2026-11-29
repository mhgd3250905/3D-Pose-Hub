// Helper pivots coincide with the wrist. Sample only the relative orientation
// that the V5 track has already applied to the original forearm and hand.
function smoothstep(value, [low, high]) {
  const t = Math.max(0, Math.min(1, (value - low) / (high - low)));
  return t * t * (3 - 2 * t);
}

export function createCandidateDriver(THREE, root, rules) {
  if (rules.schema !== 'posehub.wrist-strip/2') throw Error('Invalid wrist strip rules');
  const getBone = name => {
    const bone = root.getObjectByName(name);
    if (!bone?.isBone) throw Error('Missing wrist strip bone ' + name);
    return bone;
  };
  const chains = rules.chains.map(chain => ({
    interval: chain.intervalM,
    forearm: getBone(chain.source),
    hand: getBone(chain.target),
    axis: new THREE.Vector3(...chain.axis).normalize(),
    helpers: chain.helpers.map(helper => ({station: helper.twist, bone: getBone(helper.name)})),
    previous: null,
  }));
  const relative = new THREE.Quaternion();
  const forearmQ = new THREE.Quaternion();
  const twist = new THREE.Quaternion();
  const swing = new THREE.Quaternion();
  const partialTwist = new THREE.Quaternion();
  const identity = new THREE.Quaternion();
  const twoPi = 2 * Math.PI;

  function update({discontinuity = false} = {}) {
    for (const chain of chains) {
      chain.forearm.getWorldQuaternion(forearmQ);
      chain.hand.getWorldQuaternion(relative);
      relative.premultiply(forearmQ.invert()).normalize();
      const axis = chain.axis;
      const projection = relative.x * axis.x + relative.y * axis.y + relative.z * axis.z;
      let angle = 2 * Math.atan2(projection, relative.w);
      if (Math.hypot(relative.w, projection) < 1e-7) {
        angle = discontinuity ? 0 : chain.previous ?? 0;
      }
      angle -= twoPi * Math.round(angle / twoPi);
      if (!discontinuity && chain.previous !== null) {
        angle += twoPi * Math.round((chain.previous - angle) / twoPi);
      }
      chain.previous = angle;
      twist.setFromAxisAngle(axis, angle);
      swing.copy(relative).multiply(twist.invert()).normalize();

      // Wrap the magnitude while preserving the signed, continuous angle for rotation.
      const degrees = Math.acos(Math.max(-1, Math.min(1, Math.cos(angle)))) * 180 / Math.PI;
      const [start, end] = chain.interval;
      const palm = rules.palmDrive;
      const activeEnd = palm.endM + (end - palm.endM) * smoothstep(degrees, palm.twistDegrees);
      const halfAngleEnergy = Math.min(1, Math.sin(angle * .5) ** 2 + 1 - swing.w * swing.w);
      const gain = smoothstep(degrees, rules.volumeTwistDegrees) * rules.volumeGain * halfAngleEnergy;
      for (const helper of chain.helpers) {
        const scale = 1 + gain * Math.sin(Math.PI * helper.station);
        const fraction = Math.min(1, (end - start) * helper.station / (activeEnd - start));
        helper.bone.scale.setScalar(scale);
        partialTwist.setFromAxisAngle(axis, angle * fraction);
        helper.bone.quaternion.copy(identity).slerp(swing, fraction).multiply(partialTwist);
      }
    }
    root.updateMatrixWorld(true);
  }
  return {update};
}
