const S = window.__poseStudio, C2 = window.__crotchFix2, bones = window.__pantsMesh.skeleton.bones; const acc=[0,0,0,0]; let n=0; for (let f = 120; f < 140; f++) { S.goFrame(f, { play: true }); bones.forEach(b => b.updateMatrixWorld(true)); C2.update(); }
for (let f = 120; f < 220; f++) { S.goFrame(f, { play: true }); S.bones.pelvis.updateWorldMatrix(true, true); bones.forEach(b => b.updateMatrixWorld(true)); const a=performance.now(); C2.update(); if (C2.stats.s>1e-4 && C2.stats.tb) { n++; C2.stats.tb.forEach((x,i)=>acc[i]+=x); } }
return {n, tb: acc.map(x=>+(x/n).toFixed(2))};
