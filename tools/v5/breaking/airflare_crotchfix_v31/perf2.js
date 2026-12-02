const S = window.__poseStudio, ms = []; const F = []; for (let f = __A__; f < __B__; f++) F.push(f);
for (const f of F) { S.goFrame(f, { play: true }); S.snap(48, 48); const st = window.__crotchFix2.stats; if (st.maxOff > 0) ms.push(st.ms); }
return { ms, initMs: window.__crotchFix2.stats.initMs, verts: window.__crotchFix2.stats.verts };
