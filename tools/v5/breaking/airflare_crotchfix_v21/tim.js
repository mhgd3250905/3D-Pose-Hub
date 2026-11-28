const S = window.__poseStudio, C2 = window.__crotchFix2, C1 = window.__crotchFix, bones = window.__pantsMesh.skeleton.bones;
const fr = []; for (let f = 100; f < 240; f++) fr.push(f); for (let f = 540; f < 600; f++) fr.push(f);
const t1 = [], t2 = [], ss = [];
for (let rep = 0; rep < 2; rep++) for (const f of fr) { S.goFrame(f, { play: true }); S.bones.pelvis.updateWorldMatrix(true, true); bones.forEach(b => b.updateMatrixWorld(true));
  let a = performance.now(); if (C1) C1.update(); let b = performance.now(); if (C2) C2.update(); let c = performance.now(); if (rep) { t1.push(b - a); if (C2 && C2.stats.s > 1e-4) { t2.push(c - b); } ss.push(C2 ? C2.stats.s : 0); } }
const st = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return { n: a.length, mean: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2), p50: +s[s.length >> 1].toFixed(2), p95: +s[Math.floor(s.length * 0.95)].toFixed(2), max: +s[s.length - 1].toFixed(2) }; };
return { r7: st(t1), v2: st(t2), info: C2 ? { version: C2.stats.version, nodes: C2.stats.nodes, verts: C2.stats.verts, active: C2.stats.active, initMs: C2.stats.initMs } : null };
