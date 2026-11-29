import * as THREE from 'three';

// One texel per selected bind vertex. The mapping is fixed for the whole
// catalog. Positions are recomputed from the current r7 output and pose.
export function createPositionMorph(geometry, { ids, positions, morphSlots, normal }) {
  const width = 128,
    height = Math.ceil(ids.length / width);
  const texels = new Float32Array(width * height * 4);
  const slots = new Int16Array(geometry.attributes.position.count);
  for (let i = 0; i < ids.length; i++) slots[ids[i]] = morphSlots[i] ? i + 1 : -(i + 1);
  geometry.setAttribute('aV31MorphSlot', new THREE.BufferAttribute(slots, 1));
  const texture = new THREE.DataTexture(texels, width, height, THREE.RGBAFormat, THREE.FloatType);
  texture.magFilter = texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  const normalTexels = normal ? new Float32Array(texels.length) : null;
  const normalTexture = normal
    ? new THREE.DataTexture(normalTexels, width, height, THREE.RGBAFormat, THREE.FloatType)
    : null;
  if (normalTexture) {
    normalTexture.magFilter = normalTexture.minFilter = THREE.NearestFilter;
    normalTexture.generateMipmaps = false;
  }
  function update() {
    for (let i = 0; i < ids.length; i++) {
      texels[4 * i] = positions[3 * i];
      texels[4 * i + 1] = positions[3 * i + 1];
      texels[4 * i + 2] = positions[3 * i + 2];
      if (normalTexels) {
        normalTexels[4 * i] = normal[3 * i];
        normalTexels[4 * i + 1] = normal[3 * i + 1];
        normalTexels[4 * i + 2] = normal[3 * i + 2];
      }
    }
    texture.needsUpdate = true;
    if (normalTexture) normalTexture.needsUpdate = true;
  }
  return {
    update,
    texture,
    normalTexture,
    bytes: texels.byteLength + (normalTexels?.byteLength ?? 0),
    dispose() {
      normalTexture?.dispose();
      texture.dispose();
      geometry.deleteAttribute('aV31MorphSlot');
    }
  };
}

export function patchPositionMorph(shader, exactNormal = false) {
  const mark = 'transformed = v31BindPosition;';
  if (!shader.includes(mark)) throw Error('Missing V3.1 bind position');
  if (exactNormal) {
    const normalMark = 'objectNormal=v31BindNormal;';
    if (!shader.includes(normalMark)) throw Error('Missing V3.1 bind normal');
    shader =
      'uniform highp sampler2D uV31OutlineNormal;\n' +
      shader.replace(
        normalMark,
        normalMark +
          `
      int v31NormalSlot=abs(int(aV31MorphSlot))-1;
      if(v31NormalSlot>=0)objectNormal=texelFetch(uV31OutlineNormal,ivec2(v31NormalSlot&127,v31NormalSlot>>7),0).xyz;`
      );
  }
  return (
    'attribute float aV31MorphSlot;\nuniform highp sampler2D uV31Morph;\n' +
    shader.replace(
      mark,
      mark +
        `
      int v31Slot=int(aV31MorphSlot)-1;
      if(v31Slot>=0)transformed=texelFetch(uV31Morph,ivec2(v31Slot&127,v31Slot>>7),0).xyz;`
    )
  );
}
