const S = window.__poseStudio, ms = [], ss = []; const F = []; for (let f = 100; f < 240; f++) F.push(f); for (let f = 540; f < 600; f++) F.push(f);
for (const f of F) { S.goFrame(f, { play: true }); S.snap(48, 48); const st = window.__crotchFix2.stats; if (st.s > 0 && st.maxOff > 0) ms.push(st.ms); }
ms.sort((a, b) => a - b); const q = p => ms[Math.min(ms.length - 1, Math.floor(p * ms.length))];
return { n: ms.length, mean: ms.reduce((a, b) => a + b, 0) / ms.length, p50: q(0.5), p95: q(0.95), max: ms[ms.length - 1], initMs: window.__crotchFix2.stats.initMs, verts: window.__crotchFix2.stats.verts };
