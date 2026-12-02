const S = window.__poseStudio, pm = window.__pantsMesh, g = pm.geometry, n = g.attributes.position.count, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, bones = pm.skeleton.bones;
const out = { cf2: !!window.__crotchFix2, frames: {}, s: {} };
for (const f of __FRAMES__) { S.goFrame(f, { play: true }); S.snap(32, 32); pm.updateMatrixWorld(true); bones.forEach(b => b.updateMatrixWorld(true));
  const M = bones.map((b, j) => b.matrixWorld.clone().multiply(pm.skeleton.boneInverses[j])), v = g.attributes.position.array, res = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const x = v[3*i], y = v[3*i+1], z = v[3*i+2]; let ox = 0, oy = 0, oz = 0;
    for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c); if (w > 0) { const e = M[SI.getComponent(i, c)].elements; ox += w * (e[0]*x+e[4]*y+e[8]*z+e[12]); oy += w * (e[1]*x+e[5]*y+e[9]*z+e[13]); oz += w * (e[2]*x+e[6]*y+e[10]*z+e[14]); } }
    res[3*i] = ox; res[3*i+1] = oy; res[3*i+2] = oz; }
  let s = ''; const u8 = new Uint8Array(res.buffer); for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
  out.frames[f] = btoa(s); out.s[f] = window.__crotchFix2 ? window.__crotchFix2.stats.s : null; }
return out;
