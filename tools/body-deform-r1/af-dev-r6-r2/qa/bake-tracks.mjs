// Bake the full and closed-loop tracks with the frozen r5 palm driver.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {constants, zstdCompressSync, zstdDecompressSync} from 'node:zlib';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepare, primaryJointNames, applySample} from '../../rig.mjs';
import {variants, createDriver} from '../../variants.mjs';

const driverCommit = '042107bfa54c6fc90b6aececbd65ebfa804acbba';
const fullSha = '2d2a4011ce3766860af98edf652ffd0cbaa0b496e5624d4a3afc7951bb75939a';
const orderSha = 'a82ef46d2b1a41518045a805dd80b15cd2267f192df52024eb930d305204a375';
const base = new URL('../../', import.meta.url);
const frozenAssets = new URL('af-dev-r6-r1/assets/', base);
const targetAssets = new URL('../assets/', import.meta.url);
const config = variants.palm;
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const read = name => fs.readFileSync(new URL(name, base));
const pinned = name => execFileSync('git', ['show', `${driverCommit}:tools/body-deform-r1/${name}`],
  {cwd: base, maxBuffer: 12e6});
const lf = bytes => Buffer.from(bytes.toString('utf8').replaceAll('\r\n', '\n'));

for (const name of ['rig.mjs', 'variants.mjs', 'round3/r3/runtime.mjs', config.runtime, config.model, config.rules]) {
  const bytes = read(name), expected = pinned(name);
  if (!bytes.equals(expected) && !(name.endsWith('.mjs') && lf(bytes).equals(expected))) {
    throw Error(`Frozen driver input changed: ${name}`);
  }
}
if (new Uint8Array(new Uint32Array([1]).buffer)[0] !== 1) throw Error('Little-endian packing required');
if (process.argv.length > 3 || (process.argv[2] && process.argv[2] !== '--verify')) {
  throw Error('Usage: node bake-tracks.mjs [--verify]');
}
const verifyOnly = process.argv[2] === '--verify';
const model = read(config.model);
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const makeRig = async () => prepare((await loader.parseAsync(
  model.buffer.slice(model.byteOffset, model.byteOffset + model.byteLength), '')).scene);

async function bake(track, laps) {
  const rig = await makeRig();
  const names = Object.keys(rig.bones).filter(name => !primaryJointNames.includes(name));
  if (names.length !== 64 || sha(JSON.stringify(names)) !== orderSha) throw Error('Helper order changed');
  const helpers = names.map(name => rig.bones[name]);
  const driver = await createDriver('palm', THREE, rig.root, name => JSON.parse(read(name)));
  const stride = 10 * helpers.length;
  const exact = new Float64Array(track.count * stride);
  const recorded = new Float32Array(exact.length);
  const row = new Float64Array(stride);
  for (let lap = 0; lap < laps; lap++) {
    for (const [frame, sample] of track.frames.entries()) {
      applySample(rig, sample);
      driver.update({discontinuity: lap === 0 && frame === 0});
      for (const [i, bone] of helpers.entries()) {
        const k = i * 10;
        bone.position.toArray(row, k);
        bone.quaternion.toArray(row, k + 3);
        bone.scale.toArray(row, k + 7);
      }
      const start = frame * stride;
      if (!row.every(Number.isFinite)) throw Error(`Non-finite helper at ${frame}`);
      if (lap === 0) {
        exact.set(row, start);
        recorded.set(row, start);
      } else if (!row.every((value, i) => Object.is(value, exact[start + i]))) {
        throw Error(`Driver history changed after wrapping at ${frame}`);
      }
    }
  }
  return Buffer.from(recorded.buffer);
}

function put(name, bytes) {
  const url = new URL(name, targetAssets);
  if (fs.existsSync(url)) {
    if (!fs.readFileSync(url).equals(bytes)) throw Error(`Existing asset differs: ${name}`);
  } else if (verifyOnly) {
    throw Error(`Missing asset: ${name}`);
  } else {
    fs.writeFileSync(url, bytes, {flag: 'wx'});
  }
}

const plans = [
  {kind: 'full', suffix: '-r5', frames: 661, laps: 1},
  {kind: 'loop', suffix: '-loop-r1-r5', frames: 248, laps: 4},
];
const receipts = {};
for (const {kind, suffix, frames, laps} of plans) {
  const oldStem = 'breaking-airflare-r9f' + suffix;
  const prior = JSON.parse(fs.readFileSync(new URL(`${oldStem}.helper.json`, frozenAssets)));
  const priorBytes = fs.readFileSync(new URL(`${oldStem}.source.json`, frozenAssets));
  if (sha(priorBytes) !== prior.sourceSha256 || sha(await bake(JSON.parse(priorBytes), laps)) !== prior.file.decodedSha256) {
    throw Error(`Could not reproduce frozen r9f ${kind} helper bytes`);
  }

  const stem = 'breaking-airflare-r9g' + suffix;
  const bytes = fs.readFileSync(new URL(`${stem}.source.json`, targetAssets));
  const track = JSON.parse(bytes);
  const sourceSha256 = sha(bytes);
  if (track.id !== 'breaking-airflare' || track.fps !== 120 || track.count !== frames || track.frames.length !== frames) {
    throw Error(`Unexpected r9g ${kind} source track`);
  }
  if (kind === 'full' && (bytes.length !== 687330 || sourceSha256 !== fullSha)) throw Error('Unexpected r9g source checksum');
  if (kind === 'loop' && (track.loop?.period !== 248 || track.loop?.srcRange?.join() !== '246,493' || track.loop.srcSha256 !== fullSha)) {
    throw Error('Unexpected r9g loop revision');
  }
  const raw = await bake(track, laps);
  const compressed = zstdCompressSync(raw, {params: {[constants.ZSTD_c_compressionLevel]: 13}});
  if (!zstdDecompressSync(compressed).equals(raw)) throw Error(`Incomplete compression round trip: ${kind}`);
  const manifest = {
    format: 'posehub.helper-track/1', action: track.id, frames, fps: track.fps,
    trackContentSha256: sha(JSON.stringify(track)), sourceSha256, modelSha256: sha(model),
    driverSha256: sha(pinned(config.runtime)), orderSha256: orderSha,
    file: {path: `assets/${stem}.helper.bin`, bytes: compressed.length,
      sha256: sha(compressed), decodedSha256: sha(raw)},
  };
  put(`${stem}.helper.bin`, compressed);
  put(`${stem}.helper.json`, Buffer.from(JSON.stringify(manifest, null, 2) + '\n'));
  receipts[kind] = {frames, laps, sourceSha256, helpers: 64, decodedSha256: manifest.file.decodedSha256,
    reproducedR9fDecodedSha256: prior.file.decodedSha256};
}
console.log(JSON.stringify(receipts, null, 2));
