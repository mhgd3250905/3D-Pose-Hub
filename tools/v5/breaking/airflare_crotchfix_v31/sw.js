const S = window.__poseStudio, o = []; const N = S.anim.frames.length;
for (let f = __A__; f < Math.min(N, __B__); f++) { S.goFrame(f, { play: true }); window.__pantsMesh.parent.updateMatrixWorld(true); let r0 = window.__pantsMesh; while (r0.parent) r0 = r0.parent; r0.updateMatrixWorld(true); window.__crotchFix2.update(); const st = window.__crotchFix2.stats; o.push([f, +st.theta.toFixed(1), st.swingL, st.swingR, st.twistL, st.twistR, st.volL, st.volR, st.maxOff, st.ms]); }
return { v: window.__crotchFix2.stats.version, verts: window.__crotchFix2.stats.verts, o };
