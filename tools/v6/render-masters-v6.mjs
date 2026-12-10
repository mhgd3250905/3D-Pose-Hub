import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sampleTrack } from '../../drill-anim/specs/_draft-native8-r1.mjs';
import { forefootLimit } from '../../drill-anim/models/coach-v6j-joint-r3/runtime/rom.js';
import { parseArgs } from '../action-package-v3/render-masters.mjs';
import { run as renderMasters } from '../v5/render-masters-v5.mjs';

const self = fileURLToPath(import.meta.url);
const root = path.resolve(path.dirname(self), '../..');
const pointer = 'drill-anim/models/current-fitness-production.json';
const skinPath = 'tools/action-package-v3/skins/v6-toon.json';
const poseSampler = 'drill-anim/specs/_draft-native8-r1.mjs';
const read = file => fs.readFileSync(path.resolve(root, file));
const json = file => JSON.parse(read(file));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const normalize = bytes => Buffer.from(bytes.toString('utf8').replaceAll('\r\n', '\n'));

export function verifyV6Sources(selection = json(pointer)) {
  assert.equal(selection.format, 'pose-hub-fitness-production-pointer@1');
  assert.equal(selection.id, 'v6');
  assert.equal(selection.renderer, 'tools/v6/render-masters-v6.mjs');
  assert.equal(selection.profile, 'tools/v6/profile-v6.json');
  const bytes = normalize(read(selection.sourceManifest));
  assert.equal(sha(bytes), selection.sourceManifestSha256Lf, 'V6 source manifest changed');
  const manifest = JSON.parse(bytes);
  assert.equal(manifest.id, 'coach-v6j-joint-r3');
  const dir = path.posix.dirname(selection.sourceManifest);
  const files = Object.keys(manifest.files);
  for (const file of files) {
    const expected = manifest.files[file];
    const raw = read(path.posix.join(dir, file));
    const actual = file.endsWith('.glb') ? raw : normalize(raw);
    assert.equal(actual.length, expected.bytes, 'V6 source length differs: ' + file);
    assert.equal(sha(actual), expected.sha256, 'V6 source hash differs: ' + file);
  }
  return { dir, files };
}

function forefootSampler(spec) {
  const tracks = spec.v6?.forefoot;
  if (tracks === undefined) return () => null;
  assert.ok(tracks && typeof tracks === 'object' && !Array.isArray(tracks), 'v6.forefoot must map sides to track names');
  const duration = spec.timeline.duration;
  const [minimum, maximum] = forefootLimit[0];
  const channels = Object.entries(tracks).map(([side, name]) => {
    assert.ok(side === 'left' || side === 'right', 'Unexpected V6 forefoot side: ' + side);
    assert.ok(typeof name === 'string' && Object.hasOwn(spec.timeline.tracks, name), 'Unknown forefoot track: ' + name);
    const keys = spec.timeline.tracks[name];
    assert.ok(Array.isArray(keys) && keys.length > 0 && keys[0][0] === 0, 'Forefoot track must start at 0: ' + name);
    for (const [index, [time, degrees, easing]] of keys.entries()) {
      assert.ok(Number.isFinite(time) && time >= 0 && time <= duration && (!index || keys[index - 1][0] < time),
        'Invalid forefoot key time: ' + name);
      assert.ok(Number.isFinite(degrees) && degrees >= minimum && degrees <= maximum,
        'Forefoot angle out of range: ' + name);
      assert.ok(easing === undefined || ['cos', 'linear', 'hold', 'smooth'].includes(easing),
        'Unknown forefoot track easing: ' + easing);
      assert.ok(time !== duration || degrees === keys[0][1], 'Forefoot terminal key must match the first key');
    }
    return [side + 'Toe', keys];
  });
  return time => Object.fromEntries(channels.map(([joint, keys]) => [joint, sampleTrack(keys, duration, time)]));
}

export async function run(options) {
  assert.ok(!options.model && !options.skins && !options.layers && !options.crotchfix,
    'V6 uses its fixed display model, skin and correction stack');
  const selection = json(pointer);
  assert.ok(!options.profile || options.profile === 'default' || options.profile === 'v6' ||
    path.resolve(options.profile) === path.resolve(root, selection.profile), 'Choose the V6 composition profile');
  const { dir, files } = verifyV6Sources(selection);
  const model = dir + '/model/coach-v6j.glb';
  const profile = { ...json(selection.profile), sha256: sha(read(selection.profile)) };
  const skin = { ...json(skinPath), sha256: sha(read(skinPath)) };
  assert.equal(profile.format, 'pose-hub-package-profile@1');
  assert.equal(profile.id, 'v6');
  assert.deepEqual(profile.skins, [skin.id]);
  assert.deepEqual(profile.masters.layers, ['body']);
  assert.equal(profile.masters.fps, 30);
  assert.equal(skin.look.mode, 'toon-v6');

  // The injected modules must precede every consumer, including dynamic outline imports.
  const names = [
    'jointcorr.js', 'jointcorr-knee.js', 'jointcorr-hipabd.js', 'jointcorr-shoulder.js',
    'jointcorr-scap.js', 'jointcorr-crossbody.js', 'jointcorr-waist.js', 'jointcorr-spine.js',
    'jointtwist-neck.js', 'jointtwist-spine.js', 'jointtwist-limb.js', 'jointcorr-forefoot.js',
    'jointfix.js', 'wristfix-r3.js', 'ssoutline.js', 'toon-r6.js',
  ];
  const runtime = 'tools/v6/runtime/v6-hub.js';
  const modules = Object.fromEntries(names.map(name => ['v6/' + name, read(dir + '/runtime/' + name).toString('utf8')]));
  modules['v6/v6-hub.js'] = read(runtime).toString('utf8');
  const sources = [pointer, selection.renderer, selection.profile, selection.sourceManifest, skinPath, poseSampler, runtime,
    ...files.map(file => dir + '/' + file)];
  return renderMasters(options, {
    id: selection.id,
    productionModel: selection.productionModel,
    entry: selection.renderer,
    model, profile, skin, modules,
    assets: { glb: read(model).toString('base64'), rig: json(dir + '/rig.json') },
    sourceHashes: () => Object.fromEntries(sources.map(file => [file, sha(read(file))])),
    prepare(spec, recipe) {
      assert.ok(!spec.v5?.grip && !spec.v5?.grip2 && !spec.v5?.hubGraspHands,
        'This action uses a V5-specific hand mesh. A V6 hand adapter is required for ' + recipe.id);
      return forefootSampler(spec);
    },
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === self) {
  try {
    const report = await run(parseArgs(process.argv.slice(2)));
    console.log(JSON.stringify({ event: 'done', id: report.actionId, frames: report.frames.length, v6: report.v6.summary }));
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}
