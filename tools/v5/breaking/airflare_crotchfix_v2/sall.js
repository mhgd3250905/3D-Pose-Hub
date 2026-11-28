const S = window.__poseStudio, C = window.__crotchFix2, n = S.anim.frames.length, out = [];
for (let f = 0; f < n; f++) { S.goFrame(f, { play: true }); S.bones.pelvis.updateWorldMatrix(true, true); window.__pantsMesh.skeleton.bones.forEach(b => b.updateMatrixWorld(true)); const s = C.gate(); out.push([f, +s.toFixed(3), +C.stats.theta.toFixed(1), +C.stats.upY.toFixed(2), +C.stats.hipE.toFixed(1)]); }
return out;
