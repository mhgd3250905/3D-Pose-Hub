// Call after the original animation has posed its 22 joints, before drawing or CPU skinning.
export function createCandidateDriver(THREE, modelScene, rules) {
  if (rules.schema !== 'posehub.body-deform/1') throw Error('Unsupported candidate driver rules');
  const bones = new Map(), meshes = [], outlines = [], patched = new Set();
  modelScene.traverse(o => {
    if (o.isBone) bones.set(o.name, o);
    if (o.isSkinnedMesh && o.userData.__outline) outlines.push(o);
    if (o.isSkinnedMesh && o.morphTargetDictionary && rules.morphs[0].name in o.morphTargetDictionary) meshes.push(o);
  });
  // Toon builds outline SkinnedMesh instances from the same geometry. Three
  // constructs a fresh, index-named dictionary for those meshes.
  for (const outline of outlines) {
    const owner = meshes.find(m => m !== outline && m.geometry === outline.geometry);
    if (!owner) continue;
    outline.morphTargetDictionary = owner.morphTargetDictionary;
    outline.morphTargetInfluences = owner.morphTargetInfluences;
    if (!meshes.includes(outline)) meshes.push(outline);
  }
  if (!meshes.length) throw Error('Candidate morph targets missing: initialize on the loaded candidate scene');
  const bone = name => {
    const result = bones.get(name);
    if (!result) throw Error('Candidate bone missing: ' + name);
    return result;
  };
  // The approved toon/outline shaders use custom vertex shaders. Standard materials and
  // shadow depth materials already include the Three.js morph chunks.
  for (const mesh of meshes) {
    for (const material of [mesh.material].flat()) {
      if (!material?.isShaderMaterial || patched.has(material)) continue;
      const vs = material.vertexShader;
      if (!vs.includes('#include <skinning_vertex>') || vs.includes('#include <morphtarget_vertex>')) continue;
      material.vertexShader = vs
        .replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n#include <morphtarget_pars_vertex>')
        .replace('#include <beginnormal_vertex>', '#include <morphinstance_vertex>\n#include <beginnormal_vertex>')
        .replace('#include <skinbase_vertex>', '#include <morphnormal_vertex>\n#include <skinbase_vertex>')
        .replace('#include <skinning_vertex>', '#include <morphtarget_vertex>\n#include <skinning_vertex>');
      material.needsUpdate = true;
      patched.add(material);
    }
  }
  const Q = () => new THREE.Quaternion();
  const fullRoll=Q();
  const parentQ = Q(), relative = Q();
  const localRotation = (from, to) => {
    from.getWorldQuaternion(parentQ);
    to.getWorldQuaternion(relative);
    relative.premultiply(parentQ.invert()).normalize();
    if (relative.w < 0) relative.set(-relative.x, -relative.y, -relative.z, -relative.w);
    return relative;
  };
  const axisOf = axis => new THREE.Vector3(...axis).normalize();
  const twists = rules.twists.map(rule => ({
    source: bone(rule.source), reference: bone(rule.reference), axis: axisOf(rule.axis),
    sign: rule.mode === 'remove-proximal' ? -1 : 1, previous: null,
    amplitude: rule.source.endsWith('Thigh') ? 1 : rules.upperLimbDriveScale,
    bend: rule.bend.map(h => ({bone: bone(h.name), factor: h.rotationFraction})),
    helpers: rule.helpers.map(h => ({bone: bone(h.name), factor: h.rotationFraction})),
  }));
  const morphGroups = new Map();
  for (const rule of rules.morphs) {
    if (!morphGroups.has(rule.bone)) morphGroups.set(rule.bone, {
      source: bone(rule.bone), parent: bone(rule.parent), entries: [],
    });
    const axis = axisOf(rule.axis);
    morphGroups.get(rule.bone).entries.push({rule, axis, weight: 0, outputs: meshes.map(m => {
      const index = m.morphTargetDictionary[rule.name];
      if (index == null) throw Error('Missing corrective: ' + rule.name);
      return [m.morphTargetInfluences, index];
    })});
  }
  const atlas=rules.poseSpace;
  const poseInputs=atlas.bones.map(bone);
  const poseParent=bone(atlas.reference);
  const components=poseInputs.map(Q);
  const scores=new Float64Array(atlas.keys.length);
  const poseOutputs=meshes.map(mesh=>({values:mesh.morphTargetInfluences,
    indices:atlas.keys.map(key=>mesh.morphTargetDictionary[key])}));
  const gateAxis=axisOf(atlas.activation.axis);
  const thighDirections=poseInputs.map(()=>new THREE.Vector3());
  const smoothGate = (angle,start,end) => {
    const x=Math.max(0,Math.min(1,(angle-start)/(end-start)));
    return x*x*(3-2*x);
  };
  function updateAtlas() {
    scores.fill(0);
    for(let i=0;i<poseInputs.length;i++) components[i].copy(localRotation(poseParent,poseInputs[i]));
    // Both source layers are exactly off at small opening and small axial
    // rotation. Eliminate interpolation leakage near neutral with a smooth gate.
    let maxTwist=0;
    for(let i=0;i<components.length;i++){
      const q=components[i];
      thighDirections[i].copy(gateAxis).applyQuaternion(q);
      const along=q.x*gateAxis.x+q.y*gateAxis.y+q.z*gateAxis.z;
      const twist=Math.hypot(along,q.w)<1e-7?0:Math.abs(2*Math.atan2(along,q.w))*180/Math.PI;
      maxTwist=Math.max(twist,maxTwist);
    }
    const opening=thighDirections[0].angleTo(thighDirections[1])*180/Math.PI;
    const envelope=Math.max(smoothGate(opening,...atlas.activation.openingDegrees),smoothGate(maxTwist,...atlas.activation.axialTwistDegrees));
    if(!envelope){
      for (const {indices,values} of poseOutputs) for (const i of indices) values[i]=0;
      return;
    }
    for(let i=0;i<atlas.centres.length;i++){
      const centre=atlas.centres[i];
      let d2=0;
      for(let j=0;j<components.length;j++){
        const q=components[j],c=centre[j];
        const dot=q.x*c[0]+q.y*c[1]+q.z*c[2]+q.w*c[3];
        d2+=Math.max(0,1-dot*dot);
      }
      const activ=Math.exp(-d2/(2*atlas.sigma*atlas.sigma));
      for(let k=0;k<scores.length;k++) scores[k]+=activ*atlas.coefficients[i][k];
    }
    for(const {indices,values} of poseOutputs)
      for(let k=0;k<scores.length;k++) values[indices[k]]=envelope*Math.max(-atlas.limit,Math.min(atlas.limit,scores[k]));
  }
  function update({discontinuity = false} = {}) {
    for (const t of twists) {
      // The original bones may be flat or reparented by the V5 adapter.
      const q = t.sign > 0 ? localRotation(t.source, t.reference) : localRotation(t.reference, t.source);
      const projection = t.axis.x * q.x + t.axis.y * q.y + t.axis.z * q.z;
      let angle = (Math.abs(projection) + Math.abs(q.w) < 1e-7) ? (discontinuity ? 0 : t.previous ?? 0) : 2 * Math.atan2(projection, q.w);
      if (t.previous !== null && !discontinuity) angle += 2 * Math.PI * Math.round((t.previous - angle) / (2 * Math.PI));
      t.previous = angle;
      for (const h of t.helpers) h.bone.quaternion.setFromAxisAngle(t.axis, t.amplitude * t.sign * angle * h.factor);
      if(t.bend.length){
        fullRoll.setFromAxisAngle(t.axis,angle*t.amplitude);
        for(const h of t.bend) h.bone.quaternion.copy(fullRoll).slerp(q,h.factor);
      }
    }
    for (const group of morphGroups.values()) {
      const q = localRotation(group.parent, group.source);
      const n = Math.hypot(q.x, q.y, q.z);
      const logScale = n ? 2 * Math.atan2(n, q.w) * 180 / Math.PI / n : 0;
      let sum = 0;
      for (const e of group.entries) {
        const degrees = Math.abs(logScale * (e.axis.x * q.x + e.axis.y * q.y + e.axis.z * q.z));
        const [start, end] = e.rule.degrees;
        const u = Math.min(1, Math.max(0, (degrees - start) / (end - start)));
        e.weight = u * u * (3 - 2 * u);
        sum += e.weight;
      }
      for (const e of group.entries) for (const [weights,index] of e.outputs) weights[index] = e.weight / Math.max(1, sum);
    }
    updateAtlas();
    modelScene.updateMatrixWorld(true);
  }
  return { update };
}
