// Exercise the same 22-joint V5 adapter on both GLBs and independent seeks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepare,applySample} from './rig.mjs';
import {createCandidateDriver} from './candidate-runtime.mjs';

const here=new URL('./',import.meta.url);
const read=path=>fs.readFileSync(new URL(path,here));
async function load(path) {
  const bytes=read(path);
  const data=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
  const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data,'');
  return {doc:gltf.parser.json,rig:prepare(gltf.scene),sha:createHash('sha256').update(bytes).digest('hex')};
}
const base=await load('model/coach-v3r3.glb'), candidate=await load('assets/coach-v4-candidate.glb');
const rules=JSON.parse(read('assets/coach-v4-candidate.rules.json'));
const build=JSON.parse(read('assets/coach-v4-candidate.build.json'));
assert.equal(base.sha, rules.sourceSha256);
assert.equal(candidate.sha,build.candidateSha256);
const bones=Object.keys(base.rig.bones);
const helperNames=new Set(rules.twists.flatMap(t=>[...t.helpers,...t.bend].map(h=>h.name)));
assert.equal(Object.keys(candidate.rig.bones).length,bones.length+helperNames.size);
for (let i=0;i<base.doc.nodes.length;i++) {
  const old=base.doc.nodes[i], node=candidate.doc.nodes[i];
  const {children,...props}=node;
  const {children:oldChildren,...oldProps}=old;
  assert.deepEqual(props,oldProps);
  assert.deepEqual((children||[]).filter(i=>!helperNames.has(candidate.doc.nodes[i].name)),oldChildren||[]);
}
assert.deepEqual(base.doc.materials,candidate.doc.materials);
assert.equal(candidate.rig.meshes.length,base.rig.meshes.length);
assert.equal(candidate.doc.animations?.length||0,0);
const driver=createCandidateDriver(THREE,candidate.rig.root,rules);
driver.update({discontinuity:true});
const a=new THREE.Vector3(), b=new THREE.Vector3();
const contacts=[], helperVertexCounts=Object.fromEntries([...helperNames].map(n=>[n,0]));
let maxRestDelta=0, maxWeightError=0;
for(let p=0;p<base.rig.meshes.length;p++){
  const orig=base.rig.meshes[p], next=candidate.rig.meshes[p];
  assert.equal(orig.material.name,next.material.name);
  const g=next.geometry, w=g.attributes.skinWeight, j=g.attributes.skinIndex;
  for(const rule of rules.morphs) assert.ok(rule.name in next.morphTargetDictionary);
  for(let i=0;i<w.count;i++){
    let sum=0;
    for(let k=0;k<4;k++){
      const value=w.getComponent(i,k),name=next.skeleton.bones[j.getComponent(i,k)]?.name;
      assert.ok(name && Number.isFinite(value) && value>=0);
      sum+=value;
      if(value>0 && helperNames.has(name)) helperVertexCounts[name]++;
    }
    maxWeightError=Math.max(maxWeightError,Math.abs(1-sum));
  }
  const origJ=orig.geometry.attributes.skinIndex,origW=orig.geometry.attributes.skinWeight;
  for(let i=0;i<orig.geometry.attributes.position.count;i++){
    orig.getVertexPosition(i,a); next.getVertexPosition(i,b);
    maxRestDelta=Math.max(maxRestDelta,a.distanceTo(b));
    if(i%7===0) {
      const maxSlot=[0,1,2,3].find(k=>origW.getComponent(i,k)>.9999);
      if(maxSlot===undefined) continue;
      const bone=orig.skeleton.bones[origJ.getComponent(i,maxSlot)];
      if (/(Foot|Hand)$/.test(bone.name) && a.distanceTo(bone.getWorldPosition(b))>.065)
        contacts.push([p,i]);
    }
  }
}
assert.ok(maxRestDelta<2e-6,'rest silhouette changed');
assert.ok(maxWeightError<2e-6,'unnormalized skin weights');
assert.ok(contacts.length>0);
let maxMainMatrixDelta=0, maxContactDelta=0;
const peaks=Object.fromEntries(rules.morphs.map(k=>[k.name,0]));
const samples=JSON.parse(read('motion-samples.json')).samples;
for(const sample of samples){
  applySample(base.rig,sample);applySample(candidate.rig,sample);
  driver.update({discontinuity:true});
  for(const n of bones){
    const a=base.rig.bones[n].matrixWorld.elements, b=candidate.rig.bones[n].matrixWorld.elements;
    for(let k=0;k<16;k++) maxMainMatrixDelta=Math.max(maxMainMatrixDelta, Math.abs(a[k]-b[k]));
  }
  for(const key of rules.morphs) {
    const m=candidate.rig.meshes[0], v=m.morphTargetInfluences[m.morphTargetDictionary[key.name]];
    assert.ok(Number.isFinite(v) && v>=0 && v<=1);
    peaks[key.name]=Math.max(peaks[key.name],v);
  }
  for(const [p,i] of contacts) {
    base.rig.meshes[p].getVertexPosition(i,a);
    candidate.rig.meshes[p].getVertexPosition(i,b);
    maxContactDelta=Math.max(maxContactDelta,a.distanceTo(b));
  }
}
assert.ok(maxMainMatrixDelta < 1e-8);
assert.ok(Object.values(peaks).some(v=>v>.2));
assert.ok(Object.values(helperVertexCounts).every(v=>v>0));
console.log(JSON.stringify({
  candidateSha256:candidate.sha,mainBones:bones.length,helpers:helperNames.size,morphs:rules.morphs.length+rules.poseSpace.keys.length,
  samples:samples.length,maxRestDeltaM:maxRestDelta,maxMainMatrixDelta,maxWeightError,
  rigidPalmAndFootVerticesSampled:contacts.length,maxRigidPalmFootDeltaM:maxContactDelta,helperVertexCounts,peakMorphWeights:peaks
},null,2));
