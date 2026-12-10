// EP.948 keypoints export (solve-only, no render): project the hub joints of a recipe onto the master camera.
//   node video-assets/ep948/scripts/export_keypoints.mjs --recipe <recipe.json> --out <file.json> --clip <key> [--size 720] [--frames all|0,36,...]
// Output = the workbench's delivered keypoints (pose-hub-vid-keypoints@1): pixel coordinates of the top RGB half.
// The hub joints are the ones the V5 renderer copies the pose from (maxPosErr 0 in the V5 layer-manifest), so the
// projected points land on the V5 picture. Run it only when no render is active (one GPU job at a time).
import fs from 'node:fs';
import path from 'node:path';
import { loadRecipe, openScene, stageAt } from '../../../tools/action-package-v3/recipe-scene.mjs';
import { framePlan } from '../../../tools/action-package-v3/render-masters.mjs';
import { loadTheme } from '../../../drill-anim/lib/config.mjs';

const JOINTS = ['leftHip', 'rightHip', 'leftKnee', 'rightKnee', 'leftAnkle', 'rightAnkle', 'leftShoulder', 'rightShoulder', 'leftWrist', 'rightWrist', 'head', 'waist'];
const FPS = 30;

const opt = {};
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i += 2) opt[args[i].replace(/^--/, '')] = args[i + 1];
if (!opt.recipe || !opt.out) throw new Error('usage: --recipe <recipe.json> --out <file.json> [--clip <key>] [--size 720] [--frames all|0,36,...]');
const size = Number(opt.size ?? 720);

const loaded = await loadRecipe(path.resolve(opt.recipe));
const { prepared, source } = loaded;
const plan = framePlan(source.timeline.duration, FPS, opt.frames ?? 'all');
const frames = plan.frames.filter(frame => frame < plan.loopFrames); // the loop-closure endpoint is not part of the clip
const report = { pageErrors: [] };
const { browser, page } = await openScene(loaded, { size, theme: loadTheme(), report });
try {
  const clip = opt.clip ?? prepared.recipe.id;
  const out = {
    format: 'pose-hub-vid-keypoints@1',
    clip,
    video: `${clip}.rgb-alpha.mp4`,
    fps: FPS,
    frames_count: frames.length,
    coords: `Pixels of the top ${size}x${size} RGB half. Origin top-left pixel corner; x right, y down.`,
    imageSize: [size, size],
    joints: JOINTS,
    source: {
      recipe: path.relative(path.resolve(import.meta.dirname, '../../..'), path.resolve(opt.recipe)).replaceAll('\\', '/'),
      recipeSha256: prepared.recipeSha256,
      spec: prepared.recipe.spec,
      specSha256Lf: prepared.recipe.specSha256Lf,
      model: `${prepared.recipe.model.profile}@${prepared.recipe.model.version}`,
      camera: JSON.stringify(prepared.recipe.camera.dir),
      bodyPoint: 'hub rig joints (V5 copies the solved pose from them; maxPosErr 0)',
    },
    frames: [],
  };
  let warm = null;
  const missing = new Set();
  for (const frame of frames) {
    const staged = await stageAt(page, source, frame / FPS, warm);
    warm = staged.x;
    const kp = await page.evaluate(([names, pixels]) => {
      const v = flareInspector.viewer, T = __toonT, J = v.motion.getMetrics().joints, points = {};
      for (const name of names) {
        const p = J[name];
        if (!p) { points[name] = null; continue; }
        const q = new T.Vector3(p[0], p[1], p[2]).project(v.camera);
        points[name] = [+(((q.x + 1) / 2) * pixels).toFixed(3), +(((1 - q.y) / 2) * pixels).toFixed(3)];
      }
      return points;
    }, [JOINTS, size]);
    for (const name of JOINTS) if (!kp[name]) missing.add(name);
    out.frames.push({ i: out.frames.length, master: frame, kp });
  }
  if (missing.size) throw new Error('joints missing on the rig: ' + [...missing].join(', '));
  if (report.pageErrors.length) throw new Error('page errors: ' + report.pageErrors.join('; '));
  fs.writeFileSync(path.resolve(opt.out), JSON.stringify(out) + '\n');
  console.log(JSON.stringify({ event: 'done', clip, frames: out.frames.length, size, out: path.resolve(opt.out) }));
} finally {
  await browser.close();
}
