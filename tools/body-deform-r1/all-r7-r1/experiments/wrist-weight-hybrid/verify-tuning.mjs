// Check frozen input identity and V5 pants parity on tuning poses only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepare, applySample} from '../../../rig.mjs';
import {createDriver} from '../../../variants.mjs';
import {applyCrotchFixV5} from '../../../../v5/runtime/crotchfix-v5-r1.js';
import {installWristFix} from '../../../../v5/runtime/wristfix-r2.js';
import {applyV5PantsProfile,attachHybridWristDrivers} from './hybrid-runtime.mjs';

const [splitFile,outFile]=process.argv.slice(2);
if (!splitFile || !outFile || process.argv.length!==4) throw Error('Usage: node verify-tuning.mjs <split.json> <new-receipt.json>');
const read=path=>JSON.parse(fs.readFileSync(path));
const sha=input=>createHash('sha256').update(input).digest('hex');
const here=new URL('./',import.meta.url);
const body=new URL('../../../',here);
const archive=new URL('all-r6-r1/',body);
const v5Runtime=new URL('../../../../v5/runtime/',here);
const build=read(new URL('weight-build.json',here));
const models={
  v5:new URL('model/coach-v3r3-wristfix.glb',v5Runtime),
  r6:new URL('af-dev-r6-r2/assets/af-r5-coach-palm.glb',body),
  hybrid:new URL(build.candidate.file,here),
};
const ids=['forearms-A','h-tabletop','h-squat','h-db-rdl','t-seated-straddle-lifts','h-wall-straddle',
  'h-sumo-pry','s-pigeon','t-quadruped-backhand-press','t-high-plank-back-kick','n-seated-squeeze',
  't-seated-straddle-lift-1leg','erectors-B'];
const split=read(splitFile);
assert.equal(split.format,'posehub.r7-validation-split/1');
assert(split.holdout.length>=100);
for (const id of ids) assert(split.tune.includes(id) && !split.holdout.includes(id),`Refusing to inspect non-tuning ${id}`);

const sourceIndexBytes=fs.readFileSync(new URL('source-index.json',archive));
assert.equal(sha(sourceIndexBytes),split.sourceIndexSha256);
const sourceIndex=JSON.parse(sourceIndexBytes);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

async function actor(kind) {
  const bytes=fs.readFileSync(models[kind]);
  assert.equal(sha(bytes),kind==='hybrid'?build.candidate.sha256:build.sources[kind]);
  const scene=(await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
  const rig=prepare(scene);
  const readRules=file=>read(new URL(file,body));
  if (kind==='hybrid') return {rig,driver:await attachHybridWristDrivers(THREE,rig,readRules)};
  const driver=kind==='v5' ? installWristFix({bones:rig.bones,renderer:{render(){}}}) :
    await createDriver('palm',THREE,rig.root,readRules);
  assert(driver);
  return {rig,driver};
}

function applyPantsProfile(v5,hybrid,patch) {
  if (!patch?.patch) return null;
  const basename=path.basename(patch.patch,'.weights.json');
  const v5Bytes=fs.readFileSync(new URL('model/'+basename+'.weights.json',v5Runtime));
  assert.equal(sha(v5Bytes),patch.patchSha256);
  const hybridBytes=fs.readFileSync(new URL(basename+'.r7-weights.json',here));
  const receipt=build.patches.find(item=>item.name===basename);
  assert.equal(sha(hybridBytes),receipt.sha256);
  assert.equal(receipt.sourceSha256,patch.patchSha256);
  applyCrotchFixV5({root:v5.rig.root,patch:JSON.parse(v5Bytes)});
  assert.equal(applyV5PantsProfile(hybrid.rig,JSON.parse(hybridBytes)).vertices,receipt.vertices);
  return basename;
}

function frameSet(track) {
  const n=track.frames.length;
  const out=new Set([0,Math.floor((n-1)/2),n-1]);
  for (const keys of [['leftThigh','rightThigh'],['leftShin','rightShin'],['leftHand','rightHand']]) {
    const power=frame=>Math.max(...keys.map(k=>1-Math.abs(frame.q[k][3])));
    out.add(track.frames.reduce((max,f,i)=>power(f)>power(track.frames[max])?i:max,0));
  }
  return out;
}

function update(actor,frame,discontinuity) {
  applySample(actor.rig,frame);
  actor.driver.update({discontinuity});
  actor.rig.root.updateMatrixWorld(true);
}

const v=new THREE.Vector3(),w=new THREE.Vector3();
function meshDifference(a,b) {
  const n=a.geometry.attributes.position.count;
  assert.equal(n,b.geometry.attributes.position.count);
  let max=0;
  for (let i=0;i<n;i++) {
    a.getVertexPosition(i,v).applyMatrix4(a.matrixWorld);
    b.getVertexPosition(i,w).applyMatrix4(b.matrixWorld);
    max=Math.max(max,v.distanceTo(w));
  }
  return max;
}

const result=[];
for (const id of ids) {
  const {full}=sourceIndex.sources.find(a=>a.id===id);
  const input=fs.readFileSync(new URL(full.track.path,archive));
  assert.equal(sha(input),full.track.sha256);
  const track=JSON.parse(input);
  const [v5,r6,hybrid]=await Promise.all(['v5','r6','hybrid'].map(actor));
  const patch=applyPantsProfile(v5,hybrid,full.baseline.crotchFix);
  const helpers=Object.keys(r6.rig.bones).filter(name=>name.includes('WristR3_'));
  const oldHelpers=Object.keys(v5.rig.bones).filter(name=>name.includes('ForearmTwist')||name.includes('WristBend'));
  assert.equal(helpers.length,64);
  assert.equal(oldHelpers.length,16);
  const select=frameSet(track),samples=[];
  let r6WristMatrixDelta=0,v5WristMatrixDelta=0;
  for (const [i,frame] of track.frames.entries()) {
    for (const model of [v5,r6,hybrid]) update(model,frame,i===0);
    for (const [keys,reference,isR6] of [[helpers,r6,true],[oldHelpers,v5,false]]) for (const name of keys) {
      const a=reference.rig.bones[name].matrixWorld.elements,b=hybrid.rig.bones[name].matrixWorld.elements;
      const delta=Math.max(...a.map((item,k)=>Math.abs(item-b[k])));
      if (isR6) r6WristMatrixDelta=Math.max(r6WristMatrixDelta,delta);
      else v5WristMatrixDelta=Math.max(v5WristMatrixDelta,delta);
    }
    if (!select.has(i)) continue;
    samples.push({frame:i,v5VsHybridPantsMaxMm:meshDifference(v5.rig.pants,hybrid.rig.pants)*1000,
      v5VsR6PantsMaxMm:meshDifference(v5.rig.pants,r6.rig.pants)*1000});
  }
  assert(r6WristMatrixDelta<1e-10,`R6 driver drift for ${id}`);
  assert(v5WristMatrixDelta<1e-10,`V5 driver drift for ${id}`);
  assert(samples.every(s=>s.v5VsHybridPantsMaxMm<.001),`V5 pants parity drift for ${id}`);
  result.push({id,patch,trackSha256:full.track.sha256,fullFrames:track.frames.length,samples,r6WristMatrixDelta,v5WristMatrixDelta});
  console.log(`${id} ${samples.length} parity poses`);
}

const evidence={format:'posehub.r7-weight-hybrid-tuning/1',splitSha256:sha(fs.readFileSync(splitFile)),
  candidateSha256:build.candidate.sha256,
  scope:'CPU skinning with both frozen wrist drivers. Archived hand overlays and phone cost unmeasured.',
  totals:{testedTuneActions:result.length,drivenFrames:result.reduce((n,row)=>n+row.fullFrames,0),
    exactPantsPoseComparisons:result.reduce((n,row)=>n+row.samples.length,0),
    v5VsHybridPantsMaxMm:Math.max(...result.flatMap(row=>row.samples.map(sample=>sample.v5VsHybridPantsMaxMm))),
    v5VsR6PantsMaxMm:Math.max(...result.flatMap(row=>row.samples.map(sample=>sample.v5VsR6PantsMaxMm))),
    r6WristMatrixDelta:Math.max(...result.map(row=>row.r6WristMatrixDelta)),
    v5WristMatrixDelta:Math.max(...result.map(row=>row.v5WristMatrixDelta))},result};
assert.deepEqual(new Set(result.map(row=>row.patch)),new Set([null,...build.patches.map(item=>item.name)]));
fs.writeFileSync(outFile,JSON.stringify(evidence,null,2)+'\n',{flag:'wx'});
