/* crotchfix-v2.1（Air Flare 胯根体积修正 v2.1，2026-11-28）—— crotchfix.js（r7）与 crotchfix-v2.js（v2.0）原样保留，本文件独立，可开关切换。
 * 相对 v2.0：
 *   1) 去掉「只外推拉普拉斯」（它只推凹处、凸处不收，留下 V 缺口/尖角，并在髋侧形成鼓包-凹陷），改为 Delta Mush：
 *      先在 DQS 结果上做固定边界的平滑（裆部中线 V 口、臀下尖角、髋侧折痕全部被抹平，凸起同时收回），
 *      再把静止网格的细节（静止位置 − 静止平滑位置）按节点 DQS 旋转加回去 —— 体积与布料细节保留，不鼓包。
 *      裆部/骶部中线（左右大腿同时拉）细节权重→0，成为平整的膜（静止姿势那道裆缝在大开腿时本来就该被拉平）。
 *   2) 性能：所有邻接/权重/静止细节预计算成 CSR 与 TypedArray；只算区域节点（焊接后）和用到的骨骼；内层循环不建对象；
 *      每节点一次 3×3 逆矩阵，写回分到该节点的所有拆分顶点。
 *   3) 法线：形变后重算受影响区域的面法线，按「修正后 − 修正前」的差量平滑后加到原法线上（normal 给描边、toonN 给 toon 明暗），
 *      s=0 时逐顶点还原。
 * 触发与 v2.0 相同：s = 夹角门 × 倒立门 × 髋屈门（smoothstep）；s=0 时 position/normal/toonN 逐顶点恢复为修正前。 */
import * as THREE from 'three';
export const CROTCHFIX_V21_VERSION = 'v2.1';
export function applyCrotchFixV21({ scene, mesh, opts = {} }) {
  const tInit = performance.now();
  const q = new URLSearchParams(location.search), num = (k, d) => (q.has(k) ? +q.get(k) : d);
  const P = {
    k: num('cf21k', 1), kd: num('cf21kd', 1),
    th0: num('cf2t0', 100), th1: num('cf2t1', 120), up0: num('cf2u0', 0.2), up1: num('cf2u1', -0.1), e0: num('cf2e0', 140), e1: num('cf2e1', 115),
    mx0: 0.08, mxw: 0.17, tol: 0.004, tw0: 0.03, ymin: num('cf21y0', 0.64), yfade: 0.07, ymax: num('cf21y1', 0.975), ymaxf: num('cf21y1f', 0.075),
    rings: 1, ext: num('cf21e', 18), extd: num('cf21ed', 0.9), K: num('cf21K', 54), lam: num('cf21lam', 0.9), hit: num('cf21h', 16), det: num('cf21det', 1), cap: num('cf21c', 0.07), rown: num('cf21ro', 1), prune: num('cf21p', 0.003), nsm: 2, nrm: num('cf21n', 1), ...opts,
  };
  const g = mesh.geometry, n = g.attributes.position.count, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, bonesArr = mesh.skeleton.bones, NB_ = bonesArr.length;
  let pa = g.attributes.position;
  if (!(pa.usage === THREE.DynamicDrawUsage) || pa.isInterleavedBufferAttribute || !(pa.array instanceof Float32Array)) { const f = new Float32Array(n * 3); for (let i = 0; i < n; i++) { f[3 * i] = pa.getX(i); f[3 * i + 1] = pa.getY(i); f[3 * i + 2] = pa.getZ(i); } const a = new THREE.BufferAttribute(f, 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', a); pa = a; }
  const rest = new Float32Array(pa.array);
  const bi = name => bonesArr.findIndex(b => b.name === name);
  const iL = bi('leftThigh'), iR = bi('rightThigh'), iP = bi('pelvis'), iSU = bi('spineUpper');
  const sm = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  mesh.updateMatrixWorld(true); bonesArr.forEach(b => b.updateMatrixWorld(true));
  const bm = bonesArr.map(() => new THREE.Matrix4()), Qinv = bonesArr.map(() => new THREE.Matrix4());
  const calcBM = (list) => { for (const j of list) bm[j].multiplyMatrices(mesh.bindMatrixInverse, bonesArr[j].matrixWorld).multiply(mesh.skeleton.boneInverses[j]).multiply(mesh.bindMatrix); };
  const allB = bonesArr.map((_, j) => j); calcBM(allB); for (let j = 0; j < NB_; j++) Qinv[j].copy(bm[j]).invert();
  const axis = (b, J, Dv) => { const inv = new THREE.Matrix4().copy(mesh.matrixWorld).invert(); b.getWorldPosition(J).applyMatrix4(inv); Dv.set(0, -1, 0).applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion())).transformDirection(inv); };
  const J0L = new THREE.Vector3(), D0L = new THREE.Vector3(), J0R = new THREE.Vector3(), D0R = new THREE.Vector3(), JL = new THREE.Vector3(), DL = new THREE.Vector3(), JR = new THREE.Vector3(), DR = new THREE.Vector3();
  axis(bonesArr[iL], J0L, D0L); axis(bonesArr[iR], J0R, D0R);
  // 静止网格空间位置 W0
  const W0 = new Float32Array(n * 3); { const v = new THREE.Vector3(), o = new THREE.Vector3(), t = new THREE.Vector3();
    for (let i = 0; i < n; i++) { v.fromArray(rest, 3 * i); o.set(0, 0, 0); for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c); if (w > 0) o.addScaledVector(t.copy(v).applyMatrix4(bm[SI.getComponent(i, c)]), w); } o.toArray(W0, 3 * i); } }
  const thighW = i => { let s = 0, tot = 0; for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c), b = SI.getComponent(i, c); tot += w; if (b === iL || b === iR) s += w; } return tot > 0 ? s / tot : 0; };
  // 焊接
  const wk = new Map(), wid = new Int32Array(n); let nw = 0;
  for (let i = 0; i < n; i++) { const kk = Math.round(W0[3 * i] * 1e4) + ',' + Math.round(W0[3 * i + 1] * 1e4) + ',' + Math.round(W0[3 * i + 2] * 1e4); let id = wk.get(kk); if (id === undefined) { id = nw++; wk.set(kk, id); } wid[i] = id; }
  const rwN = new Float32Array(nw);
  for (let i = 0; i < n; i++) { const y = W0[3 * i + 1], tw = thighW(i); if (y < P.ymin || tw <= P.tw0 || tw >= 1 - P.tw0) continue;
    const r = sm((y - P.ymin) / P.yfade) * sm((P.ymax - y) / P.ymaxf) * sm((Math.min(tw, 1 - tw) - P.tw0) / 0.08); const A = wid[i]; if (r > rwN[A]) rwN[A] = r; }
  const idxA = g.index.array, adjS = new Array(nw);
  for (let t = 0; t < idxA.length; t += 3) for (let e = 0; e < 3; e++) { const a = wid[idxA[t + e]], b = wid[idxA[t + (e + 1) % 3]]; if (a !== b) { (adjS[a] || (adjS[a] = new Set())).add(b); (adjS[b] || (adjS[b] = new Set())).add(a); } }
  // 区域向外扩 ext 圈（刚性区 Delta Mush 恒等，扩区安全）：RW 每圈衰减，腰头以上不扩
  { const yOf = A => 0; const wy = new Float32Array(nw); for (let i = 0; i < n; i++) wy[wid[i]] = W0[3 * i + 1];
    for (let r = 0; r < P.ext; r++) { const add = []; for (let A = 0; A < nw; A++) if (rwN[A] <= 0 && adjS[A]) { let mxr = 0; for (const B of adjS[A]) if (rwN[B] > mxr) mxr = rwN[B]; if (mxr > 0) add.push([A, mxr * P.extd * sm((P.ymax - wy[A]) / P.ymaxf) * sm((wy[A] - P.ymin + 0.1) / 0.1)]); }
      for (const [A, v] of add) rwN[A] = v; } }
  // 区域平滑扩散一圈，使 RW 过渡更柔（不改变触达范围太多），再加 rings 圈固定边界
  { const r2 = new Float32Array(rwN); for (let it = 0; it < 2; it++) { for (let A = 0; A < nw; A++) { const S = adjS[A]; if (!S || (rwN[A] <= 0 && ![...S].some(B => rwN[B] > 0))) { r2[A] = rwN[A]; continue; } let s = 0; for (const B of S) s += rwN[B]; r2[A] = 0.5 * rwN[A] + 0.5 * s / S.size; } rwN.set(r2); } }
  const inR = new Uint8Array(nw); for (let A = 0; A < nw; A++) if (rwN[A] > 1e-4) inR[A] = 1; else rwN[A] = 0;
  for (let ring = 0; ring < P.rings; ring++) { const add = []; for (let A = 0; A < nw; A++) if (inR[A]) for (const B of adjS[A] || []) if (!inR[B]) add.push(B); for (const B of add) inR[B] = 2; }
  const nodes = [], loc = new Int32Array(nw).fill(-1); for (let A = 0; A < nw; A++) if (inR[A]) { loc[A] = nodes.length; nodes.push(A); }
  const m = nodes.length, RW = new Float32Array(m); for (let k = 0; k < m; k++) RW[k] = rwN[nodes[k]];
  // CSR 邻接
  const off = new Int32Array(m + 1); const nbTmp = nodes.map(A => [...(adjS[A] || [])].map(B => loc[B]).filter(x => x >= 0));
  for (let k = 0; k < m; k++) off[k + 1] = off[k] + nbTmp[k].length; const nbr = new Int32Array(off[m]); for (let k = 0; k < m; k++) nbr.set(nbTmp[k], off[k]);
  const verts = []; for (let i = 0; i < n; i++) if (loc[wid[i]] >= 0) verts.push(i);
  let V = Int32Array.from(verts), vNode = Int32Array.from(verts.map(i => loc[wid[i]])), NV = V.length;
  const rep = new Int32Array(m).fill(-1); for (let t = 0; t < NV; t++) if (rep[vNode[t]] < 0) rep[vNode[t]] = V[t];
  const tris = []; for (let t = 0; t < idxA.length; t += 3) { const a = loc[wid[idxA[t]]], b = loc[wid[idxA[t + 1]]], c = loc[wid[idxA[t + 2]]]; if (a >= 0 && b >= 0 && c >= 0 && a !== b && b !== c && a !== c) tris.push(a, b, c); }
  const TR = Int32Array.from(tris);

  // 节点蒙皮数据（每节点 4 骨，按代表顶点；焊接点权重一致）
  const nB = new Int32Array(m * 4), nW = new Float32Array(m * 4), W0n = new Float32Array(m * 3), WD = new Float32Array(m);
  const used = new Set();
  for (let k = 0; k < m; k++) { const i = rep[k]; let tot = 0, wl = 0, wr = 0;
    for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c), b = SI.getComponent(i, c); nB[4 * k + c] = b; nW[4 * k + c] = w; tot += w; if (w > 0) used.add(b); if (b === iL) wl += w; else if (b === iR) wr += w; }
    for (let c = 0; c < 4; c++) nW[4 * k + c] /= tot || 1;
    W0n[3 * k] = W0[3 * i]; W0n[3 * k + 1] = W0[3 * i + 1]; W0n[3 * k + 2] = W0[3 * i + 2];
    const mix = Math.min(wl, wr) / (wl + wr + 1e-6); WD[k] = 1 - sm((mix - P.mx0) / P.mxw); }
  const UB = Int32Array.from([...used, iL, iR, iP, iSU].filter((x, j, a) => a.indexOf(x) === j)), nUB = UB.length, ubi = new Int32Array(NB_).fill(-1); UB.forEach((b, j) => ubi[b] = j);
  // 平滑算子 S（固定边界，按 RW 加权，Jacobi）：只在加载时用 —— Direct Delta Mush 预计算
  const LW = new Float32Array(m); for (let k = 0; k < m; k++) LW[k] = P.lam * RW[k];
  function smoothN(src, C, K) { let a = new Float32Array(src), b = new Float32Array(src.length);
    for (let it = 0; it < K; it++) { for (let k = 0; k < m; k++) { const w = LW[k], kc = C * k; if (w <= 0) { for (let c = 0; c < C; c++) b[kc + c] = a[kc + c]; continue; }
        const o0 = off[k], o1 = off[k + 1], inv = 1 / (o1 - o0); for (let c = 0; c < C; c++) { let sx = 0; for (let j = o0; j < o1; j++) sx += a[C * nbr[j] + c]; b[kc + c] = a[kc + c] + w * (sx * inv - a[kc + c]); } }
      const t = a; a = b; b = t; }
    return a; }
  // 每根骨 b：场 (w_b·W0, w_b) 平滑 K 次 → c_kb（向量）、a_kb（标量）。帧内 S^K(LBS)_k = Σ_b R_b c_kb + t_b a_kb（线性，逐帧无迭代）
  const SLOT = 6, sB = new Int32Array(m * SLOT).fill(-1), sA = new Float32Array(m * SLOT), sC = new Float32Array(m * SLOT * 3);
  { const fld = new Float32Array(m * 4 * nUB);
    for (let k = 0; k < m; k++) for (let c = 0; c < 4; c++) { const w = nW[4 * k + c]; if (w <= 0) continue; const j = ubi[nB[4 * k + c]], o = (k * nUB + j) * 4; fld[o] += w * W0n[3 * k]; fld[o + 1] += w * W0n[3 * k + 1]; fld[o + 2] += w * W0n[3 * k + 2]; fld[o + 3] += w; }
    const sf = smoothN(fld, 4 * nUB, P.K);
    for (let k = 0; k < m; k++) { const cand = []; for (let j = 0; j < nUB; j++) { const a = sf[(k * nUB + j) * 4 + 3]; if (a > 1e-5) cand.push([a, j]); } cand.sort((x, y) => y[0] - x[0]);
      let tot = 0; for (let u = 0; u < Math.min(SLOT, cand.length); u++) tot += cand[u][0];
      for (let u = 0; u < Math.min(SLOT, cand.length); u++) { const j = cand[u][1], o = (k * nUB + j) * 4, sl = k * SLOT + u, f = 1 / tot; sB[sl] = UB[j]; sA[sl] = sf[o + 3] * f; sC[3 * sl] = sf[o] * f; sC[3 * sl + 1] = sf[o + 1] * f; sC[3 * sl + 2] = sf[o + 2] * f; } } }
  // 静止细节 δ = W0 − S^K(W0)；裆部/骶部中线细节权重 → 0（成为平整的膜）
  const DEL = new Float32Array(m * 3); { const S0 = smoothN(W0n, 3, P.K); for (let k = 0; k < m; k++) { const f = P.det * WD[k]; for (let c = 0; c < 3; c++) DEL[3 * k + c] = f * (W0n[3 * k + c] - S0[3 * k + c]); } }
  // 只算会动的节点（RW>0）
  // 剪枝：自身权重单骨、且平滑权重几乎全在同一骨上的节点，Delta Mush 位移恒为 0（刚性），逐帧跳过
  const isRigid = k => { let wm = 0, bmx = -1; for (let c = 0; c < 4; c++) if (nW[4 * k + c] > wm) { wm = nW[4 * k + c]; bmx = nB[4 * k + c]; } return wm >= 0.999 && sB[k * SLOT] === bmx && sA[k * SLOT] >= 1 - P.prune; };
  const ACT = Int32Array.from([...Array(m).keys()].filter(k => RW[k] > 0 && !isRigid(k)));
  { const on = new Uint8Array(m); for (const k of ACT) on[k] = 1; const keep = [...Array(NV).keys()].filter(t => on[vNode[t]]); V = Int32Array.from(keep.map(t => V[t])); vNode = Int32Array.from(keep.map(t => vNode[t])); NV = V.length; }
  const VA = Int32Array.from([...Array(NV).keys()]); // 会动的拆分顶点
  // 法线：normal（描边，原为交错 Int16 归一化）首次真正形变时换成等值 Float32；静止网格空间法线预存
  let NA = null, N0 = null, NR = null;
  function initN() { let N = g.attributes.normal; if (N && (N.isInterleavedBufferAttribute || !(N.array instanceof Float32Array))) { const a = new Float32Array(N.count * 3); for (let i = 0; i < N.count; i++) { a[3 * i] = N.getX(i); a[3 * i + 1] = N.getY(i); a[3 * i + 2] = N.getZ(i); } const b = new THREE.BufferAttribute(a, 3); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('normal', b); }
    NA = [g.attributes.normal, g.attributes.toonN].filter(Boolean);
    N0 = NA.map(A => { const o = new Float32Array(VA.length * 3); for (let u = 0; u < VA.length; u++) { const i = V[VA[u]]; o[3 * u] = A.array[3 * i]; o[3 * u + 1] = A.array[3 * i + 1]; o[3 * u + 2] = A.array[3 * i + 2]; } return o; });
    NR = N0.map(o => { const r = new Float32Array(o.length); // 静止网格空间法线 = Σw·bm_rest(3×3)·n
      for (let u = 0; u < VA.length; u++) { const k = vNode[VA[u]], x = o[3 * u], y = o[3 * u + 1], z = o[3 * u + 2]; let tx = 0, ty = 0, tz = 0;
        for (let c = 0; c < 4; c++) { const w = nW[4 * k + c]; if (w <= 0) continue; const e = Qrest[nB[4 * k + c]].elements; tx += w * (e[0] * x + e[4] * y + e[8] * z); ty += w * (e[1] * x + e[5] * y + e[9] * z); tz += w * (e[2] * x + e[6] * y + e[10] * z); }
        const l = 1 / (Math.sqrt(tx * tx + ty * ty + tz * tz) || 1); r[3 * u] = tx * l; r[3 * u + 1] = ty * l; r[3 * u + 2] = tz * l; } return r; }); }
  const Qrest = bonesArr.map((_, j) => Qinv[j].clone().invert()); // = bm_rest
  // 工作缓冲
  const DN = new Float32Array(m * 3), RQ = new Float32Array(m * 4), MI = new Float32Array(m * 9), MB = new Float32Array(m * 9);
  const base = new Float32Array(NV * 3), lastW = new Float32Array(NV * 3), lastB = new Float32Array(NV * 3); let hasLast = false, nDirty = false;
  const dq = new Float32Array(NB_ * 4), tr = new Float32Array(NB_ * 3), rm = new Float32Array(NB_ * 9), be = new Float32Array(NB_ * 16);
  const Tm = new THREE.Matrix4(), tp = new THREE.Vector3(), ts = new THREE.Vector3(), tq = new THREE.Quaternion(), qq = new THREE.Quaternion(), dl = new THREE.Vector3(), dr = new THREE.Vector3(), up = new THREE.Vector3(), a3 = new THREE.Vector3(), b3 = new THREE.Vector3();
  const st = { version: CROTCHFIX_V21_VERSION, verts: NV, nodes: m, active: ACT.length, bones: nUB, theta: 0, upY: 0, hipE: 0, s: 0, maxOff: 0, moved: 0, frames: 0, ms: 0, cached: 0 };
  const sig = new Float64Array(NB_ * 16); let lastS = -1, dirty = false;
  function restoreN() { if (!nDirty) return; for (let a = 0; a < NA.length; a++) { const arr = NA[a].array, o = N0[a]; for (let u = 0; u < VA.length; u++) { const i = V[VA[u]]; arr[3 * i] = o[3 * u]; arr[3 * i + 1] = o[3 * u + 1]; arr[3 * i + 2] = o[3 * u + 2]; } NA[a].needsUpdate = true; } nDirty = false; }
  function restore() { const arr = pa.array; if (hasLast) { for (let t = 0; t < NV; t++) { const i = V[t]; for (let c = 0; c < 3; c++) if (arr[3 * i + c] === lastW[3 * t + c]) arr[3 * i + c] = lastB[3 * t + c]; } hasLast = false; pa.needsUpdate = true; } restoreN(); }
  function gate() {
    const bL = bonesArr[iL], bR = bonesArr[iR];
    dl.set(0, -1, 0).applyQuaternion(bL.getWorldQuaternion(qq)); dr.set(0, -1, 0).applyQuaternion(bR.getWorldQuaternion(qq));
    const th = Math.acos(Math.max(-1, Math.min(1, dl.dot(dr)))) * 180 / Math.PI;
    bonesArr[iSU].getWorldPosition(a3); bonesArr[iP].getWorldPosition(b3); up.subVectors(a3, b3).normalize();
    const D = a3.copy(dl).add(dr).normalize(), e = Math.acos(Math.max(-1, Math.min(1, -D.dot(up)))) * 180 / Math.PI;
    st.theta = th; st.upY = up.y; st.hipE = e;
    return P.k * sm((th - P.th0) / (P.th1 - P.th0)) * sm((P.up0 - up.y) / (P.up0 - P.up1)) * sm((P.e0 - e) / (P.e0 - P.e1));
  }
  function nodePass(s) {
    let mx = 0; const cap = P.cap, rown = P.rown;
    for (let u = 0; u < ACT.length; u++) { const k = ACT[u], k3 = 3 * k, k4 = 4 * k, k9 = 9 * k;
      // 自身权重：混合矩阵 M（绑定→网格）及其逆；自身 LBS(静止 W0) 位置
      let m0 = 0, m1 = 0, m2 = 0, m4 = 0, m5 = 0, m6 = 0, m8 = 0, m9 = 0, m10 = 0, lx = 0, ly = 0, lz = 0; const wx = W0n[k3], wy = W0n[k3 + 1], wz = W0n[k3 + 2];
      for (let c = 0; c < 4; c++) { const w = nW[k4 + c]; if (w <= 0) continue; const b = nB[k4 + c], o = 16 * b, r = 9 * b, t = 3 * b;
        m0 += w * be[o]; m1 += w * be[o + 1]; m2 += w * be[o + 2]; m4 += w * be[o + 4]; m5 += w * be[o + 5]; m6 += w * be[o + 6]; m8 += w * be[o + 8]; m9 += w * be[o + 9]; m10 += w * be[o + 10];
        lx += w * (rm[r] * wx + rm[r + 3] * wy + rm[r + 6] * wz + tr[t]); ly += w * (rm[r + 1] * wx + rm[r + 4] * wy + rm[r + 7] * wz + tr[t + 1]); lz += w * (rm[r + 2] * wx + rm[r + 5] * wy + rm[r + 8] * wz + tr[t + 2]); }
      MB[k9] = m0; MB[k9 + 1] = m1; MB[k9 + 2] = m2; MB[k9 + 3] = m4; MB[k9 + 4] = m5; MB[k9 + 5] = m6; MB[k9 + 6] = m8; MB[k9 + 7] = m9; MB[k9 + 8] = m10;
      { const a = m0, b = m4, c = m8, d = m1, e = m5, f = m9, gg = m2, h = m6, ii = m10; const A = e * ii - f * h, B = -(d * ii - f * gg), C = d * h - e * gg, id = 1 / (a * A + b * B + c * C);
        MI[k9] = A * id; MI[k9 + 1] = -(b * ii - c * h) * id; MI[k9 + 2] = (b * f - c * e) * id; MI[k9 + 3] = B * id; MI[k9 + 4] = (a * ii - c * gg) * id; MI[k9 + 5] = -(a * f - c * d) * id; MI[k9 + 6] = C * id; MI[k9 + 7] = -(a * h - b * gg) * id; MI[k9 + 8] = (a * e - b * d) * id; }
      // 平滑后的 LBS：Σ R_b c_kb + t_b a_kb；旋转 = 平滑权重的四元数混合
      let sx = 0, sy = 0, sz = 0, rx = 0, ry = 0, rz = 0, rw = 0; const s0 = k * SLOT, b0 = sB[s0];
      for (let u2 = 0; u2 < SLOT; u2++) { const sl = s0 + u2, b = sB[sl]; if (b < 0) break; const a = sA[sl], r = 9 * b, t = 3 * b, cx = sC[3 * sl], cy = sC[3 * sl + 1], cz = sC[3 * sl + 2];
        sx += rm[r] * cx + rm[r + 3] * cy + rm[r + 6] * cz + a * tr[t]; sy += rm[r + 1] * cx + rm[r + 4] * cy + rm[r + 7] * cz + a * tr[t + 1]; sz += rm[r + 2] * cx + rm[r + 5] * cy + rm[r + 8] * cz + a * tr[t + 2];
        const q4 = 4 * b, q0 = 4 * b0; let w = a; if (dq[q4] * dq[q0] + dq[q4 + 1] * dq[q0 + 1] + dq[q4 + 2] * dq[q0 + 2] + dq[q4 + 3] * dq[q0 + 3] < 0) w = -w; rx += w * dq[q4]; ry += w * dq[q4 + 1]; rz += w * dq[q4 + 2]; rw += w * dq[q4 + 3]; }
      if (rown) { rx = ry = rz = rw = 0; let cm = 0, wm = -1; for (let c = 0; c < 4; c++) if (nW[k4 + c] > wm) { wm = nW[k4 + c]; cm = c; } const q0 = 4 * nB[k4 + cm];
        for (let c = 0; c < 4; c++) { let w = nW[k4 + c]; if (w <= 0) continue; const q4 = 4 * nB[k4 + c]; if (dq[q4] * dq[q0] + dq[q4 + 1] * dq[q0 + 1] + dq[q4 + 2] * dq[q0 + 2] + dq[q4 + 3] * dq[q0 + 3] < 0) w = -w; rx += w * dq[q4]; ry += w * dq[q4 + 1]; rz += w * dq[q4 + 2]; rw += w * dq[q4 + 3]; } }
      const ln = 1 / Math.sqrt(rx * rx + ry * ry + rz * rz + rw * rw); rx *= ln; ry *= ln; rz *= ln; rw *= ln; RQ[k4] = rx; RQ[k4 + 1] = ry; RQ[k4 + 2] = rz; RQ[k4 + 3] = rw;
      const x = DEL[k3], y = DEL[k3 + 1], z = DEL[k3 + 2];
      const ix = rw * x + ry * z - rz * y, iy = rw * y + rz * x - rx * z, iz = rw * z + rx * y - ry * x, iw = -rx * x - ry * y - rz * z;
      let dx = sx + ix * rw - iw * rx - iy * rz + iz * ry - lx, dy = sy + iy * rw - iw * ry - iz * rx + ix * rz - ly, dz = sz + iz * rw - iw * rz - ix * ry + iy * rx - lz;
      dx *= s; dy *= s; dz *= s; let l = Math.sqrt(dx * dx + dy * dy + dz * dz); if (l > 0.15 * cap) { const l2 = cap * Math.tanh(l / cap), r = l2 / l; dx *= r; dy *= r; dz *= r; l = l2; } if (l > mx) mx = l;
      DN[k3] = dx; DN[k3 + 1] = dy; DN[k3 + 2] = dz; }
    return mx;
  }
  function update() { const t0 = performance.now(); try { update_(); } finally { st.ms = +(performance.now() - t0).toFixed(3); } }
  function update_() {
    st.frames++; const s = gate(); st.s = s; const arr = pa.array;
    if (s <= 1e-4) { if (dirty) { restore(); dirty = false; } st.maxOff = 0; st.moved = 0; return; }
    for (let t = 0; t < NV; t++) { const i3 = 3 * V[t], t3 = 3 * t; for (let c = 0; c < 3; c++) { const cur = arr[i3 + c]; base[t3 + c] = (hasLast && cur === lastW[t3 + c]) ? lastB[t3 + c] : cur; } }
    const T0 = performance.now(); calcBM(UB);
    { let same = dirty && lastS === s; for (let u = 0; u < nUB; u++) { const j = UB[u], e = bm[j].elements; for (let t = 0; t < 16; t++) { if (same && sig[16 * j + t] !== e[t]) same = false; sig[16 * j + t] = e[t]; } }
      if (same) { let bs = true; for (let t = 0; t < base.length && bs; t++) if (base[t] !== lastB[t]) bs = false; if (bs) { for (let t = 0; t < NV; t++) { const i3 = 3 * V[t], t3 = 3 * t; arr[i3] = lastW[t3]; arr[i3 + 1] = lastW[t3 + 1]; arr[i3 + 2] = lastW[t3 + 2]; } st.cached++; return; } } }
    const T1 = performance.now(); lastS = s; if (!NA && P.nrm > 0) initN();
    for (let u = 0; u < nUB; u++) { const j = UB[u], e = bm[j].elements, j16 = 16 * j; for (let x = 0; x < 16; x++) be[j16 + x] = e[x];
      Tm.multiplyMatrices(bm[j], Qinv[j]); const f = Tm.elements, j9 = 9 * j; rm[j9] = f[0]; rm[j9 + 1] = f[1]; rm[j9 + 2] = f[2]; rm[j9 + 3] = f[4]; rm[j9 + 4] = f[5]; rm[j9 + 5] = f[6]; rm[j9 + 6] = f[8]; rm[j9 + 7] = f[9]; rm[j9 + 8] = f[10];
      tr[3 * j] = f[12]; tr[3 * j + 1] = f[13]; tr[3 * j + 2] = f[14]; Tm.decompose(tp, tq, ts); dq[4 * j] = tq.x; dq[4 * j + 1] = tq.y; dq[4 * j + 2] = tq.z; dq[4 * j + 3] = tq.w; }
    const mx = nodePass(s);
    const T2 = performance.now(); let mv = 0;
    for (let t = 0; t < NV; t++) { const i3 = 3 * V[t], k = vNode[t], k3 = 3 * k, k9 = 9 * k, t3 = 3 * t;
      { const lx = DN[k3], ly = DN[k3 + 1], lz = DN[k3 + 2]; if (lx * lx + ly * ly + lz * lz > 1e-12) mv++;
        arr[i3] = base[t3] + MI[k9] * lx + MI[k9 + 1] * ly + MI[k9 + 2] * lz; arr[i3 + 1] = base[t3 + 1] + MI[k9 + 3] * lx + MI[k9 + 4] * ly + MI[k9 + 5] * lz; arr[i3 + 2] = base[t3 + 2] + MI[k9 + 6] * lx + MI[k9 + 7] * ly + MI[k9 + 8] * lz; }
      lastW[t3] = arr[i3]; lastW[t3 + 1] = arr[i3 + 1]; lastW[t3 + 2] = arr[i3 + 2]; lastB[t3] = base[t3]; lastB[t3 + 1] = base[t3 + 1]; lastB[t3 + 2] = base[t3 + 2]; }
    hasLast = true; dirty = true; pa.needsUpdate = true; st.maxOff = mx; st.moved = mv; const T3 = performance.now();
    // 法线：修正后曲面 ≈ 静止曲面按节点（平滑权重）旋转 → 目标法线 = R_k·n_rest；与 GPU 蒙皮法线按 s 插值，再换回绑定空间
    if (NA) { for (let A = 0; A < NA.length; A++) { const narr = NA[A].array, o = N0[A], nr = NR[A];
        for (let u = 0; u < VA.length; u++) { const t = VA[u], i3 = 3 * V[t], k = vNode[t], k4 = 4 * k, k9 = 9 * k, u3 = 3 * u;
          const nx0 = o[u3], ny0 = o[u3 + 1], nz0 = o[u3 + 2];
          let gx = MB[k9] * nx0 + MB[k9 + 3] * ny0 + MB[k9 + 6] * nz0, gy = MB[k9 + 1] * nx0 + MB[k9 + 4] * ny0 + MB[k9 + 7] * nz0, gz = MB[k9 + 2] * nx0 + MB[k9 + 5] * ny0 + MB[k9 + 8] * nz0;
          const gl = 1 / (Math.sqrt(gx * gx + gy * gy + gz * gz) || 1);
          const rx = RQ[k4], ry = RQ[k4 + 1], rz = RQ[k4 + 2], rw = RQ[k4 + 3], x = nr[u3], y = nr[u3 + 1], z = nr[u3 + 2];
          const ix = rw * x + ry * z - rz * y, iy = rw * y + rz * x - rx * z, iz = rw * z + rx * y - ry * x, iw = -rx * x - ry * y - rz * z;
          const tx = ix * rw - iw * rx - iy * rz + iz * ry, ty = iy * rw - iw * ry - iz * rx + ix * rz, tz = iz * rw - iw * rz - ix * ry + iy * rx;
          gx = (1 - s) * gx * gl + s * tx; gy = (1 - s) * gy * gl + s * ty; gz = (1 - s) * gz * gl + s * tz;
          const bx = MI[k9] * gx + MI[k9 + 1] * gy + MI[k9 + 2] * gz, by = MI[k9 + 3] * gx + MI[k9 + 4] * gy + MI[k9 + 5] * gz, bz = MI[k9 + 6] * gx + MI[k9 + 7] * gy + MI[k9 + 8] * gz;
          const bl = 1 / (Math.sqrt(bx * bx + by * by + bz * bz) || 1); narr[i3] = bx * bl; narr[i3 + 1] = by * bl; narr[i3 + 2] = bz * bl; }
        NA[A].needsUpdate = true; } nDirty = true; }
    const T4 = performance.now(); st.tb = [T0, T1, T2, T3, T4].map((x, i, a) => i ? +(x - a[i - 1]).toFixed(2) : 0).slice(1);
  }
  st.initMs = +(performance.now() - tInit).toFixed(1);
  const prev = scene.onBeforeRender;
  scene.onBeforeRender = function (...args) { if (prev) prev.apply(this, args); try { update(); } catch (e) { st.err = String(e); } };
  return { stats: st, params: P, update, gate, disable() { restore(); scene.onBeforeRender = prev; } };
}
