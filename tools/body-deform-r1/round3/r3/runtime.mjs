// Transfer small wrist rotations using the artist's original two influences.
// Spread large simultaneous bend and roll longitudinally, with coincident wrist pivots.
function smoothstep(value, [low, high]) {
  const t = Math.max(0, Math.min(1, (value - low) / (high - low)));
  return t * t * (3 - 2 * t);
}

export function createCandidateDriver(THREE, root, rules) {
  if (rules.schema !== 'posehub.wrist-strip/3') throw Error('Invalid wrist strip rules');
  const getBone = name => {
    const bone = root.getObjectByName(name);
    if (!bone?.isBone) throw Error('Missing wrist strip bone ' + name);
    return bone;
  };
  const volume = rules.volume;
  const proximal = rules.proximal;
  const palm = rules.palm;
  const gentle = rules.gentle;
  const chains = rules.chains.map(chain => {
    const [start, end] = chain.intervalM;
    const helpers = chain.helpers.map(helper => {
      const meters = start + (end - start) * helper.station;
      const fraction = Math.max(0, Math.min(1, (meters - proximal.baseM) / (end - proximal.baseM)));
      return {meters, wave: Math.sin(Math.PI * fraction), legacyHand: helper.legacyHand, bone: getBone(helper.name)};
    });
    return {start, end, helpers, previous: null, axis: new THREE.Vector3(...chain.axis).normalize(),
      forearm: getBone(chain.source), hand: getBone(chain.target)};
  });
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
      if (Math.hypot(relative.w, projection) < 1e-7) angle = discontinuity ? 0 : chain.previous ?? 0;
      angle -= twoPi * Math.round(angle / twoPi);
      if (!discontinuity && chain.previous !== null) angle += twoPi * Math.round((chain.previous - angle) / twoPi);
      chain.previous = angle;
      twist.setFromAxisAngle(axis, angle);
      swing.copy(relative).multiply(twist.invert()).normalize();

      const degrees = Math.acos(Math.max(-1, Math.min(1, Math.cos(angle)))) * 180 / Math.PI;
      const swingDegrees = 2 * Math.acos(Math.min(1, Math.abs(swing.w))) * 180 / Math.PI;
      const activeStart = proximal.baseM + (chain.start - proximal.baseM)
        * smoothstep(degrees, proximal.twistDegrees) * smoothstep(swingDegrees, proximal.swingDegrees);
      const activeEnd = palm.endM + (chain.end - palm.endM) * smoothstep(degrees, palm.twistDegrees);
      const legacy = (1 - smoothstep(swingDegrees, gentle.swingDegrees)) * (1 - smoothstep(degrees, gentle.twistDegrees));
      const energy = Math.min(1, Math.sin(angle * .5) ** 2 + 1 - swing.w * swing.w);
      const gain = smoothstep(degrees, volume.twistDegrees) * volume.gain * energy;
      for (const helper of chain.helpers) {
        const scale = 1 + gain * helper.wave;
        helper.bone.scale.setScalar(1 + (scale - 1) * (1 - legacy));
        const fraction = Math.max(0, Math.min(1, (helper.meters - activeStart) / (activeEnd - activeStart)));
        partialTwist.setFromAxisAngle(axis, angle * fraction);
        const output = helper.bone.quaternion;
        output.copy(identity).slerp(swing, fraction).multiply(partialTwist);
        if (legacy) output.slerp(helper.legacyHand ? relative : identity, legacy);
      }
    }
    root.updateMatrixWorld(true);
  }
  return {update};
}

