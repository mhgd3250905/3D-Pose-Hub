// Opt-in visual candidate layered over the frozen v2plus runtime.
(function () {
  const state = { enabled: true };
  const installed = new WeakMap();
  const uniform = { value: 1 };
  const E = window.__drill;
  const select = E.selectModelProfile;

  function patch() {
    flareInspector.viewer.coach.traverse(mesh => {
      if (!mesh.isSkinnedMesh || !mesh.material) return;
      const material = mesh.material;
      const key = material.customProgramCacheKey?.() || '';
      if (!key.startsWith('toon-drill1-v2p')) return;
      if (installed.get(material) === material.onBeforeCompile) return;
      const compile = material.onBeforeCompile;
      const cacheKey = material.customProgramCacheKey;
      material.onBeforeCompile = function (shader, renderer) {
        compile.call(this, shader, renderer);
        shader.uniforms.uHumanPolish = uniform;
        shader.fragmentShader = 'uniform float uHumanPolish;\n' + shader.fragmentShader;
        // Apply one continuous ramp to skin, clothing and shoes. Keep b
        // untouched because the muscle highlight uses the original ramp.
        const lighting = 'vec3 lit=mix(shc,alb,b);';
        if (!shader.fragmentShader.includes(lighting)) throw new Error('polish: lighting hook missing');
        shader.fragmentShader = shader.fragmentShader.replace(lighting,
          'float bodyLight=mix(b,smoothstep(-0.25,0.85,nl),uHumanPolish);\n' +
          'vec3 lit=mix(shc,alb,bodyLight);');
        // Keep the back-face protection. The original hard front-face test
        // makes visible dark islands when smooth normals turn away from view.
        const facing = 'if(!gl_FrontFacing||(abs(dot(fN,V))>0.45&&dot(Nn,V)<0.15))';
        if (!shader.fragmentShader.includes(facing)) throw new Error('polish: facing hook missing');
        shader.fragmentShader = shader.fragmentShader.replace(facing,
          'if(!gl_FrontFacing||(uHumanPolish<0.5&&abs(dot(fN,V))>0.45&&dot(Nn,V)<0.15))');
        // Only geometric silhouettes receive the strong rim. Authored smooth
        // normals can point sideways inside the shoulder or between fingers.
        const faceNormal = 'vec3 fN=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));';
        shader.fragmentShader = shader.fragmentShader.replace(faceNormal, faceNormal +
          'fr*=mix(1.0,1.0-smoothstep(0.25,0.55,abs(dot(fN,V))),uHumanPolish);');
      };
      material.customProgramCacheKey = () => cacheKey.call(material) + '|polish2';
      installed.set(material, material.onBeforeCompile);
      material.needsUpdate = true;
    });
  }

  E.selectModelProfile = function (spec) {
    select.call(this, spec);
    uniform.value = state.enabled && spec.modelProfile === 'training-human-v2plus' &&
      (spec.v2plus?.skin ?? 'realistic') === 'realistic' ? 1 : 0;
    patch();
  };
  window.__humanPolish = {
    setEnabled(enabled) { state.enabled = !!enabled; uniform.value = enabled ? 1 : 0; },
  };
  patch();
})();
