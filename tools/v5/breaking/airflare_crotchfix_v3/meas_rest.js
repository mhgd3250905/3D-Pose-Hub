const S = window.__poseStudio, pm = window.__pantsMesh, bones = pm.skeleton.bones;
const out = { frames: {}, s: {}, joints: {} };
for (const f of __FRAMES__) { S.goFrame(0, { play: true }); for (const k in S.bones) if (S.bones[k].quaternion && k !== 'pelvis') S.bones[k].quaternion.identity(); S.bones.pelvis.quaternion.identity(); S.bones.pelvis.updateMatrixWorld(true); S.snap(32, 32); pm.updateMatrixWorld(true); bones.forEach(b => b.updateMatrixWorld(true));
  const g = pm.geometry, n = g.attributes.position.count, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, PA = g.attributes.position;
  const M = bones.map((b, j) => pm.bindMatrixInverse.clone().multiply(b.matrixWorld).multiply(pm.skeleton.boneInverses[j]).multiply(pm.bindMatrix)), res = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const x = PA.getX(i), y = PA.getY(i), z = PA.getZ(i); let ox = 0, oy = 0, oz = 0;
    for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c); if (w > 0) { const e = M[SI.getComponent(i, c)].elements; ox += w * (e[0]*x+e[4]*y+e[8]*z+e[12]); oy += w * (e[1]*x+e[5]*y+e[9]*z+e[13]); oz += w * (e[2]*x+e[6]*y+e[10]*z+e[14]); } }
    const v = new (pm.matrixWorld.constructor === Object ? Object : window.__V3 || (window.__V3 = pm.position.constructor))(ox, oy, oz).applyMatrix4(pm.matrixWorld); res[3*i] = v.x; res[3*i+1] = v.y; res[3*i+2] = v.z; }
  let s = ''; const u8 = new Uint8Array(res.buffer); for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
  out.frames[f] = btoa(s); out.s[f] = window.__crotchFix2 ? window.__crotchFix2.stats.s : null;
  const wp = nm => { const b = bones.find(b => b.name === nm); return b.getWorldPosition(new (window.__V3)()).toArray(); };
  out.joints[f] = { lt: wp('leftThigh'), ls: wp('leftShin'), rt: wp('rightThigh'), rs: wp('rightShin'), pel: wp('pelvis') }; }
const g = pm.geometry, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, bl = bones.findIndex(b => b.name === 'leftThigh'), br = bones.findIndex(b => b.name === 'rightThigh');
const own = new Int8Array(g.attributes.position.count); for (let i = 0; i < own.length; i++) { let a = 0, b = 0; for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c), k = SI.getComponent(i, c); if (k === bl) a += w; if (k === br) b += w; } own[i] = a > 0.02 && a >= b ? 1 : b > 0.02 ? 2 : 0; }
out.own = Array.from(own).join('');
return out;
