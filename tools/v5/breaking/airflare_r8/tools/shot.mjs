// usage: node shot.mjs <anim.json> <outPrefix> <jobs.json> [W H]   jobs: [{"f":frame,"p":[..],"t":[..],"fov":30,"name":"x"}]
import { chromium } from '/workspace/archive/2026-10/work/pw/node_modules/playwright-core/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const DIST = '/workspace/work/af-r8/ps', [animF, outP, jobsF, W = '900', H = '900'] = process.argv.slice(2), jobs = JSON.parse(fs.readFileSync(jobsF, 'utf8'));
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
const errs = [];
try {
  const p = await (await b.newContext({ viewport: { width: 1000, height: 800 }, serviceWorkers: 'block' })).newPage();
  p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto(`http://127.0.0.1:${port}/?anim=afshot&clean=1&fx=0` + (process.env.QS || ''), { waitUntil: 'load' });
  await p.waitForFunction(() => window.__poseStudio?.ready && window.__poseStudio.anim, null, { timeout: 110000 });
  for (const j of jobs) { if (process.env.SKIP && fs.existsSync(`${outP}-${j.name}.png`)) continue;
    const u = await p.evaluate(([j, w, h]) => { const S = window.__poseStudio; S.goFrame(j.f, { play: true });
      S.setCam(j.p ? { p: j.p, t: j.t, f: j.fov || 30 } : S.anim.cams.v0); return S.snap(w, h); }, [j, +W, +H]);
    fs.writeFileSync(`${outP}-${j.name}.png`, Buffer.from(u.split(',')[1], 'base64'));
  }
  console.log(JSON.stringify({ ok: true, n: jobs.length, errs }));
} finally { await b.close(); srv.close(); }
