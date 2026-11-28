/* crotchfix-v2（Air Flare 胯根体积修正，2026-11-28）—— 旧版 crotchfix.js（r7）保留不动，可叠加或单独开关。
 * 成因：coach-v3r3 的 pants 网格胯根一圈顶点由 pelvis 与 leftThigh/rightThigh（裆部中线还同时挂两条大腿）线性混合（LBS）。
 *   AF 大开腿（两腿夹角 > ~110°）同时大腿大幅外展+轴向扭转时，LBS 对旋转矩阵做线性平均，混合区体积塌缩（candy-wrapper），
 *   在大腿根内侧/腹股沟到裆部形成一圈大凹陷与褶痕；r7 crotchfix 只沿两腿角平分线抬中线条带和臀部后侧行，管不到大腿根这一圈。
 * 做法（每帧 CPU，仅 pants 网格胯根混合区约 1.2 万焊接点，scene.onBeforeRender）：
 *   1) 蒙皮层：混合区改用对偶四元数蒙皮（DQS）求目标位置，位移 = DQS − LBS（保体积，消掉大腿根「打结」凹陷）；
 *      防鼓包：DQS 只允许把顶点离主导大腿轴的半径补回 max(静止半径, LBS 半径)+4 mm，超出按比例截掉；
 *      裆部中线（左右大腿同时拉）不用自身 DQS（对向旋转混合会鼓包），位移由两侧调和插值补上；
 *      腰头（静止 y>0.91）渐隐，上衣下摆不跟随也不露缝。
 *   2) 形变层：结果曲面上「只外推」拉普拉斯平滑（凹处沿法线外推，凸处不动），磨圆剩余褶痕尖角；
 *   3) 位移场邻域平滑 + 软限幅（7 cm·tanh），换回绑定空间写入 position（描边共享同一 position 属性，同步）。
 * 触发：强度 s = 夹角门 × 躯干倒立门 × 髋屈门（全部 smoothstep 渐入）；s=0 时该网格逐顶点恢复为修正前（与不加载本模块一致）。
 * 与 r7 共存：r7 每帧可能重写或缓存它负责的顶点，本模块按「上次写入值」判断底值，不会累加。 */
import * as THREE from 'three';
export const CROTCHFIX_V2_VERSION = 'v2.0';
export function applyCrotchFixV2({ scene, mesh, opts = {} }) {
  const q = new URLSearchParams(location.search), num = (k, d) => (q.has(k) ? +q.get(k) : d);
  const P = {
    k: num('cf2k', 1), kd: num('cf2kd', 1), ki: num('cf2ki', 1),
    th0: num('cf2t0', 100), th1: num('cf2t1', 120),      // 两大腿夹角渐入（度）
    up0: num('cf2u0', 0.2), up1: num('cf2u1', -0.1),    // 躯干上方向 y 分量（倒立门）：≥up0（躯干直立/水平偏上）为 0，≤up1（倒立）为满
    e0: num('cf2e0', 140), e1: num('cf2e1', 115),        // 髋屈（腿角平分线与躯干下方向夹角）：≥e0 为 0
    mx0: num('cf2m0', 0.08), mxw: num('cf2mw', 0.17), hit: num('cf2h', 40), tol: num('cf2tol', 0.004), tw0: num('cf2tw', 0.03), ymax: num('cf2y1', 0.98), ymaxf: num('cf2y1f', 0.07), ymin: 0.66, yfade: 0.06, it: num('cf2i', 25), lam: 0.7, sm: num('cf2s', 3), cap: num('cf2c', 0.07), ...opts,
  };
  const g = mesh.geometry, n = g.attributes.position.count, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, bonesArr = mesh.skeleton.bones;
  let pa = g.attributes.position;
  if (!(pa.usage === THREE.DynamicDrawUsage)) { const a = new THREE.BufferAttribute(new Float32Array(pa.array), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', a); pa = a; }
  const rest = new Float32Array(pa.array);
  const bi = name => bonesArr.findIndex(b => b.name === name);
  const iL = bi('leftThigh'), iR = bi('rightThigh'), iP = bi('pelvis'), iSU = bi('spineUpper');
  const sm = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  mesh.updateMatrixWorld(true); bonesArr.forEach(b => b.updateMatrixWorld(true));
  const bm = bonesArr.map(() => new THREE.Matrix4()), Tb = bonesArr.map(() => new THREE.Matrix4()), Qinv = bonesArr.map(() => new THREE.Matrix4());
  const calcBM = () => { for (let j = 0; j < bonesArr.length; j++) bm[j].multiplyMatrices(mesh.bindMatrixInverse, bonesArr[j].matrixWorld).multiply(mesh.skeleton.boneInverses[j]).multiply(mesh.bindMatrix); };
  // 加载时骨骼为静止姿势（局部旋转单位）：bm_rest = 绑定空间 → 网格空间（量化反量化折在其中），记其逆
  calcBM(); for (let j = 0; j < bonesArr.length; j++) Qinv[j].copy(bm[j]).invert();
  const axis = (b, J, Dv) => { const inv = new THREE.Matrix4().copy(mesh.matrixWorld).invert(); b.getWorldPosition(J).applyMatrix4(inv); Dv.set(0, -1, 0).applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion())).transformDirection(inv); };
  const J0L = new THREE.Vector3(), D0L = new THREE.Vector3(), J0R = new THREE.Vector3(), D0R = new THREE.Vector3(), JL = new THREE.Vector3(), DL = new THREE.Vector3(), JR = new THREE.Vector3(), DR = new THREE.Vector3();
  axis(bonesArr[iL], J0L, D0L); axis(bonesArr[iR], J0R, D0R);
  const rad = (x, y, z, J, Dv) => { const ax = x - J.x, ay = y - J.y, az = z - J.z, d = ax * Dv.x + ay * Dv.y + az * Dv.z; return Math.sqrt(Math.max(0, ax * ax + ay * ay + az * az - d * d)); };
  const W0 = new Float32Array(n * 3); { const v = new THREE.Vector3(), o = new THREE.Vector3(), t = new THREE.Vector3();
    for (let i = 0; i < n; i++) { v.fromArray(rest, 3 * i); o.set(0, 0, 0); for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c); if (w > 0) o.addScaledVector(t.copy(v).applyMatrix4(bm[SI.getComponent(i, c)]), w); } o.toArray(W0, 3 * i); } }
  // 区域：静止 y > ymin 且挂有大腿权重的顶点（混合区）+ 两圈外围（固定边界，只参与邻接）
  const thighW = i => { let s = 0, tot = 0; for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c), b = SI.getComponent(i, c); tot += w; if (b === iL || b === iR) s += w; } return tot > 0 ? s / tot : 0; };
  const key = i => Math.round(W0[3 * i] * 1e4) + ',' + Math.round(W0[3 * i + 1] * 1e4) + ',' + Math.round(W0[3 * i + 2] * 1e4);
  const wk = new Map(), widAll = new Int32Array(n); let nwAll = 0;
  for (let i = 0; i < n; i++) { const kk = key(i); if (!wk.has(kk)) wk.set(kk, nwAll++); widAll[i] = wk.get(kk); }
  const rwN = new Float32Array(nwAll);
  for (let i = 0; i < n; i++) { const y = W0[3 * i + 1], tw = thighW(i); if (y < P.ymin || tw <= P.tw0 || tw >= 1 - P.tw0) continue;
    const r = sm((y - P.ymin) / P.yfade) * sm((P.ymax - y) / P.ymaxf) * sm((Math.min(tw, 1 - tw) - P.tw0) / 0.08); /* 腰头附近渐隐（上衣下摆不跟随，避免露缝） */ const A = widAll[i]; if (r > rwN[A]) rwN[A] = r; }
  const idxA = g.index.array, adj = Array.from({ length: nwAll }, () => null);
  const link = (a, b) => { (adj[a] || (adj[a] = new Set())).add(b); };
  for (let t = 0; t < idxA.length; t += 3) for (let e = 0; e < 3; e++) { const a = widAll[idxA[t + e]], b = widAll[idxA[t + (e + 1) % 3]]; if (a !== b) { link(a, b); link(b, a); } }
  // 区域扩展：混合区 rw 再向外做几次平滑扩散，使过渡更柔和（同时得到外围固定节点）
  const inR = new Uint8Array(nwAll); for (let A = 0; A < nwAll; A++) if (rwN[A] > 0) inR[A] = 1;
  for (let ring = 0; ring < 3; ring++) { const add = []; for (let A = 0; A < nwAll; A++) if (inR[A]) for (const B of adj[A] || []) if (!inR[B]) add.push(B); for (const B of add) inR[B] = 2 + ring; }
  const nodes = [], loc = new Int32Array(nwAll).fill(-1); for (let A = 0; A < nwAll; A++) if (inR[A]) { loc[A] = nodes.length; nodes.push(A); }
  const m = nodes.length, RW = new Float32Array(m); for (let k = 0; k < m; k++) RW[k] = rwN[nodes[k]];
  const NB = nodes.map(A => Int32Array.from([...(adj[A] || [])].map(B => loc[B]).filter(x => x >= 0)));
  const verts = []; for (let i = 0; i < n; i++) if (loc[widAll[i]] >= 0) verts.push(i);
  const V = Int32Array.from(verts), vNode = Int32Array.from(verts.map(i => loc[widAll[i]]));
  const rep = new Int32Array(m).fill(-1); for (let t = 0; t < V.length; t++) if (rep[vNode[t]] < 0) rep[vNode[t]] = V[t];
  const tris = []; for (let t = 0; t < idxA.length; t += 3) { const a = loc[widAll[idxA[t]]], b = loc[widAll[idxA[t + 1]]], c = loc[widAll[idxA[t + 2]]]; if (a >= 0 && b >= 0 && c >= 0 && a !== b && b !== c && a !== c) tris.push(a, b, c); }
  const TR = Int32Array.from(tris);
  // 工作缓冲
  const Pn = new Float32Array(m * 3), Qn = new Float32Array(m * 3), Q2 = new Float32Array(m * 3), Nn = new Float32Array(m * 3), Dn = new Float32Array(m * 3), D2 = new Float32Array(m * 3), Dq = new Float32Array(m * 3), WD = new Float32Array(m);
  const base = new Float32Array(V.length * 3), lastW = new Float32Array(V.length * 3), lastB = new Float32Array(V.length * 3); let hasLast = false;
  const dqr = bonesArr.map(() => new THREE.Quaternion()), dqd = bonesArr.map(() => [0, 0, 0, 0]);
  const Tm = new THREE.Matrix4(), tp = new THREE.Vector3(), ts = new THREE.Vector3(), tq = new THREE.Quaternion(), M = new THREE.Matrix4(), Me = M.elements, Ab = new THREE.Matrix4(), Ainv = new THREE.Matrix3();
  const v = new THREE.Vector3(), o = new THREE.Vector3(), t3 = new THREE.Vector3(), qq = new THREE.Quaternion(), dl = new THREE.Vector3(), dr = new THREE.Vector3(), up = new THREE.Vector3(), a3 = new THREE.Vector3(), b3 = new THREE.Vector3();
  const st = { version: CROTCHFIX_V2_VERSION, verts: V.length, nodes: m, theta: 0, upY: 0, hipE: 0, s: 0, maxOff: 0, moved: 0, frames: 0 };
  const sig = new Float64Array(bonesArr.length * 16); let lastS = -1, dirty = false;
  function restore() { const arr = pa.array; if (!hasLast) return; for (let t = 0; t < V.length; t++) { const i = V[t]; for (let c = 0; c < 3; c++) if (arr[3 * i + c] === lastW[3 * t + c]) arr[3 * i + c] = lastB[3 * t + c]; } hasLast = false; pa.needsUpdate = true; }
  function gate() {
    const inv = Tm.copy(mesh.matrixWorld).invert();
    const bL = bonesArr[iL], bR = bonesArr[iR];
    dl.set(0, -1, 0).applyQuaternion(bL.getWorldQuaternion(qq)); dr.set(0, -1, 0).applyQuaternion(bR.getWorldQuaternion(qq));
    const th = Math.acos(Math.max(-1, Math.min(1, dl.dot(dr)))) * 180 / Math.PI;
    bonesArr[iSU].getWorldPosition(a3); bonesArr[iP].getWorldPosition(b3); up.subVectors(a3, b3).normalize();
    const D = a3.copy(dl).add(dr).normalize(), e = Math.acos(Math.max(-1, Math.min(1, -D.dot(up)))) * 180 / Math.PI;
    st.theta = th; st.upY = up.y; st.hipE = e;
    return P.k * sm((th - P.th0) / (P.th1 - P.th0)) * sm((P.up0 - up.y) / (P.up0 - P.up1)) * sm((P.e0 - e) / (P.e0 - P.e1));
  }
  function update() { const t0 = performance.now(); try { update_(); } finally { st.ms = +(performance.now() - t0).toFixed(2); } }
  function update_() {
    st.frames++; const s = gate(); st.s = s; const arr = pa.array;
    if (s <= 1e-4) { if (dirty) { restore(); dirty = false; } st.maxOff = 0; st.moved = 0; return; }
    // 取底值：本模块上次写入后未被别人改的分量还原为上次底值，否则（r7 本帧重写/复位）以当前值为底
    for (let t = 0; t < V.length; t++) { const i = V[t]; for (let c = 0; c < 3; c++) { const cur = arr[3 * i + c]; base[3 * t + c] = (hasLast && cur === lastW[3 * t + c]) ? lastB[3 * t + c] : cur; } }
    calcBM();
    { let same = dirty && lastS === s; for (let j = 0; j < bonesArr.length; j++) { const e = bm[j].elements; for (let t = 0; t < 16; t++) { if (same && sig[16 * j + t] !== e[t]) same = false; sig[16 * j + t] = e[t]; } }
      if (same) { let baseSame = true; for (let t = 0; t < base.length && baseSame; t++) if (base[t] !== lastB[t]) baseSame = false; if (baseSame) { for (let t = 0; t < V.length; t++) { const i = V[t]; for (let c = 0; c < 3; c++) arr[3 * i + c] = lastW[3 * t + c]; } st.cached = (st.cached || 0) + 1; return; } } }
    lastS = s; axis(bonesArr[iL], JL, DL); axis(bonesArr[iR], JR, DR);
    for (let j = 0; j < bonesArr.length; j++) { Tm.multiplyMatrices(bm[j], Qinv[j]); Tb[j].copy(Tm); Tm.decompose(tp, tq, ts); dqr[j].copy(tq);
      const qx = tq.x, qy = tq.y, qz = tq.z, qw = tq.w, x = tp.x, y = tp.y, z = tp.z; // 对偶部 = 0.5 * (t,0) * q
      dqd[j][0] = 0.5 * (x * qw + y * qz - z * qy); dqd[j][1] = 0.5 * (-x * qz + y * qw + z * qx); dqd[j][2] = 0.5 * (x * qy - y * qx + z * qw); dqd[j][3] = -0.5 * (x * qx + y * qy + z * qz); }
    // 1) 节点 LBS(底值) 与 DQS(W0) → P、DQS 位移
    Dn.fill(0); WD.fill(1);
    for (let k = 0; k < m; k++) { const i = rep[k]; const t = vNodeFirst[k];
      v.set(base[3 * t], base[3 * t + 1], base[3 * t + 2]); o.set(0, 0, 0);
      for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c); if (w > 0) o.addScaledVector(t3.copy(v).applyMatrix4(bm[SI.getComponent(i, c)]), w); }
      Pn[3 * k] = o.x; Pn[3 * k + 1] = o.y; Pn[3 * k + 2] = o.z;
      if (RW[k] <= 0 || P.kd <= 0) continue;
      // DQS：以权重最大骨为符号基准
      let cmax = 0, wmax = -1; for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c); if (w > wmax) { wmax = w; cmax = c; } }
      const r0 = dqr[SI.getComponent(i, cmax)]; let rx = 0, ry = 0, rz = 0, rw = 0, ex = 0, ey = 0, ez = 0, ew = 0;
      for (let c = 0; c < 4; c++) { let w = SW.getComponent(i, c); if (w <= 0) continue; const b = SI.getComponent(i, c), r = dqr[b], d = dqd[b];
        if (r.x * r0.x + r.y * r0.y + r.z * r0.z + r.w * r0.w < 0) w = -w; rx += w * r.x; ry += w * r.y; rz += w * r.z; rw += w * r.w; ex += w * d[0]; ey += w * d[1]; ez += w * d[2]; ew += w * d[3]; }
      const ln = Math.hypot(rx, ry, rz, rw); rx /= ln; ry /= ln; rz /= ln; rw /= ln; ex /= ln; ey /= ln; ez /= ln; ew /= ln;
      // 平移 t = 2 * d * conj(r)
      const tx = 2 * (-ew * rx + ex * rw - ey * rz + ez * ry), ty = 2 * (-ew * ry + ex * rz + ey * rw - ez * rx), tz = 2 * (-ew * rz - ex * ry + ey * rx + ez * rw);
      // DQ 的统一缩放（量化反量化）在 bm 中；W0 已是静止网格空间，Tm=bm*Qinv 为刚体
      qq.set(rx, ry, rz, rw); v.fromArray(W0, 3 * i).applyQuaternion(qq); v.x += tx; v.y += ty; v.z += tz;
      // LBS(W0) 对应的纯蒙皮位置（不含 r7 位移），DQS 位移只取二者差
      o.set(0, 0, 0); for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c); if (w > 0) o.addScaledVector(t3.fromArray(W0, 3 * i).applyMatrix4(Tb[SI.getComponent(i, c)]), w); }
      let wl = 0, wr = 0; for (let c = 0; c < 4; c++) { const b = SI.getComponent(i, c), w = SW.getComponent(i, c); if (b === iL) wl += w; else if (b === iR) wr += w; }
      // 防鼓包：DQS 只用来把离主导大腿轴的半径补回静止值，超出部分按比例截掉
      { const left = wl >= wr, J = left ? JL : JR, Dv = left ? DL : DR, J0 = left ? J0L : J0R, D0 = left ? D0L : D0R;
        const r0 = rad(W0[3 * i], W0[3 * i + 1], W0[3 * i + 2], J0, D0), rL = rad(o.x, o.y, o.z, J, Dv), rD = rad(v.x, v.y, v.z, J, Dv), lim = Math.max(r0, rL) + P.tol;
        if (rD > lim) { const a = Math.max(0, Math.min(1, (lim - rL) / Math.max(1e-6, rD - rL))); v.x = o.x + a * (v.x - o.x); v.y = o.y + a * (v.y - o.y); v.z = o.z + a * (v.z - o.z); } }
      const mix = Math.min(wl, wr) / (wl + wr + 1e-6), f = P.kd * RW[k]; WD[k] = 1 - sm((mix - P.mx0) / P.mxw); // 两腿同时拉的中线顶点（mix 大）权重 WD→0：自身 DQS 对向旋转混合会鼓包，改由下方调和插值
      Dn[3 * k] = f * (v.x - o.x); Dn[3 * k + 1] = f * (v.y - o.y); Dn[3 * k + 2] = f * (v.z - o.z); Dq[3 * k] = Dn[3 * k]; Dq[3 * k + 1] = Dn[3 * k + 1]; Dq[3 * k + 2] = Dn[3 * k + 2];
    }
    // 中线（两腿同时拉）不用自身 DQS，位移由两侧大腿根的 DQS 位移调和插值补上
    for (let it = 0; it < P.hit; it++) { D2.set(Dn); for (let k = 0; k < m; k++) { const wd = WD[k]; if (wd >= 1 || RW[k] <= 0) continue; const L = NB[k]; if (!L.length) continue;
        for (let c = 0; c < 3; c++) { let sum = 0; for (let t = 0; t < L.length; t++) sum += Dn[3 * L[t] + c]; D2[3 * k + c] = wd * Dq[3 * k + c] + (1 - wd) * RW[k] * sum / L.length; } } Dn.set(D2); }
    for (let k = 0; k < m; k++) { Qn[3 * k] = Pn[3 * k] + Dn[3 * k]; Qn[3 * k + 1] = Pn[3 * k + 1] + Dn[3 * k + 1]; Qn[3 * k + 2] = Pn[3 * k + 2] + Dn[3 * k + 2]; }
    // 2) 只外推平滑：凹处沿法线外推
    if (P.ki > 0) for (let it = 0; it < P.it; it++) {
      if (it % 5 === 0) { Nn.fill(0); for (let t = 0; t < TR.length; t += 3) { const a = TR[t], b = TR[t + 1], c = TR[t + 2];
          const ux = Qn[3 * b] - Qn[3 * a], uy = Qn[3 * b + 1] - Qn[3 * a + 1], uz = Qn[3 * b + 2] - Qn[3 * a + 2], wx = Qn[3 * c] - Qn[3 * a], wy = Qn[3 * c + 1] - Qn[3 * a + 1], wz = Qn[3 * c + 2] - Qn[3 * a + 2];
          const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; for (const x of [a, b, c]) { Nn[3 * x] += nx; Nn[3 * x + 1] += ny; Nn[3 * x + 2] += nz; } }
        for (let k = 0; k < m; k++) { const l = Math.hypot(Nn[3 * k], Nn[3 * k + 1], Nn[3 * k + 2]) || 1; Nn[3 * k] /= l; Nn[3 * k + 1] /= l; Nn[3 * k + 2] /= l; } }
      Q2.set(Qn);
      for (let k = 0; k < m; k++) { const r = RW[k]; if (r <= 0) continue; const L = NB[k]; if (!L.length) continue; let sx = 0, sy = 0, sz = 0;
        for (let t = 0; t < L.length; t++) { const b = L[t]; sx += Qn[3 * b]; sy += Qn[3 * b + 1]; sz += Qn[3 * b + 2]; }
        const lx = sx / L.length - Qn[3 * k], ly = sy / L.length - Qn[3 * k + 1], lz = sz / L.length - Qn[3 * k + 2], d = lx * Nn[3 * k] + ly * Nn[3 * k + 1] + lz * Nn[3 * k + 2];
        if (d > 0) { const f = P.lam * P.ki * r * d; Q2[3 * k] += f * Nn[3 * k]; Q2[3 * k + 1] += f * Nn[3 * k + 1]; Q2[3 * k + 2] += f * Nn[3 * k + 2]; } }
      Qn.set(Q2);
    }
    // 3) 位移场平滑（区域内），外围固定为 0
    for (let k = 0; k < m; k++) for (let c = 0; c < 3; c++) Dn[3 * k + c] = RW[k] > 0 ? Qn[3 * k + c] - Pn[3 * k + c] : 0;
    for (let it = 0; it < P.sm; it++) { for (let k = 0; k < m; k++) { if (RW[k] <= 0) { D2[3 * k] = D2[3 * k + 1] = D2[3 * k + 2] = 0; continue; } const L = NB[k];
        for (let c = 0; c < 3; c++) { let sum = 0; for (let t = 0; t < L.length; t++) sum += Dn[3 * L[t] + c]; D2[3 * k + c] = L.length ? 0.5 * Dn[3 * k + c] + 0.5 * sum / L.length : Dn[3 * k + c]; } } Dn.set(D2); }
    // 写回（绑定空间）
    let mx = 0, mv = 0;
    for (let t = 0; t < V.length; t++) { const i = V[t], k = vNode[t]; let lx = s * Dn[3 * k], ly = s * Dn[3 * k + 1], lz = s * Dn[3 * k + 2], l = Math.hypot(lx, ly, lz);
      if (l > 1e-9) { const l2 = P.cap * Math.tanh(l / P.cap), r = l2 / l; lx *= r; ly *= r; lz *= r; l = l2; } /* 软限幅 */ if (l > mx) mx = l;
      if (l < 1e-6) { for (let c = 0; c < 3; c++) arr[3 * i + c] = base[3 * t + c]; }
      else { mv++; M.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
        for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c); if (w > 0) { const e = bm[SI.getComponent(i, c)].elements; for (let u = 0; u < 16; u++) Me[u] += w * e[u]; } }
        Ainv.setFromMatrix4(M).invert(); t3.set(lx, ly, lz).applyMatrix3(Ainv);
        arr[3 * i] = base[3 * t] + t3.x; arr[3 * i + 1] = base[3 * t + 1] + t3.y; arr[3 * i + 2] = base[3 * t + 2] + t3.z; }
      for (let c = 0; c < 3; c++) { lastW[3 * t + c] = arr[3 * i + c]; lastB[3 * t + c] = base[3 * t + c]; } }
    hasLast = true; dirty = true; pa.needsUpdate = true; st.maxOff = mx; st.moved = mv;
    if (q.has('cf2dbg')) { const top = []; for (let t = 0; t < V.length; t++) { const k = vNode[t]; top.push([Math.hypot(Dn[3*k], Dn[3*k+1], Dn[3*k+2]), V[t]]); } top.sort((a, b) => b[0] - a[0]); st.top = top.slice(0, 400).filter((_, j) => j % 20 === 0).map(([l, i]) => { const w = []; for (let c = 0; c < 4; c++) { const x = SW.getComponent(i, c); if (x > 0.02) w.push(bonesArr[SI.getComponent(i, c)].name + ':' + x.toFixed(2)); } return [+l.toFixed(3), +W0[3*i].toFixed(3), +W0[3*i+1].toFixed(3), +W0[3*i+2].toFixed(3), w.join(' ')]; }); }
  }
  const vNodeFirst = new Int32Array(m).fill(-1); for (let t = 0; t < V.length; t++) if (vNodeFirst[vNode[t]] < 0) vNodeFirst[vNode[t]] = t;
  const prev = scene.onBeforeRender;
  scene.onBeforeRender = function (...args) { if (prev) prev.apply(this, args); try { update(); } catch (e) { st.err = String(e); } };
  return { stats: st, params: P, update, gate, disable() { restore(); scene.onBeforeRender = prev; } };
}
