// Static V5 towel curl. Check the rigid sole vertices against the
// circumscribed cylinders of the rolled towel, in millimetres.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Quaternion, Vector3, Line3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

globalThis.self ??= globalThis;
const glb = fs.readFileSync('tools/v5/runtime/model/coach-v3r3-wristfix.glb');
const {scene} = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(glb.buffer.slice(glb.byteOffset, glb.byteOffset+glb.byteLength), '');
const {J, Q, props} = JSON.parse(fs.readFileSync(0, 'utf8'));
const segments = props.map(({from, to}) => new Line3(new Vector3(...from), new Vector3(...to)));
const tmp = new Vector3(), results = [];
for (const side of ['left', 'right']) {
  const key = side + 'Foot', q = new Quaternion(...Q[key]).normalize();
  const ankle = new Vector3(...J[key]), first = side==='left' ? 1 : 21;
  let under = Infinity, outer = Infinity, minY = Infinity, count = 0;
  scene.traverse(o => {
    if (!o.isSkinnedMesh) return;
    const index = o.skeleton.bones.findIndex(b => b.name===key);
    if (index<0) return;
    const bind = o.skeleton.boneInverses[index].clone().multiply(o.bindMatrix);
    const {skinIndex, skinWeight, position} = o.geometry.attributes;
    const v = new Vector3();
    const gap = i => segments[i].closestPointToPoint(v, true, tmp).distanceTo(v)-props[i].r;
    for (let i=0; i<position.count; ++i) {
      if (![0,1,2,3].some(k => skinIndex.getComponent(i,k)===index && skinWeight.getComponent(i,k)>.999)) continue;
      v.fromBufferAttribute(position, i).applyMatrix4(bind).applyQuaternion(q).add(ankle);
      minY = Math.min(minY, v.y);
      under = Math.min(under, gap(0));
      for (let k=first; k<first+20; k++) outer = Math.min(outer, gap(k));
      count++;
    }
  });
  assert(count>10000);
  results.push({side, heel:minY*1000, under:under*1000, outer:outer*1000});
}
console.log(JSON.stringify(results));
