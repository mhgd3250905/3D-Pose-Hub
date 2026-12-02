// node shot2.mjs <distDir> <anim.json> <outPrefix> <jobs.json> [W H]   env QS=extra query
// jobs: [{f, view:'front'|'back'|'low'|'v0', d:1.5, name}]  camera relative to hips/thigh bisector
import { chromium } from '/workspace/archive/2026-10/work/pw/node_modules/playwright-core/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [DIST, animF, outP, jobsF, W = '600', H = '600'] = process.argv.slice(2), jobs = JSON.parse(fs.readFileSync(jobsF, 'utf8'));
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
  await p.goto(`http://127.0.0.1:${port}/?anim=afshot&clean=1&fx=0&model=v3r3` + (process.env.NOTOON ? '' : '&skin=toon') + (process.env.QS || ''), { waitUntil: 'load' });
  await p.waitForFunction(() => window.__poseStudio?.ready && window.__poseStudio.anim, null, { timeout: 110000 });
  for (const j of jobs) {
    const u = await p.evaluate(([j, w, h]) => { const S = window.__poseStudio, B = S.bones; S.goFrame(j.f, { play: true });
      if (j.view === 'v0') { S.setCam(S.anim.cams.v0); return [S.snap(w, h), null]; }
      B.pelvis.updateWorldMatrix(true, true);
      const V = (a) => ({ x: a.x, y: a.y, z: a.z }), wp = o => { const e = o.matrixWorld.elements; return [e[12], e[13], e[14]]; };
      const add = (a, b, s = 1) => a.map((v, i) => v + s * b[i]), nrm = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const jl = wp(B.leftThigh), jr = wp(B.rightThigh), kl = wp(B.leftShin), kr = wp(B.rightShin);
      const dl = nrm(add(kl, jl, -1)), dr = nrm(add(kr, jr, -1)), D = nrm(add(dl, dr)), X = nrm(add(jr, jl, -1));
      let F = nrm(cr(X, D)); const pe = B.pelvis.matrixWorld.elements, pz = nrm([pe[8], pe[9], pe[10]]); if (dot(F, pz) < 0) F = F.map(v => -v);
      const th = Math.acos(Math.max(-1, Math.min(1, dot(dl, dr)))) * 180 / Math.PI;
      const Hc = add(jl, jr).map(v => v / 2), Tg = add(Hc, D, 0.06), d = j.d || 1.5;
      const L = j.L ? j.L : j.view === 'front' ? [0.85, 0.45, 0] : j.view === 'back' ? [-0.85, 0.45, 0] : [0.35, -0.55, 0.75]; let dir = nrm(add(add(F.map(v => v * L[0]), D, L[1]), X, L[2]));
      let P = add(Tg, dir, d); if (P[1] < 0.05) P[1] = 0.05;
      S.setCam({ p: P, t: Tg, f: j.fov || 30 });
      const sc = (a, k) => a.map(v => v * k), XO = nrm(add(jr, jl, -1));
      const pts = { crotch: Tg, rootR: add(add(jr, XO, 0.07), dr, 0.05), rootL: add(add(jl, XO, -0.07), dl, 0.05), jr, jl, midR: add(jr, dr, 0.12), midL: add(jl, dl, 0.12) };
      return [S.snap(w, h), { th: +th.toFixed(1), cf2: window.__crotchFix2?.stats, cam: { P, Tg, fov: j.fov || 30 }, pts }];
    }, [j, +W, +H]);
    fs.writeFileSync(`${outP}-${j.name}.png`, Buffer.from(u[0].split(',')[1], 'base64')); info.push({ name: j.name, ...u[1] });
  }
  console.log(JSON.stringify({ ok: true, n: jobs.length, errs, info }));
} finally { await b.close(); srv.close(); }
