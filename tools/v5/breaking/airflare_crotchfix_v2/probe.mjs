// probe: node probe.mjs <dist> <anim> <out.json> <snippet.js> ; snippet body gets (S) and returns JSON-able
// node shot2.mjs <distDir> <anim.json> <outPrefix> <jobs.json> [W H]   env QS=extra query
// jobs: [{f, view:'front'|'back'|'low'|'v0', d:1.5, name}]  camera relative to hips/thigh bisector
import { chromium } from '/workspace/archive/2026-10/work/pw/node_modules/playwright-core/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [DIST, animF, outP, snipF] = process.argv.slice(2), snip = fs.readFileSync(snipF, 'utf8');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  let f = p.startsWith('/anim/afshot') ? animF : path.join(DIST, p);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0);
await new Promise(ok => srv.on('listening', ok)); const port = srv.address().port;
process.env.LD_LIBRARY_PATH = '/workspace/archive/2026-10/work/pw/syslibs:' + (process.env.LD_LIBRARY_PATH || '');
const b = await chromium.launch({ executablePath: '/workspace/archive/2026-10/work/pw/browsers/chromium-1140/chrome-linux/chrome', env: process.env,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--disable-dev-shm-usage', '--renderer-process-limit=1'] });
const errs = [], info = [];
try {
  const p = await (await b.newContext({ viewport: { width: 1000, height: 800 }, serviceWorkers: 'block' })).newPage();
  p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  await p.goto(`http://127.0.0.1:${port}/?anim=afshot&clean=1&fx=0&model=v3r3&skin=toon` + (process.env.QS || ''), { waitUntil: 'load' });
  await p.waitForFunction(() => window.__poseStudio?.ready && window.__poseStudio.anim, null, { timeout: 110000 });
  const r = await p.evaluate(new Function('return (async () => {' + snip + '})()'));
  fs.writeFileSync(outP, JSON.stringify(r)); console.log(JSON.stringify({ ok: true, errs }));
} finally { await b.close(); srv.close(); }
