import fs from 'node:fs';
import { registerHooks } from 'node:module';
import vm from 'node:vm';
import * as T from 'three';
import { prepareRecipe } from '../../action-completion-v3-r2/recipe.mjs';
import { createRigSampler } from '../../full-body-gaps-r1/sample-rig.mjs';
import { loadCrotchFix, resolveCrotchFix } from '../../v5/crotchfix-default.mjs';
import { applyCrotchFixV5 } from '../../v5/runtime/crotchfix-v5-r1.js';
import { installMeasurement } from './measure.mjs';
import { createStairR2Measurement } from './stair-r2-measure.mjs';

const [recipePath, out, strideArg = '4'] = process.argv.slice(2);
if (!recipePath || !out) throw Error('Usage: contacts.mjs RECIPE OUT_JSON [FRAME_STRIDE]');
const stride = Number(strideArg);
if (!Number.isInteger(stride) || stride <= 0) throw Error('Frame stride must be a positive integer');
const { spec, recipe } = await prepareRecipe(recipePath);
const rig = await createRigSampler();
const scene = new T.Scene();
scene.add(rig.scene);
const viewer = { scene, coach: rig.scene, motion: rig.motion, renderer: { shadowMap: {} }, camera: new T.PerspectiveCamera() };
globalThis.window = { __toonT: T };
globalThis.__toonT = T;
globalThis.location = { search: '' };
globalThis.flareInspector = { viewer };
rig.engine.applyAt(spec, 0, null);
for (const file of ['props.js', 'props-chair.js']) {
  const source = fs.readFileSync(new URL('../../../drill-anim/page/' + file, import.meta.url), 'utf8');
  vm.runInNewContext(source, { window, flareInspector });
}
const theme = { props: { base: '#454850', rim: '#eeeeee' } };
for (const props of spec.props) window.__props.add(theme, props);
globalThis.__props = window.__props;
scene.updateMatrixWorld(true);
const hook = registerHooks({ resolve(name, context, next) {
  return next(name === 'three/addons/GLTFLoader.js' ? 'three/addons/loaders/GLTFLoader.js' : name, context);
} });
const model = fs.readFileSync(new URL('../../v5/runtime/model/coach-v3r3-wristfix.glb', import.meta.url));
let setup;
try {
  const { installV5 } = await import('../../v5/runtime/v5-hub.js');
  setup = await installV5({ glb: model.buffer.slice(model.byteOffset, model.byteOffset + model.byteLength),
    groundShadow: false, grip: spec.v5?.grip ?? null });
} finally { hook.deregister(); }
const route = resolveCrotchFix({ id: recipe.id, recipe, source: spec });
if (route.version) applyCrotchFixV5({ root: window.__v5.root, patch: loadCrotchFix(route.version).patch });
const measureStairR2 = spec.id === 'h-stair-single-leg-full-range-calf-raise-r2'
  ? createStairR2Measurement(window.__v5, window.__props.list) : null;
if (!measureStairR2) installMeasurement();
const end = Math.round(spec.timeline.duration * 30);
const frames = [...new Set([...Array.from({ length: Math.ceil(end / stride) }, (_, i) => i * stride),
  ...spec.keyFrames.map(t => Math.round(t * 30)), end])].sort((a, b) => a - b);
const results = [];
let warm = null;
for (const frame of frames) {
  const solved = rig.engine.applyAt(spec, frame / 30, warm);
  warm = solved.x;
  window.__props.update();
  scene.updateMatrixWorld(true);
  const joints = rig.motion.getMetrics().joints;
  const measured = measureStairR2 ? measureStairR2() : window.measureIsolatedR3(recipe.id);
  results.push({ frame, warnings: solved.warn, joints, ...measured });
  if (frame % 60 === 0) console.log(recipe.id, frame, JSON.stringify(measured.metric));
}
fs.writeFileSync(out, JSON.stringify({ id: recipe.id, setup, spec: recipe.spec, specSha256Lf: recipe.specSha256Lf, results }));
console.log(recipe.id, 'sample count', results.length);
