// Read every packaged track through the against-the-manifest loader and its actual decoder.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {pathToFileURL, fileURLToPath} from 'node:url';

const root = path.resolve(process.argv[2] ?? fileURLToPath(new URL('../', import.meta.url)));
const packRoot = pathToFileURL(root + path.sep);
const readBytes = url => fs.readFile(url);
const opt = {packRoot, readBytes};
const sharedRuntime = new URL('media/_shared/r2-v40/r6/runtime/', packRoot);
const api = await import(new URL('all-r6.mjs', sharedRuntime));
const {readTrack} = await import(new URL('track.mjs', sharedRuntime));
const {resources} = await import(new URL('resources.mjs', sharedRuntime));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const src = resources(opt);
const manifestBytes = await readBytes(new URL('manifest.json', packRoot));
const manifest = JSON.parse(manifestBytes);
const checksums = new Map((await fs.readFile(new URL('SHA256SUMS', packRoot), 'utf8')).trimEnd().split('\n')
  .map(row => row.split('  ').reverse()));

assert.equal(checksums.size, manifest.files.length + 1);
assert.equal(checksums.get('manifest.json'), sha(manifestBytes));
for (const ref of manifest.files) {
  const bytes = await readBytes(new URL(ref.path, packRoot));
  assert.equal(bytes.length, ref.bytes, ref.path);
  assert.equal(sha(bytes), ref.sha256, ref.path);
  assert.equal(checksums.get(ref.path), ref.sha256, ref.path);
}

const rig = api.prepareR6Rig(await api.loadR6Model(opt));
function sampleFrames(count, apply) {
  for (const frame of new Set([0, Math.floor(count / 2), count - 1])) {
    apply(frame);
    assert.ok(Object.values(rig.bones).every(bone => bone.matrixWorld.elements.every(Number.isFinite)));
  }
}
let frames = 0;
let tracks = 0;
let sceneControls = 0;
for (const action of manifest.actions) {
  const descriptor = await api.loadActionDescriptor({...opt, actionId: action.id});
  if (action.id === 'breaking-airflare') {
    assert.equal(descriptor.pantsLayers, 'af-r7+v3.1');
    await assert.rejects(api.createR6FrameReader({...opt, rig, descriptor}), /createR6AFPlayback/);
    for (const name of ['full', 'loop']) {
      const section = descriptor[name];
      const clip = await readTrack(rig, src, section.source, section.helperTrack);
      sampleFrames(section.frames, clip.apply);
      frames += section.frames;
      tracks++;
    }
  } else {
    assert.equal(descriptor.pantsLayers, 'off');
    await assert.rejects(api.createR6AFPlayback({...opt, rig, descriptor}), /Invalid R6 action descriptor/);
    const player = await api.createR6FrameReader({...opt, rig, descriptor});
    const controls = await api.loadR6SceneControls({...opt, descriptor});
    if (controls) sceneControls++;
    sampleFrames(player.track.count, player.setFrame);
    assert.throws(() => player.setFrame(-1), RangeError);
    frames += player.track.count;
    tracks++;
  }
}
assert.equal(manifest.actions.length, 300);
assert.equal(manifest.bakedActions, 300);
assert.equal(tracks, 301);
assert.equal(frames, 74319);
assert.equal(sceneControls, 25);
console.log(JSON.stringify({actions: manifest.actions.length, tracks, frames, sceneControls,
  manifestSha256: sha(manifestBytes), files: manifest.files.length + 2}));
