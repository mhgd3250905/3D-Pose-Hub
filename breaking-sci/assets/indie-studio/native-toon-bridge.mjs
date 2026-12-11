/** Join rigid props to the same Pose Studio toon material and outline pass as the actor.
 * The capture host serves these adapted copies in place of the pinned Studio modules.
 */
export function attachStudioPropRendering({ toon, outline }) {
  function replaceOnce(source, original, replacement) {
    const at = source.indexOf(original);
    if (at < 0 || source.indexOf(original, at + original.length) >= 0) {
      throw new Error(`The pinned Pose Studio source no longer has one adapter point: ${original}`);
    }
    return source.slice(0, at) + replacement + source.slice(at + original.length);
  }

  const installOutline = '    ss = installSSOutline({ renderer, scene, meshes, hairMeshes:';
  const beforeOutline = '  info.outlineReady = (STYLE2';
  const propSupport = `  const rigidProps = new Set();
  const rigidMaterials = new Map();
  info.styleRigidProps = parts => {
    if (!ss) throw new Error('Rigid props require the active Pose Studio screen outline');
    for (const mesh of parts) {
      if (rigidProps.has(mesh)) continue;
      const source = mesh.material;
      if (!mesh.isMesh || mesh.isSkinnedMesh || !source?.color || source.transparent) {
        throw new Error('Only opaque rigid prop surfaces can use the Studio toon pass');
      }
      const geometry = mesh.geometry;
      const normal = geometry.getAttribute('normal');
      if (!normal) throw new Error('A rigid prop has no normals: ' + mesh.name);
      if (!geometry.hasAttribute('toonW')) {
        const weights = new Float32Array(geometry.getAttribute('position').count * 4);
        for (let i = 0; i < weights.length; i += 4) weights[i] = 1;
        geometry.setAttribute('toonW', new THREE.BufferAttribute(weights, 4));
      }
      if (!geometry.hasAttribute('toonN')) geometry.setAttribute('toonN', normal);
      if (!rigidMaterials.has(source)) {
        const base = source.color;
        const shade = base.clone().multiplyScalar(0.59);
        const material = makeToonMaterial({ base: Array(4).fill(base), shade: Array(4).fill(shade) }, envU, artMats);
        material.name = 'Pose Studio toon rigid prop';
        material.side = source.side;
        material.userData = { ...source.userData, nativeProgram: true };
        rigidMaterials.set(source, material);
      }
      mesh.material = rigidMaterials.get(source);
      rigidProps.add(mesh);
    }
    return {
      preset: curArt,
      artIndex: artUni.value,
      meshes: rigidProps.size,
      sharedSurfaceShader: [...rigidProps].every(mesh => mesh.material.fragmentShader === toonFS),
      sharedLight: [...rigidProps].every(mesh => mesh.material.uniforms.uLight === envU.uLight),
    };
  };
`;
  toon = replaceOnce(toon, beforeOutline, propSupport + beforeOutline);
  toon = replaceOnce(toon, installOutline,
    '    ss = installSSOutline({ renderer, scene, meshes, rigidMeshes: () => rigidProps, hairMeshes:');

  outline = replaceOnce(outline, 'meshes, hairMeshes = () => []',
    'meshes, rigidMeshes = () => [], hairMeshes = () => []');
  const hairMaterial = '  const bodyG = gMat(true, 1, 1), hairG = gMat(false, 5, OL2.hair);';
  outline = replaceOnce(outline, hairMaterial, hairMaterial + '\n  const rigidG = gMat(false, 6, 0.72);');
  const hairTargets = '    for (const m of hairMeshes()) s.set(m, hairG);';
  outline = replaceOnce(outline, hairTargets, hairTargets +
    '\n    let rigidCount = 0;\n    for (const m of rigidMeshes()) { s.set(m, rigidG); rigidCount++; }\n    st.rigidProps = rigidCount;');
  const hairColor = 'else if (id == 5) c = uCol[4];';
  outline = replaceOnce(outline, hairColor, hairColor + ' else if (id == 6) c = uCol[5];');
  return { toon, outline };
}
