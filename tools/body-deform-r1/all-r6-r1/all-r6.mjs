// Package adapter for an existing V5 renderer. The AF layers have their own entry point.
import {asBuffer, resources, sha256} from './resources.mjs';
import {prepareRig as prepareR6Rig} from './rig.mjs';
import {readTrack} from './track.mjs';
import {createAFPlayback, installR6, loadAFModel} from './index.mjs';

export {prepareR6Rig};

const version = 'all-r6-r1';
const afId = 'breaking-airflare';
const afLayers = 'af-r7+v3.1';
const shared = 'media/_shared/r2-v40/r6/';
const localRoot = new URL('../../../../../', import.meta.url);

function rootOptions({packRoot = localRoot, readBytes} = {}) {
  const root = new URL(packRoot, localRoot);
  if (!root.pathname.endsWith('/')) root.pathname += '/';
  return {packRoot: root, readBytes};
}

function sharedOptions(options) {
  const {packRoot, readBytes} = rootOptions(options);
  return {packRoot: new URL(shared, packRoot), readBytes};
}

export async function readR6ModelBytes(options) {
  return asBuffer(await resources(sharedOptions(options)).verified('model'));
}

export function loadR6Model(options) {
  return loadAFModel(sharedOptions(options));
}

function checkDescriptor(descriptor, actionId) {
  if (!descriptor || descriptor.format !== 'posehub.motion-deformation/1' || descriptor.version !== version ||
      descriptor.actionId !== actionId || descriptor.pathBase !== 'packageRoot' ||
      descriptor.pantsLayers !== (actionId === afId ? afLayers : 'off')) {
    throw Error(`Invalid R6 action descriptor: ${actionId}`);
  }
}

export async function loadActionDescriptor({actionId, ...options}) {
  if (!/^[A-Za-z0-9_-]+$/.test(actionId)) throw Error('Invalid action ID');
  const src = resources(rootOptions(options));
  const manifest = await src.json('manifest.json');
  if (manifest.id !== version) throw Error('Unexpected R6 package manifest');
  const row = manifest.actions.find(row => row.id === actionId);
  if (!row?.deformation) throw Error(`No verified helper track for ${actionId}`);
  const descriptor = await src.json(row.deformation);
  checkDescriptor(descriptor, actionId);
  return descriptor;
}

async function verifiedClip(descriptor, clip, options) {
  const section = descriptor[clip];
  if (!section) throw Error(`R6 descriptor has no ${clip} track`);
  const src = resources(rootOptions(options));
  const [track, manifest, bytes] = await Promise.all([
    src.json(section.source), src.json(section.helperTrack), src.read(section.helperData.path),
  ]);
  if (track.id !== descriptor.actionId || track.count !== section.frames || track.fps !== section.fps ||
      manifest.sourceSha256 !== section.source.sha256 ||
      ['path', 'bytes', 'sha256'].some(key => manifest.file[key] !== section.helperData[key]) ||
      bytes.byteLength !== section.helperData.bytes || await sha256(bytes) !== section.helperData.sha256) {
    throw Error(`R6 ${clip} source and helper do not match`);
  }
  return {track, helperTrack: {manifest, bytes}};
}

/** Bind the source pose and its helper transforms. The host owns its old lights, props and pants policy. */
export async function createR6FrameReader({rig, descriptor, ...options}) {
  checkDescriptor(descriptor, descriptor?.actionId);
  if (descriptor.actionId === afId) throw Error('Use createR6AFPlayback for Air Flare');
  const {track, helperTrack} = await verifiedClip(descriptor, 'full', options);
  const decoded = await readTrack(rig, resources(rootOptions(options)), track, helperTrack);
  return {track, setFrame(frame) {
    if (!Number.isInteger(frame) || frame < 0 || frame >= track.count) throw RangeError('Invalid R6 source frame');
    decoded.apply(frame);
  }};
}

/** Archived native-finger controls for the original host hand adapter. Head is already in the source pose. */
export async function loadR6SceneControls({descriptor, ...options}) {
  checkDescriptor(descriptor, descriptor?.actionId);
  const {sceneControls, frames, fps} = descriptor.full;
  if (!sceneControls) return null;
  const data = await resources(rootOptions(options)).json(sceneControls);
  if (data.format !== 'posehub.v5-archive-controls/1' || data.id !== descriptor.actionId ||
      data.count !== frames || data.fps !== fps || data.headRotationAppliedInTrack !== true) {
    throw Error('R6 scene controls differ from the paired source track');
  }
  return data;
}

/** Install only the pinned visual table on an already styled, compatible host actor. */
export function installR6Appearance({rig, renderer, ...options}) {
  return installR6(rig, renderer, sharedOptions(options));
}

/** Air Flare alone uses the legacy R7 and v3.1 dynamic pants layers. */
export async function createR6AFPlayback({rig, root, renderer, descriptor, ...options}) {
  checkDescriptor(descriptor, afId);
  const input = await verifiedClip(descriptor, 'full', options);
  const player = await createAFPlayback({rig, root, renderer, ...sharedOptions(options), ...input});
  return {player, async setClip(name) {
    if (name !== 'full' && name !== 'loop') throw Error('Invalid Air Flare clip');
    const {track, helperTrack} = await verifiedClip(descriptor, name, options);
    await player.setTrack(track, helperTrack);
  }};
}
