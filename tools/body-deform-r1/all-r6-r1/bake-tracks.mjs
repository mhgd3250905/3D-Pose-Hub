// Bake auxiliary joints for the published pose samples without changing the source files.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {constants, zstdCompressSync, zstdDecompressSync} from 'node:zlib';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepare, primaryJointNames, applySample} from '../rig.mjs';
import {variants, createDriver} from '../variants.mjs';

const driverCommit = '042107bfa54c6fc90b6aececbd65ebfa804acbba';
const catalogHash = '9623cbfb7a639c65654f340b1011c88ae73670c234859f4247ac5cf6a77715be';
const modelHash = '3f57e05305df4e04dcbf2cb5b44a30020eea6001943083d8e51a21fc865f5c77';
const orderHash = 'a82ef46d2b1a41518045a805dd80b15cd2267f192df52024eb930d305204a375';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const body = new URL('../', import.meta.url);
const afPackage = new URL('af-dev-r6-r2/assets/', body);
const read = name => fs.readFileSync(new URL(name, body));
const bakedAF = {
  'track': 'breaking-airflare-r9g-r5',
  'loop': 'breaking-airflare-r9g-loop-r1-r5',
};
const AF = 'breaking-airflare';
const expectedRotations = primaryJointNames.filter(name => !name.endsWith('Patella'));

function pinDriver() {
  const {rules, runtime, model} = variants.palm;
  for (const name of ['rig.mjs', 'variants.mjs', 'round3/r3/runtime.mjs', rules, runtime, model]) {
    const expected = execFileSync('git', ['show', `${driverCommit}:tools/body-deform-r1/${name}`],
      {cwd: body, maxBuffer: 12e6});
    const input = read(name);
    if (!input.equals(expected) && !(name.endsWith('.mjs') && Buffer.from(input.toString().replaceAll('\r\n', '\n')).equals(expected))) {
      throw Error(`Baking input differs from ${driverCommit}: ${name}`);
    }
  }
  const bytes = read(model);
  if (sha(bytes) !== modelHash) throw Error('Unexpected R6 base GLB');
  return {bytes, driverHash: sha(read(runtime))};
}

function finiteVector(values, size) {
  return Array.isArray(values) && values.length === size && values.every(Number.isFinite);
}

function parseTrack(bytes, id) {
  const track = JSON.parse(bytes);
  if (track.id !== id || !Number.isInteger(track.fps) || track.fps < 1 ||
      !Number.isInteger(track.count) || track.count < 1 || track.count !== track.frames?.length) {
    throw Error(`${id}: invalid track identity, rate, or count`);
  }
  for (const [index, sample] of track.frames.entries()) {
    if (!finiteVector(sample.p, 3) || expectedRotations.some(bone =>
      !finiteVector(sample.q?.[bone], 4) || Math.abs(Math.hypot(...sample.q[bone]) - 1) > 1e-4) ||
      Object.entries(sample.offsets ?? {}).some(([bone, delta]) => !primaryJointNames.includes(bone) || !finiteVector(delta, 3))) {
      throw Error(`${id}: invalid sampled pose at frame ${index}`);
    }
  }
  return track;
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

async function bakeTrack(track, model) {
  const bytes = model.bytes;
  const gltf = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  const rig = prepare(gltf.scene);
  const names = Object.keys(rig.bones).filter(name => !primaryJointNames.includes(name));
  if (names.length !== 64 || sha(JSON.stringify(names)) !== orderHash) throw Error('Incorrect helper order');
  const bones = names.map(name => rig.bones[name]);
  const driver = await createDriver('palm', THREE, rig.root, name => JSON.parse(read(name)));
  const stride = bones.length * 10;
  const data = new Float32Array(track.frames.length * stride);
  for (const [frame, sample] of track.frames.entries()) {
    applySample(rig, sample);
    driver.update({discontinuity: frame === 0});
    const start = frame * stride;
    for (const [index, bone] of bones.entries()) {
      const offset = start + index * 10;
      bone.position.toArray(data, offset);
      bone.quaternion.toArray(data, offset + 3);
      bone.scale.toArray(data, offset + 7);
    }
  }
  if (!data.every(Number.isFinite)) throw Error('Baked helper stream contains NaN or infinity');
  return Buffer.from(data.buffer);
}

function encode(value) {
  return JSON.stringify(value, null, 2) + '\n';
}

async function writeTrack(id, stem, sourceBytes, output, model) {
  const track = parseTrack(sourceBytes, id);
  const raw = await bakeTrack(track, model);
  const decodedSha256 = sha(raw);
  let data = zstdCompressSync(raw, {params: {[constants.ZSTD_c_compressionLevel]: 13}});
  if (id === AF) {
    const prefix = bakedAF[stem];
    const previous = JSON.parse(fs.readFileSync(new URL(`${prefix}.helper.json`, afPackage)));
    if (previous.sourceSha256 !== sha(sourceBytes) || previous.file.decodedSha256 !== decodedSha256) {
      throw Error('AF source/helper differs from af-dev-r6-r2');
    }
    data = fs.readFileSync(new URL(`${prefix}.helper.bin`, afPackage));
    if (sha(data) !== previous.file.sha256) throw Error('Frozen AF helper file changed');
  }
  if (!zstdDecompressSync(data).equals(raw)) throw Error(`${id}: compression round trip differs`);
  const prefix = `media/${id}/r2-v40/r6`;
  const descriptor = {format: 'posehub.helper-track/1', action: id, frames: track.count, fps: track.fps,
    trackContentSha256: sha(JSON.stringify(track)), sourceSha256: sha(sourceBytes), modelSha256: modelHash,
    driverSha256: model.driverHash, orderSha256: orderHash,
    file: {path: `${prefix}/${stem}.helper.bin`, bytes: data.length, sha256: sha(data), decodedSha256}};
  const folder = path.join(output, prefix);
  fs.mkdirSync(folder, {recursive: true});
  for (const [name, bytes] of [[`${stem}.source.json`, sourceBytes], [`${stem}.helper.bin`, data],
    [`${stem}.helper.json`, encode(descriptor)]]) {
    const target = path.join(folder, name);
    if (fs.existsSync(target)) {
      if (!fs.readFileSync(target).equals(Buffer.from(bytes))) throw Error(`Existing payload differs: ${target}`);
    } else {
      fs.writeFileSync(target, bytes, {flag: 'wx'});
    }
  }
  return {id, stem, frames: track.count, fps: track.fps, sourceSha256: descriptor.sourceSha256,
    helperSha256: descriptor.file.sha256, decodedSha256};
}

async function main() {
  const [catalogPath, tracks, output] = process.argv.slice(2);
  if (!catalogPath || !tracks || !output || process.argv.length !== 5) {
    throw Error('Usage: node bake-tracks.mjs <r2-v39-catalog.json> <tracks-dir> <package-output>');
  }
  const catalogBytes = fs.readFileSync(catalogPath);
  const catalog = JSON.parse(catalogBytes);
  if (sha(catalogBytes) !== catalogHash || catalog.pack !== 'r2-v39' ||
      new Set(catalog.actions.map(action => action.id)).size !== 300 || catalog.actions.length !== 300) {
    throw Error('Expected all 300 IDs from r2-v39');
  }
  if (new Uint8Array(new Uint32Array([1]).buffer)[0] !== 1) throw Error('Little-endian storage required');
  const model = pinDriver();
  const baked = [];
  const exceptions = [];
  for (const [index, {id}] of catalog.actions.entries()) {
    if (!/^[A-Za-z0-9_-]+$/.test(id)) throw Error(`Unexpected action ID: ${id}`);
    try {
      const bytes = id === AF ? fs.readFileSync(new URL(`${bakedAF.track}.source.json`, afPackage))
        : fs.readFileSync(path.join(tracks, `${id}.source.json`));
      baked.push(await writeTrack(id, 'track', bytes, output, model));
      if (id === AF) {
        const loop = fs.readFileSync(new URL(`${bakedAF.loop}.source.json`, afPackage));
        baked.push(await writeTrack(id, 'loop', loop, output, model));
      }
    } catch (error) {
      exceptions.push({id, reason: error.message});
    }
    if ((index + 1) % 25 === 0) console.log(`${index + 1}/300 actions inspected`);
  }
  fs.writeFileSync(path.join(output, 'bake-receipt.json'), encode({driverCommit, modelHash, baked, exceptions}));
  console.log(`${baked.filter(row => row.stem === 'track').length}/300 action tracks baked; ${exceptions.length} exceptions`);
  if (exceptions.length) process.exitCode = 1;
}

await main();
