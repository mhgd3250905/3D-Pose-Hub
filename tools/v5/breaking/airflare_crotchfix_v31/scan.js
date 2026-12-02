const S = window.__poseStudio, pm = window.__pantsMesh, bones = pm.skeleton.bones; let root = pm; while (root.parent) root = root.parent;
const g = pm.geometry, n = g.attributes.position.count, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
const bl = bones.findIndex(b => b.name === 'leftThigh'), br = bones.findIndex(b => b.name === 'rightThigh');
// 子集：绑定姿态下离任一髋关节 0.36 m 内的顶点
const hp = [bl, br].map(j => { const m = pm.skeleton.boneInverses[j].clone().invert().elements; return [m[12], m[13], m[14]]; });
const P0 = g.attributes.position, sub = [];
for (let i = 0; i < n; i++) { const x = P0.getX(i), y = P0.getY(i), z = P0.getZ(i); if (hp.some(h => Math.hypot(x - h[0], y - h[1], z - h[2]) < 0.36)) sub.push(i); }
const NS = sub.length, out = { sub: sub.length, frames: [], joints: {}, own: '' };
const own = new Int8Array(NS); for (let u = 0; u < NS; u++) { const i = sub[u]; let a = 0, b = 0; for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c), k = SI.getComponent(i, c); if (k === bl) a += w; if (k === br) b += w; } own[u] = a > 0.02 && a >= b ? 1 : b > 0.02 ? 2 : 0; } out.own = Array.from(own).join('');
const N = S.anim.frames.length, F = []; for (let f = __A__; f < Math.min(N, __B__); f++) F.push(f);
const buf = new Int16Array(F.length * NS * 3); const V = window.__V3 || (window.__V3 = pm.position.constructor), v = new V();
F.forEach((f, fi) => { S.goFrame(f, { play: true }); root.updateMatrixWorld(true); if (root.onBeforeRender) root.onBeforeRender(); 
  const PA = g.attributes.position; const M = bones.map((b, j) => pm.bindMatrixInverse.clone().multiply(b.matrixWorld).multiply(pm.skeleton.boneInverses[j]).multiply(pm.bindMatrix).elements);
  const mw = pm.matrixWorld.elements;
  for (let u = 0; u < NS; u++) { const i = sub[u], x = PA.getX(i), y = PA.getY(i), z = PA.getZ(i); let ox = 0, oy = 0, oz = 0;
    for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c); if (w > 0) { const e = M[SI.getComponent(i, c)]; ox += w * (e[0]*x+e[4]*y+e[8]*z+e[12]); oy += w * (e[1]*x+e[5]*y+e[9]*z+e[13]); oz += w * (e[2]*x+e[6]*y+e[10]*z+e[14]); } }
    const X = mw[0]*ox+mw[4]*oy+mw[8]*oz+mw[12], Y = mw[1]*ox+mw[5]*oy+mw[9]*oz+mw[13], Z = mw[2]*ox+mw[6]*oy+mw[10]*oz+mw[14];
    const o = (fi * NS + u) * 3; buf[o] = Math.round(X * 1e4); buf[o + 1] = Math.round(Y * 1e4); buf[o + 2] = Math.round(Z * 1e4); }
  const wp = nm => { const b = bones.find(b => b.name === nm); return b.getWorldPosition(new V()).toArray(); };
  out.joints[f] = { lt: wp('leftThigh'), ls: wp('leftShin'), rt: wp('rightThigh'), rs: wp('rightShin'), s: window.__crotchFix2 ? window.__crotchFix2.stats.s : null }; out.frames.push(f); });
let s = ''; const u8 = new Uint8Array(buf.buffer); for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); out.data = btoa(s);
return out;
