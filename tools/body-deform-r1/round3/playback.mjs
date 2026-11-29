import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {applySample, installLayers, prepare} from '../rig.mjs';
import {createDriver, variants} from '../variants.mjs';

const base = new URL('../', import.meta.url);
async function asset(file) {
  const response = await fetch(new URL(file, base));
  if (!response.ok) throw Error(file + ' HTTP ' + response.status);
  return response;
}

export async function loadActor(key, renderer, camera, {baked=false}={}) {
  if (!Object.hasOwn(variants, key)) throw Error('未知模型版本 ' + key);
  const config = variants[key];
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const {scene: root} = await loader.loadAsync(new URL(config.model, base).href);
  const scene = new THREE.Scene();
  scene.add(root);
  const rig = prepare(root);
  const {applyToon} = await import('../reference/toon-r5.js');
  const toon = applyToon({scene, ...rig, skinned: rig.meshes, renderer, camera});
  if (config.outline && rig.meshes[0].geometry.hasAttribute('olW')) {
    const {applyApprovedOutline} = await import('../r2/toon-outline.mjs');
    applyApprovedOutline(rig.meshes, await (await asset(config.outline)).arrayBuffer());
  }
  await toon.hairReady;
  const driver = baked ? null : await createDriver(key, THREE, root, async file => (await asset(file)).json());
  const layers = config.layers && !baked ? await installLayers(rig, scene) : [];
  return {scene, rig, driver, layers};
}

export function bindTrack(actor, track) {
  let current = -1;
  const last = track.frames.length - 1;
  return {
    get frame() { return current; },
    advance(frame) {
      if (!Number.isInteger(frame) || frame < 0 || frame > last) throw RangeError('无效轨道帧');
      // Rebuild twist history on backward seeks. Consume skipped source ticks
      // at a slow display refresh, then render the final pose once.
      if (frame < current) current = -1;
      while (current < frame) {
        current++;
        applySample(actor.rig, track.frames[current]);
        actor.driver?.update({discontinuity: current === 0});
      }
    }
  };
}

export async function loadAirFlare() {
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
  const origin = 'https://raw.githubusercontent.com/mhgd3250905/3D-Pose-Hub/1d689bdc08c0a25b7baa1d9f4e918485f5351269/tools/v5/breaking/release/breaking-airflare-r9f.json';
  let response = await fetch(local ? new URL('round3/af-r9f.json', base) : origin);
  if (local && !response.ok) response = await fetch(origin);
  if (!response.ok) throw Error('AF r9f HTTP ' + response.status);
  const bytes = await response.arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  if (Array.from(digest, n => n.toString(16).padStart(2, '0')).join('') !==
      '5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351') throw Error('AF r9f 轨道校验失败');
  return JSON.parse(new TextDecoder().decode(bytes));
}
