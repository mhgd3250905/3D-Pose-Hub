// node tools/human-v2plus/preview-polish.mjs <new-output-directory>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { boot } from '../../drill-anim/lib/boot.mjs';
import { loadTheme } from '../../drill-anim/lib/config.mjs';
import { applyHumanV2plus } from '../../drill-anim/lib/human-v2plus.mjs';
import { resolveModelSpec } from '../../drill-anim/lib/model-profile.mjs';
import { createHash } from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'drill-anim/models/training-human-v2plus-polish.json'), 'utf8'));
if (manifest.status !== 'local-preview-candidate') throw new Error('Retired v2 preview. Read docs/model-version-routing.md and use the recipe-driven v3 preview.');
for (const [file, expected] of Object.entries(manifest.sourceSha256)) {
  const content = fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
  if (createHash('sha256').update(content).digest('hex') !== expected) throw new Error(`Candidate source changed: ${file}`);
}
if (!process.argv[2]) throw new Error('Provide a new output directory');
const output = path.resolve(process.argv[2]);
if (fs.existsSync(output)) throw new Error('Output already exists');
fs.mkdirSync(output, { recursive: true });
const theme = loadTheme(null);
const size = 900;
const { b, p } = await boot({ size, pr: 1, theme, bakeHands: [] });
const evidence = [];
const errors = [];
p.on('pageerror', error => errors.push(error.message));
try {
  const initial = resolveModelSpec({}, { profile: 'current', skin: 'realistic' });
  await applyHumanV2plus(p, initial);
  await p.addScriptTag({ content: fs.readFileSync(path.join(root, 'drill-anim/page/human-v2plus-polish.js'), 'utf8') });
  const cases = [
    ['h-db-curl', 0, 'front', [0.35, 0.05, 1]],
    ['h-db-curl', 0, 'back', [-0.35, 0.05, -1]],
    ['h-db-curl', 2, 'grip', [0.7, 0.05, 1]],
    ['h-squat', 1.2, 'squat', [1, 0.1, 0.6]],
    ['h-catcow-quad', 0, 'support', [1, 0.25, 0.6]],
  ];
  for (const [id, time, view, direction] of cases) {
    const source = (await import(pathToFileURL(path.join(root, 'drill-anim/specs', id + '.js')))).default;
    const spec = resolveModelSpec(source, { profile: 'current', skin: 'realistic' });
    await p.evaluate(([s, th, size]) => {
      for (const prop of __props.list || []) prop.parent?.remove(prop);
      if (__props.list) __props.list.length = 0;
      for (const prop of s.props || []) __props.add(th, prop);
      __drill.setupCamera(s, size);
    }, [spec, theme, size]);
    for (const enabled of [false, true]) {
      const result = await p.evaluate(([s, time, enabled, size, direction]) => {
        __humanPolish.setEnabled(enabled);
        for (let i = 0; i < 3; i++) __drill.frame(s, time, Math.round(time * 30), null, { size, full: false });
        const v = flareInspector.viewer, T = window.__toonT;
        const joints = v.motion.getMetrics().joints;
        const box = new T.Box3();
        for (const point of Object.values(joints)) box.expandByPoint(new T.Vector3(...point));
        box.expandByScalar(0.16);
        const center = box.getCenter(new T.Vector3());
        const radius = box.getSize(new T.Vector3()).length() / 2;
        const distance = radius / Math.sin(v.camera.fov * Math.PI / 360);
        v.camera.clearViewOffset();
        v.camera.aspect = 1;
        v.camera.updateProjectionMatrix();
        v.camera.position.copy(center).addScaledVector(new T.Vector3(...direction).normalize(), distance);
        v.camera.lookAt(center);
        v.camera.updateMatrixWorld();
        v.scene.background = new T.Color('#dedede');
        v.renderer.render(v.scene, v.camera);
        const coverage = [];
        v.coach.traverse(mesh => {
          if (mesh.isSkinnedMesh && mesh.visible && mesh.geometry.drawRange.count > 0) {
            coverage.push({ name: mesh.name, patched: mesh.material.customProgramCacheKey().includes('|polish2') });
          }
        });
        return { png: v.renderer.domElement.toDataURL('image/png'), joints, coverage };
      }, [spec, time, enabled, size, direction]);
      const file = `${id}-${time}-${view}-${enabled ? 'candidate' : 'baseline'}.png`;
      fs.writeFileSync(path.join(output, file), Buffer.from(result.png.split(',')[1], 'base64'));
      evidence.push({ id, time, view, enabled, file, joints: result.joints, coverage: result.coverage });
      console.log(file);
    }
  }
  let maxJointDelta = 0;
  for (let i = 0; i < evidence.length; i += 2) {
    const a = evidence[i].joints, c = evidence[i + 1].joints;
    for (const name in a) for (let axis = 0; axis < 3; axis++) {
      maxJointDelta = Math.max(maxJointDelta, Math.abs(a[name][axis] - c[name][axis]));
    }
  }
  fs.writeFileSync(path.join(output, 'verification.json'), JSON.stringify({ maxJointDeltaMm: maxJointDelta * 1000, errors, evidence }, null, 2));
  const uncovered = evidence.flatMap(frame => frame.coverage.filter(mesh => !mesh.patched));
  if (errors.length || maxJointDelta > 1e-9 || uncovered.length) throw new Error('Candidate verification failed');
} finally {
  await b.close();
}
