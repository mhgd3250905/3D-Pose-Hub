import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {applySample, prepare} from '../../rig.mjs';
import {createCandidateDriver as frozenDriver} from '../../round3/r3/runtime.mjs';
import {createCandidateDriver as palmDriver} from './runtime.mjs';

const packageRoot = new URL('../../', import.meta.url);
const read = file => readFileSync(new URL(file, packageRoot));
const sha = raw => createHash('sha256').update(raw).digest('hex');
const rulesBytes = read('round3/r3/assets/coach-v4-candidate-r3.rules.json');
const model = read('round3/r3/assets/coach-v4-candidate-r3.glb');
const rules = JSON.parse(rulesBytes);
const baseReport = read('round3/evidence/motion-contact-r3.json');
const report = {modelSha256: sha(model), rulesSha256: sha(rulesBytes),
  frozenDriverSha256: sha(read('round3/r3/runtime.mjs')), palmDriverSha256: sha(read('round4/palm/runtime.mjs')),
  contactBaselineSha256: sha(baseReport), tracks: {}};
const reference = JSON.parse(baseReport);
const af = execFileSync('git', ['show',
  '1d689bdc08c0a25b7baa1d9f4e918485f5351269:tools/v5/breaking/release/breaking-airflare-r9f.json'],
  {cwd: packageRoot, maxBuffer: 8*1024*1024});
const flare = read('../v5/runtime/anim/flare-arm8legs-v3r3.json');
const sides = ['left', 'right'];
for (const [track, raw] of [['AF-r9f', af], ['Flare', flare]]) {
  if (sha(raw) !== reference.tracks[track].sha256) throw Error('Track fingerprint changed: ' + track);
  const actors = [];
  for (const create of [frozenDriver, palmDriver]) {
    const {scene} = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
      .parseAsync(model.buffer.slice(model.byteOffset, model.byteOffset + model.byteLength), '');
    const rig = prepare(scene);
    actors.push({rig, driver: create(THREE, scene, rules)});
  }
  const frames = JSON.parse(raw).frames;
  const max = {all: 0, left: 0, right: 0};
  const changed = {left: [], right: []};
  const names = Object.keys(actors[0].rig.bones);
  for (const [i, sample] of frames.entries()) {
    for (const actor of actors) {
      applySample(actor.rig, sample);
      actor.driver.update({discontinuity: i === 0});
    }
    const sidePeak = {left: 0, right: 0};
    for (const name of names) {
      const [a, b] = actors.map(actor => actor.rig.bones[name].matrixWorld.elements);
      let delta = 0;
      for (let k = 0; k < 16; k++) delta = Math.max(delta, Math.abs(a[k] - b[k]));
      if (!Number.isFinite(delta)) throw Error('Nonfinite matrix');
      max.all = Math.max(max.all, delta);
      for (const side of sides) if (name.startsWith(side + 'WristR3_')) {
        max[side] = Math.max(max[side], delta);
        sidePeak[side] = Math.max(sidePeak[side], delta);
      }
    }
    for (const side of sides) if (sidePeak[side] !== 0) changed[side].push(i);
  }
  report.tracks[track] = {sha256: sha(raw), frames: frames.length, bonesPerFrame: names.length,
    matrixElementsCompared: frames.length * names.length * 16, maxAbsoluteMatrixDifference: max,
    changedHelperFrames: changed};
}
const output = process.argv[2];
if (!output) throw Error('Supply a JSON output path');
writeFileSync(output, JSON.stringify(report, null, 2) + '\n');

