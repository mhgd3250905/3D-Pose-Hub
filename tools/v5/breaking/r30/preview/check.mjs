// Headless check of compare.html against a running serve.py: both sides load, frame sync, camera sync (drag / wheel / preset),
// loop-changed window, editor shortcuts blocked inside the views. node check.mjs [base=http://127.0.0.1:8890]  [outdir=F:/PoseHub-v3/breaking-r30/preview-site/check]  (writes shot-*.png there)
import fs from 'node:fs'; import { pathToFileURL, fileURLToPath } from 'node:url';
const C = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../../../../../drill-anim/config.json', import.meta.url)), 'utf8'));
const BASE = process.argv[2] || 'http://127.0.0.1:8890';
const OUTDIR = process.argv[3] || 'F:/PoseHub-v3/breaking-r30/preview-site/check'; fs.mkdirSync(OUTDIR, { recursive: true });
process.env.PLAYWRIGHT_BROWSERS_PATH = C.playwright_browsers_path;
const { chromium } = await import(pathToFileURL(C.playwright_module).href);
const b = await chromium.launch({ args: C.chromium_args }); const errs = [];
try {
  const p = await (await b.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
  p.on('pageerror', e => errs.push('page: ' + String(e).slice(0, 200)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
  await p.goto(BASE + '/compare.html', { waitUntil: 'load' });
  await p.waitForFunction(() => document.querySelectorAll('.loading[style*="none"]').length === 2, null, { timeout: 170000 });
  const info = () => p.evaluate(() => ['A', 'B'].map(k => { const fr = document.querySelector('#side' + k + ' iframe').contentWindow, ps = fr.__poseStudio, c = fr.__ps.gizmo.camera;
    return { anim: ps.anim.name.slice(-12), frame: ps.frame, cam: [c.position.x, c.position.y, c.position.z].map(v => +v.toFixed(3)), q: [c.quaternion.x, c.quaternion.y, c.quaternion.z, c.quaternion.w].map(v => +v.toFixed(4)), fov: c.fov, aspect: +c.aspect.toFixed(3) }; }));
  console.log('loaded', JSON.stringify(await info()));
  await p.screenshot({ path: OUTDIR + '/' + 'shot-1-load.png' });
  // jump to a frame via slider and phase button
  await p.evaluate(() => { const s = document.querySelector('#slider'); s.value = 120; s.dispatchEvent(new Event('input')); });
  await p.waitForTimeout(500); console.log('slider 120', JSON.stringify((await info()).map(x => x.frame)));
  // drag in the left view (orbit) then check the right camera follows
  const box = await p.locator('#sideA iframe').boundingBox();
  await p.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5); await p.mouse.down();
  await p.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.45, { steps: 12 }); await p.mouse.up();
  await p.waitForTimeout(1500);
  const i2 = await info(); console.log('after drag A', JSON.stringify(i2));
  const d = Math.hypot(...i2[0].cam.map((v, j) => v - i2[1].cam[j])), dq = Math.hypot(...i2[0].q.map((v, j) => Math.abs(v) - Math.abs(i2[1].q[j])));
  console.log('camera A-B position diff', d.toFixed(4), 'm, quat diff', dq.toFixed(5));
  await p.screenshot({ path: OUTDIR + '/' + 'shot-2-drag.png' });
  // wheel zoom in right view, check left follows
  const bb = await p.locator('#sideB iframe').boundingBox();
  await p.mouse.move(bb.x + bb.width * 0.5, bb.y + bb.height * 0.5); await p.mouse.wheel(0, -400); await p.waitForTimeout(1500);
  const i3 = await info(); console.log('after wheel B pos diff', Math.hypot(...i3[0].cam.map((v, j) => v - i3[1].cam[j])).toFixed(4));
  // preset side view + play for a second
  await p.click('#cams button[data-cam="side"]'); await p.click('#play'); await p.waitForTimeout(1500); await p.click('#play');
  const i4 = await info(); console.log('side+play frames', JSON.stringify(i4.map(x => x.frame)), 'pos diff', Math.hypot(...i4[0].cam.map((v, j) => v - i4[1].cam[j])).toFixed(4));
  await p.screenshot({ path: OUTDIR + '/' + 'shot-3-side.png' });
  // loop changed window
  await p.click('#loopChanged'); await p.evaluate(() => { const s = document.querySelector('#slider'); s.value = 400; s.dispatchEvent(new Event('input')); });
  console.log('loop changed: slider 400 ->', JSON.stringify((await info()).map(x => x.frame)));
  await p.click('#play'); await p.waitForTimeout(2500); await p.click('#play');
  console.log('loop changed: after 2.5 s play ->', JSON.stringify((await info()).map(x => x.frame)));
  const bar = await p.evaluate(() => { const s = document.querySelector('#changed span'), sl = document.querySelector('#slider').getBoundingClientRect(), r = s.getBoundingClientRect(); return { left: Math.round(r.left - sl.left), width: Math.round(r.width), slider: Math.round(sl.width) }; });
  console.log('changed bar px', JSON.stringify(bar), 'expected width', Math.round(236 / 913 * bar.slider));
  // space pressed with focus inside an iframe: compare page toggles, editor must not run its own playback
  await p.locator('#sideA iframe').click({ position: { x: 20, y: 20 } }); await p.keyboard.press('Space'); await p.waitForTimeout(1200); await p.keyboard.press('Space');
  const st = await p.evaluate(() => ['A', 'B'].map(k => { const w = document.querySelector('#side' + k + ' iframe').contentWindow; return { frame: w.__poseStudio.frame, appPlayBtn: w.document.getElementById('tlPlay').textContent }; }));
  console.log('space in iframe ->', JSON.stringify(st));
  await p.screenshot({ path: OUTDIR + '/' + 'shot-4-final.png' });
} finally { await b.close(); }
console.log('errors:', errs.length ? errs : 'none');
