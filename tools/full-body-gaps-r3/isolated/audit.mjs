import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { loadTheme } from '../../../drill-anim/lib/config.mjs';
import { checkRecipe } from '../../preview-current-model.mjs';
import { loadRecipe, openScene, stageAt } from '../../action-package-v3/recipe-scene.mjs';
import { CROTCHFIX_MODULE, loadCrotchFix, resolveCrotchFix } from '../../v5/crotchfix-default.mjs';

const [output, ...recipes] = process.argv.slice(2);
if (!output || !recipes.length) throw Error('Usage: audit.mjs OUT RECIPE [RECIPE...]');
const actions = [];
for (const file of recipes) {
  const approved = await checkRecipe(file);
  const loaded = await loadRecipe(file);
  const { source, prepared } = loaded;
  const id = prepared.recipe.id;
  const shape = JSON.stringify({ model: prepared.recipe.model, hands: prepared.handSetup,
    corrections: prepared.recipe.jointCorrections });
  if (actions.length && actions[0].shape !== shape) throw Error('This batch requires identical authoring models, hand setup and joint corrections');
  const crotch = loadCrotchFix(resolveCrotchFix({ id, source, recipe: prepared.recipe }).version);
  actions.push({ file, approved, loaded, id, shape, crotch });
}
const runtime = 'tools/v5/runtime';
const mods = Object.fromEntries(['vendor/meshopt_decoder.module.js', 'wristfix-r2.js', 'toon-r6.js', 'v5-hub.js',
  CROTCHFIX_MODULE].map(name => [path.basename(name), fs.readFileSync(path.join(runtime, name), 'utf8')]));
const glb = fs.readFileSync(path.join(runtime, 'model/coach-v3r3-wristfix.glb'));
const size = 900;
const theme = loadTheme();
const common = { pageErrors: [] };
fs.mkdirSync(output, { recursive: true });
console.log(JSON.stringify({ event: 'opening-scene', firstAction: actions[0].id }));
const { browser, page } = await openScene(actions[0].loaded, { size, theme, report: common });
console.log(JSON.stringify({ event: 'scene-ready', renderer: common.actualRuntime?.renderer }));
try {
  await page.evaluate(async ({ glb, mods }) => {
    const src = await (await fetch('/src/viewer.js')).text();
    const vite = src.match(/three\.js\?v=(\w+)/)[1];
    const deps = location.origin + '/node_modules/.vite/deps/';
    const three = deps + 'three.js?v=' + vite;
    const loader = deps + 'three_addons_loaders_GLTFLoader__js.js?v=' + vite;
    const url = {};
    for (const [name, code] of Object.entries(mods)) {
      const fixed = code.replace(/(from\s*|import\s*\s*\(\s*)(['"])([^'"]+)\2/g, (match, prefix, quote, source) => {
        const resolved = source === 'three' ? three : source.includes('/GLTFLoader.js')
          ? loader : url[source.split('/').at(-1)];
        if (!resolved) throw Error('V5 module imports unknown library: ' + source);
        return prefix + quote + resolved + quote;
      });
      url[name] = URL.createObjectURL(new Blob([fixed], { type: 'text/javascript' }));
    }
    const model = Uint8Array.from(atob(glb), ch => ch.charCodeAt(0));
    const v5 = await import(url['v5-hub.js']);
    const patcher = await import(url['crotchfix-v5-r1.js']);
    const authoringVisibility = new Map();
    flareInspector.viewer.coach.traverse(object => authoringVisibility.set(object, object.visible));
    window.installIsolatedPreview = async ({ source, size, scale, theme, patch, reuseAuthoringScene }) => {
      const viewer = flareInspector.viewer;
      if (window.__v5) {
        const previous = window.__v5;
        viewer.scene.remove(previous.root, previous.sun, previous.plane);
      }
      if (!reuseAuthoringScene) {
        for (const prop of __props.list) viewer.scene.remove(prop);
        __props.list.length = 0;
        __props.anchors = {};
        for (const [object, visible] of authoringVisibility) object.visible = visible;
        viewer.motion.reset();
        for (const prop of source.props) __props.add(theme, prop);
        if (source.camera.fov) {
          viewer.camera.fov = source.camera.fov;
          viewer.camera.updateProjectionMatrix();
        }
        __drill.setupCamera(source, size);
        const camera = __drill.cam0;
        camera.pos.copy(camera.tgt.clone().add(camera.pos.clone().sub(camera.tgt).multiplyScalar(scale)));
      }
      const setup = await v5.installV5({ glb: model.buffer, groundShadow: false, grip: source.v5?.grip ?? null });
      if (patch) setup.crotchFix = patcher.applyCrotchFixV5({ root: window.__v5.root, patch });
      return setup;
    };
  }, { glb: glb.toString('base64'), mods });
  for (const action of actions) {
    const { prepared, source } = action.loaded;
    console.log(JSON.stringify({ event: 'loading-preview', id: action.id }));
    const setup = await page.evaluate(args => window.installIsolatedPreview(args), {
      source, size, theme, scale: prepared.cameraScale, patch: action.crotch?.patch,
      reuseAuthoringScene: action === actions[0],
    });
    const duration = Math.round(source.timeline.duration * 30);
    const mainFrame = Math.round(source.stillAt * 30);
    const frames = [0, mainFrame, duration - 1, duration];
    const receipts = [];
    let warm = null;
    const dir = path.join(output, action.id);
    fs.mkdirSync(dir, { recursive: false });
    for (const frame of frames) {
      const staged = await stageAt(page, source, frame / 30, warm);
      warm = staged.x;
      const rendered = await page.evaluate(() => {
        const V = window.__v5;
        const posed = V.pose();
        return { posed, png: V.render(), contextLost: flareInspector.viewer.renderer.getContext().isContextLost() };
      });
      if (rendered.contextLost || common.pageErrors.length) throw Error('V5 preview could not render: ' + common.pageErrors.join('; '));
      const bytes = Buffer.from(rendered.png.substring(rendered.png.indexOf(',') + 1), 'base64');
      const file = path.join(dir, String(frame).padStart(4, '0') + '.png');
      fs.writeFileSync(file, bytes, { flag: 'wx' });
      receipts.push({ frame, file, sha256: createHash('sha256').update(bytes).digest('hex'),
        posed: rendered.posed, warnings: staged.warn });
    }
    const v5ModelSha256 = createHash('sha256').update(glb).digest('hex');
    fs.writeFileSync(path.join(dir, 'receipt.json'), JSON.stringify({
      actionId: action.id, sampleFrame: mainFrame, file: action.file, model: action.approved.version,
      specSha256Lf: prepared.recipe.specSha256Lf, recipeSha256: prepared.recipeSha256, v5ModelSha256,
      setup, actualRuntime: common.actualRuntime, receipts,
    }, null, 2) + '\n', { flag: 'wx' });
    console.log(JSON.stringify({ id: action.id, file: receipts[1].file, sha256: receipts[1].sha256 }));
  }
} finally {
  await browser.close();
}
