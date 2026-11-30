// Research-only replay for the 102-bone V5/R6 wrist hybrid; never an AF renderer mode.
import {createDriver} from '../../../variants.mjs';
import {installWristFix} from '../../../../v5/runtime/wristfix-r2.js';

const MODE = 'posehub.r7-v5-pants-weights/1';

/** Apply an approved legacy static pants profile before setting up toon/outline. */
export function applyV5PantsProfile(rig, patch) {
  if (!patch || patch.format !== MODE) throw Error('Invalid hybrid pants profile');
  const mesh=rig.pants;
  const {skinIndex:indices,skinWeight:weights}=mesh.geometry.attributes;
  const names=mesh.skeleton.bones.map(bone=>bone.name);
  if (patch.boneNames.length!==names.length || patch.boneNames.some((name,i)=>name!==names[i]) ||
      indices.count!==patch.vertexCount || weights.count!==patch.vertexCount ||
      indices.itemSize!==4 || weights.itemSize!==4 || !weights.normalized ||
      !(weights.array instanceof Uint8Array) || patch.v.length%9 || mesh.userData.r7V5Pants) {
    throw Error('Unexpected unpatched hybrid pants rig');
  }
  let check=0;
  const seen=new Set();
  for (let k=0;k<patch.v.length;k+=9) {
    const i=patch.v[k];
    if (!Number.isInteger(i) || i<0 || i>=patch.vertexCount || seen.has(i)) throw Error('Invalid hybrid pants row');
    seen.add(i);
    let sum=0;
    for (let c=0;c<4;c++) {
      const joint=patch.v[k+c+1], weight=patch.v[k+c+5];
      if (!Number.isInteger(joint) || joint<0 || joint>=22 || !Number.isInteger(weight) || weight<0 || weight>255) {
        throw Error('Invalid hybrid pants influence');
      }
      check+=(i%97+1)*(c+1)*Math.round(weights.getComponent(i,c)*1000)*(indices.getComponent(i,c)+1);
      sum+=weight;
    }
    if (sum!==255) throw Error('Hybrid pants weights are not normalized');
  }
  if (check!==patch.baseOriginalChecksum) throw Error('Hybrid pants baseline checksum mismatch');
  for (let k=0;k<patch.v.length;k+=9) {
    const i=patch.v[k];
    for (let c=0;c<4;c++) {
      indices.setComponent(i,c,patch.v[k+c+1]);
      weights.setComponent(i,c,patch.v[k+c+5]/255);
    }
  }
  indices.needsUpdate=true;
  weights.needsUpdate=true;
  mesh.userData.r7V5Pants=patch.sourceSha256;
  return {vertices:seen.size,sourceSha256:patch.sourceSha256};
}

/** Install both wrist drivers before posing; do not attach these to a production AF actor. */
export async function attachHybridWristDrivers(THREE, rig, readRules) {
  if (Object.keys(rig.bones).length!==102) throw Error('Expected the 102-bone hybrid rig');
  const r6=await createDriver('palm',THREE,rig.root,readRules);
  // The legacy scene wrapper is unused. This controller explicitly evaluates
  // both disjoint helper sets immediately after the normalized source pose.
  const makeV5=()=>installWristFix({bones:rig.bones,renderer:{render(){}}});
  let v5=makeV5();
  if (v5?.sides.length!==2) throw Error('Missing legacy helper chain');
  return {update({discontinuity=false}={}) {
    if (discontinuity) v5=makeV5();
    r6.update({discontinuity});
    v5.update();
    rig.root.updateMatrixWorld(true);
  }};
}
