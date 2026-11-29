import * as THREE from 'three';

// v34 move-airflare.js attaches these flat glTF joints before writing local track quaternions.
const parent = {spineLower:'pelvis', spineUpper:'spineLower', torso:'spineUpper', neck:'torso', head:'neck'};
for (const s of ['left','right']) {
  Object.assign(parent, {
    [s+'Scapula']:'torso', [s+'UpperArm']:s+'Scapula', [s+'Forearm']:s+'UpperArm', [s+'Hand']:s+'Forearm',
    [s+'Thigh']:'pelvis', [s+'Shin']:s+'Thigh', [s+'Patella']:s+'Shin', [s+'Foot']:s+'Shin'
  });
}
export const primaryJointNames = ['pelvis', ...Object.keys(parent)];
export function prepare(root) {
  const bones = {}, meshes = [];
  root.updateMatrixWorld(true);
  root.traverse(obj => {
    if (obj.isBone) bones[obj.name] = obj;
    if (obj.isSkinnedMesh) { meshes.push(obj); obj.frustumCulled=false; }
  });
  for (const [child, par] of Object.entries(parent)) {
    if (bones[child].parent !== bones[par]) bones[par].attach(bones[child]);
  }
  for (const name of primaryJointNames) bones[name].quaternion.identity();
  root.updateMatrixWorld(true);
  const base = Object.fromEntries(Object.entries(bones).map(([n,b]) => [n,b.position.clone()]));
  return {root,bones,meshes,base,pants:meshes.find(m=>m.material.name === 'pants')};
}
export function applySample(rig, sample) {
  for (const n of primaryJointNames) {
    const bone=rig.bones[n];
    bone.position.copy(rig.base[n]);
    if (sample.offsets?.[n]) bone.position.add(new THREE.Vector3().fromArray(sample.offsets[n]));
    bone.quaternion.fromArray(sample.q[n] ?? [0,0,0,1]).normalize();
  }
  rig.bones.pelvis.position.fromArray(sample.p);
  rig.root.updateMatrixWorld(true);
}
export async function installLayers(rig, scene) {
  const {applyCrotchFix}=await import('./reference/crotchfix.js');
  const {applyCrotchFixV31}=await import('./reference/crotchfix-v31.js');
  return [applyCrotchFix({scene,mesh:rig.pants}),applyCrotchFixV31({scene,mesh:rig.pants})];
}
export function captureJoints(rig) {
  return Object.fromEntries(Object.entries(rig.bones).map(([name,b])=>[name,{
    p:b.getWorldPosition(new THREE.Vector3()).toArray(),q:b.getWorldQuaternion(new THREE.Quaternion()).toArray()
  }]));
}
