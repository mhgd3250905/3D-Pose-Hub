// Replay the one published tabletop tuning pose and its exact round-4 ROIs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepare, applySample, installLayers} from '../../../rig.mjs';
import {createDriver} from '../../../variants.mjs';
import {installWristFix} from '../../../../v5/runtime/wristfix-r2.js';
import {attachHybridWristDrivers} from './hybrid-runtime.mjs';

const [splitPath,outPath]=process.argv.slice(2);
if (!splitPath || !outPath || process.argv.length!==4) {
  throw Error('Usage: node verify-tabletop-wrist.mjs <r7-split.json> <new-receipt.json>');
}
const read=path=>JSON.parse(fs.readFileSync(path));
const sha=input=>createHash('sha256').update(input).digest('hex');
const digest=path=>sha(fs.readFileSync(path));
const here=new URL('./',import.meta.url);
const body=new URL('../../../',here);
const bodyFile=rel=>new URL(rel,body);
const build=read(new URL('weight-build.json',here));
const split=read(splitPath);
const action='h-tabletop',frame=42;
assert(split.tune.includes(action) && !split.holdout.includes(action),'Refusing to inspect R7 holdout frame');
const samples=bodyFile('round3/holdout-samples.json');
assert.equal(digest(samples),'6aa7df77c3aa35f23b4760c699339fe165a03cca1473446d3485a7832e61df48');
const fixture=read(samples).samples.filter(s=>s.actionId===action && s.frame===frame);
assert.equal(fixture.length,1);
const frozen=read(bodyFile('round4/evidence/palm-holdout/tabletop-3d.json'));
assert.equal(frozen.action,action);
assert.equal(frozen.frame,frame);
globalThis.window={};
globalThis.location={search:''};

const rules=rel=>read(bodyFile(rel));
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function actor(file, expected, variant) {
  const bytes=fs.readFileSync(file);
  assert.equal(sha(bytes),expected);
  const gltf=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  const scene=new THREE.Scene();
  scene.add(gltf.scene);
  const rig=prepare(gltf.scene);
  const layers=['approved','r3','palm'].includes(variant)?await installLayers(rig,scene):[];
  const driver=variant==='hybrid'?await attachHybridWristDrivers(THREE,rig,rules):variant==='v5'?
    installWristFix({bones:rig.bones,renderer:{render(){}}}):variant==='approved'?null:
    await createDriver(variant,THREE,rig.root,rules);
  return {rig,layers,driver,scene};
}

function collect(rig) {
  const positions=[],materials=[],faces=[],r6Weights=[];
  const vector=new THREE.Vector3();
  let offset=0;
  for (const mesh of rig.meshes) {
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
    const isR6=mesh.skeleton.bones.map(b=>b.name.includes('WristR3_'));
    for (let i=0;i<position.count;i++) {
      positions.push(...mesh.getVertexPosition(i,vector).applyMatrix4(mesh.matrixWorld).toArray());
      materials.push(mesh.material.name);
      r6Weights.push([0,1,2,3].some(k=>skinWeight.getComponent(i,k)>0 && isR6[skinIndex.getComponent(i,k)]));
    }
    for (const i of mesh.geometry.index.array) faces.push(i+offset);
    offset+=position.count;
  }
  return {positions:Float32Array.from(positions),materials,faces:Int32Array.from(faces),r6Weights};
}

function pose(a) {
  applySample(a.rig,fixture[0]);
  a.driver?.update({discontinuity:true});
  a.scene.updateMatrixWorld(true);
  for (const layer of a.layers) {
    layer.update();
    if (layer.stats.err) throw Error(layer.stats.err);
  }
  return collect(a.rig);
}

function vec(data,i) {
  return [...data.subarray(3*i,3*i+3)];
}

const r6=bodyFile('af-dev-r6-r2/assets/af-r5-coach-palm.glb');
const actors=Object.fromEntries(await Promise.all(Object.entries({
  approved:[bodyFile('model/coach-v3r3.glb'),build.sources.af],
  r3:[r6,build.sources.r6],palm:[r6,build.sources.r6],
  v5:[new URL('../../../../v5/runtime/model/coach-v3r3-wristfix.glb',here),build.sources.v5],
  hybrid:[new URL(build.candidate.file,here),build.candidate.sha256],
}).map(async ([variant,[file,hash]])=>[variant,await actor(file,hash,variant)])));

const neutral=collect(actors.approved.rig);
const h=actors.approved.rig.bones.rightHand.getWorldPosition(new THREE.Vector3()).toArray();
const fore=actors.approved.rig.bones.rightForearm.getWorldPosition(new THREE.Vector3()).toArray();
const a=h.map((v,i)=>v-fore[i]);
const length=Math.hypot(...a);
const axis=a.map(v=>v/length);
const ids={rightWrist:[],rightPalmHeel:[]};
for (let i=0;i<neutral.materials.length;i++) {
  const v=vec(neutral.positions,i);
  const d=v.map((x,j)=>x-h[j]);
  if (Math.hypot(...d)>.058 || -v[0]<-.01) continue;
  ids.rightWrist.push(i);
  const along=d.reduce((sum,x,j)=>sum+x*axis[j],0);
  if (neutral.materials[i]==='skin' && along>=0 && along<=.035) ids.rightPalmHeel.push(i);
}
assert.equal(ids.rightWrist.length,1132);
assert.equal(ids.rightPalmHeel.length,309);
const posed=Object.fromEntries(Object.entries(actors).map(([k,a])=>[k,pose(a)]));
const faceSha=sha(Buffer.from(neutral.faces.buffer));
for (const row of Object.values(posed)) {
  assert.equal(sha(Buffer.from(row.faces.buffer)),faceSha);
  assert.deepEqual(row.materials,neutral.materials);
}
for (const name of ['approved','r3','palm']) {
  assert.equal(sha(Buffer.from(posed[name].positions.buffer)),frozen.source[name].poseSha256,
    `Historical f42 vertices differ for ${name}`);
}

function summary(name,reference,vertices) {
  const x=posed[name].positions,y=posed[reference].positions;
  const sorted=vertices.map(i=>1000*Math.hypot(...vec(x,i).map((v,j)=>v-y[i*3+j]))).sort((a,b)=>a-b);
  const pct=p=>{const k=p*(sorted.length-1),index=Math.floor(k);return sorted[index]+(k-index)*(sorted[Math.ceil(k)]-sorted[index]);};
  return {count:sorted.length,p50Mm:pct(.5),p95Mm:pct(.95),maxMm:sorted.at(-1)};
}

const result={format:'posehub.r7-weight-hybrid-tabletop-wrist/1',action,frame,splitSha256:digest(splitPath),
  selection:'Historical round-4 tabletop pose. It belongs to the R7 tuning set.',
  historicalPoseFingerprintsVerified:true, historicalSampleSha256:digest(samples),
  candidateSha256:build.candidate.sha256,regions:{}};
for (const [region,list] of Object.entries(ids)) {
  const r6Owned=list.filter(i=>posed.hybrid.r6Weights[i]);
  const all=Object.fromEntries(['v5','r3','palm','hybrid'].map(name=>[name,summary(name,'approved',list)]));
  const hybridVersusR6=summary('hybrid','palm',list);
  const hybridR6StripVersusR6=summary('hybrid','palm',r6Owned);
  assert.equal(hybridR6StripVersusR6.maxMm,0,`${region}: identical R6 strip vertices differ`);
  result.regions[region]={vertices:list.length,r6StripVertices:r6Owned.length,
    relativeToHistoricalApproved:all,hybridVersusR6,hybridR6StripVersusR6,
    hybridKeepsR3ToR6Improvement:['p95Mm','maxMm'].every(k=>all.hybrid[k]<=all.r3[k]),
    hybridDoesNotRegressR6:['p95Mm','maxMm'].every(k=>all.hybrid[k]<=all.palm[k])};
}
fs.writeFileSync(outPath,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(result.regions));
