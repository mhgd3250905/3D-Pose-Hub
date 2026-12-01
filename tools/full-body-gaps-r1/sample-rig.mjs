import fs from 'node:fs';
import vm from 'node:vm';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { warpModelV3 } from '../../runtime/src/body-warp-v3.js';
import { createCoachMotion } from '../../runtime/src/coach-motion.js';

const read = name => fs.readFileSync(new URL('../../' + name, import.meta.url));

/** Evaluate the action with the production pose solver and the armfix skeleton on the CPU. */
export async function createRigSampler() {
  const source = read('runtime/public/coach/flare-coach.glb');
  const { scene } = await new GLTFLoader().parseAsync(
    source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength), '');
  const rig = JSON.parse(read('runtime/public/coach-v3-armfix-r1/coach-rig.json'));
  warpModelV3(THREE, scene, JSON.parse(read('runtime/public/coach/coach-rig.json')), rig);
  const motion = createCoachMotion({ model: scene, rigData: rig });
  const window = { __toonT: THREE, __setRelax() {}, __toonUni: { uRelax: { value: null } } };
  const viewer = { motion, coach: scene };
  vm.runInNewContext(read('drill-anim/page/engine.js').toString(), { window, structuredClone, flareInspector: { viewer } });
  const engine = window.__drill;
  engine.init();
  engine.captureRestBoneQ();
  engine.selectModelProfile = () => {};
  return { scene, engine, motion, sample(spec, time) {
    engine.applyAt(spec, time, null);
    return { ...motion.getMetrics().joints, ...engine._jo };
  } };
}
