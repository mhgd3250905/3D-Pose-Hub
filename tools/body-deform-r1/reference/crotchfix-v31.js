/* crotchfix-v3.1（在 v3 扭转分配之上加「大摆动角胯根体积补偿」，2026-11-28；v3 文件原样保留，?cf2v=3.0 切回）
 * v3.1 新增：LBS 在骨盆↔大腿混合区把旋转线性插值，摆动角 θ 大时混合区顶点落在弦上（体积损失，f201 右胯外侧内收）。
 *   对每个同时带骨盆组（pelvis/spineLower/spineUpper）与大腿权重的顶点，按 rotation 插值补回：
 *   Δ = S·[R(wθ) − (1−w)I − w·R(θ)]·(X_pelvis − c)，R = 大腿相对骨盆的 swing（去扭转）旋转，c = 髋关节中心，w = 大腿在「骨盆组+该大腿」中的份额，S = 两者权重和。
 *   w=0 或 1 时 Δ=0（只作用于混合带）；姿态门：两腿夹角门 s × 该腿摆动角门（θ cf31a0→cf31a1 smoothstep）× 该腿扭转门（与 v3 同）；强度 cf31k。法线同法修正。
 * ---- 以下为 v3 原说明 ----
 * crotchfix-v3（Air Flare 胯根「糖纸效应」修正：大腿扭转分配，2026-11-28）
 * crotchfix.js（r7）、crotchfix-v2.js（v2.0）、crotchfix-v2.1.js 原样保留；本文件独立，?cf2v=3 选用（AF 默认）。
 * 病因：大腿骨绕自身长轴转了较大角度（twist），胯根一圈顶点在 pelvis 与大腿骨之间线性混合（LBS），被拧成细颈。
 * 做法：运行时把每条大腿相对骨盆的旋转做 swing-twist 分解（扭转轴 = 大腿骨局部 +Y，即静止长轴），
 *   给每个带大腿权重的顶点一根「虚拟扭转辅助骨」：大腿骨的贡献换成 M_thigh · R_y(−(1−f)·τ)（在骨局部空间转），
 *   f 沿大腿长轴从胯根 0 平滑升到大腿中段 1 —— 胯根一圈只跟 swing 走（与骨盆混合不再被拧），扭转沿大腿逐渐加回，
 *   中段以下与原蒙皮完全一致（膝、小腿不受影响）。左右大腿权重都有的顶点（裆缝）两侧差量相加。
 * 实现：GPU 仍按原权重/原骨骼矩阵蒙皮；本模块在 CPU 上算目标位置与 GPU 结果之差 g，用该顶点 GPU 混合矩阵 A 的逆换回绑定空间写入 position：
 *   p' = p + A⁻¹·Σ_T w_T·G_T·(R_β − I)·C_T·p；法线同理（normal 给描边、toonN 给 toon 明暗）。C_T = boneInverse·bindMatrix，G_T = bindMatrixInverse·boneWorld。
 *   与 r7 叠加：以当前 position（含 r7 每帧写入的抬平）为基准，只加扭转分配的差量。不与 v2.1 叠加（v2.1 的平滑差量按「拧过的」LBS 算，叠上会重复补）。
 * 姿态门：s = 两腿夹角门（θ 60°→90° smoothstep）；另加扭转门（|τ|<8° 该腿不动，8°→15° 渐入）。s=0 时 position / normal / toonN 逐顶点还原。 */
import * as THREE from 'three';
export const CROTCHFIX_V31_VERSION = 'v3.1';
export function applyCrotchFixV31({ scene, mesh, opts = {} }) {
  const tInit = performance.now();
  const q = new URLSearchParams(location.search), num = (k, d) => (q.has(k) ? +q.get(k) : d);
  const P = { t0: num('cf3t0', -0.02), t1: num('cf3t1', 0.22), g0: num('cf3g0', 8), prune: num('cf3p', 0.004), g1: num('cf3g1', 15), th0: num('cf3a0', 60), th1: num('cf3a1', 90), k: num('cf3k', 1), nrm: num('cf3n', 1), sk: num('cf31k', 1.9), sa0: num('cf31a0', 45), sa1: num('cf31a1', 75), stg: num('cf31tg', 1), m0: num('cf31m0', -1), m1: num('cf31m1', -0.3), f0: num('cf31f0', 0.08), f1: num('cf31f1', 0.14), legs: num('cf31legs', 3), rad: num('cf31rad', 1), b0: num('cf31b0', 40), u0: num('cf31u0', 0.03), u1: num('cf31u1', 0.07), b1: num('cf31b1', 90), ...opts };
  const g = mesh.geometry, n = g.attributes.position.count, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, bonesArr = mesh.skeleton.bones, NB = bonesArr.length;
  let pa = g.attributes.position;
  if (!(pa.usage === THREE.DynamicDrawUsage) || pa.isInterleavedBufferAttribute || !(pa.array instanceof Float32Array)) { const f = new Float32Array(n * 3); for (let i = 0; i < n; i++) { f[3 * i] = pa.getX(i); f[3 * i + 1] = pa.getY(i); f[3 * i + 2] = pa.getZ(i); } const a = new THREE.BufferAttribute(f, 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', a); pa = a; }
  const bi = name => bonesArr.findIndex(b => b.name === name);
  const iP = bi('pelvis'), TH = [bi('leftThigh'), bi('rightThigh')], PG = [iP, bi('spineLower'), bi('spineUpper')].filter(j => j >= 0);
  const sm = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  const bindInv = mesh.bindMatrixInverse, bindM = mesh.bindMatrix;
  // C = boneInverse·bindMatrix：绑定空间 → 大腿骨局部空间（米，关节在原点，局部 +Y 为扭转轴；量化 glb 的反量化也折在其中）
  const C = TH.map(j => new THREE.Matrix4().multiplyMatrices(mesh.skeleton.boneInverses[j], bindM).elements.slice());
  // 顶点表：带任一侧大腿权重、且在大腿中段以上（f<1）的顶点；每侧记权重 w 与扭转去除比例 K = 1 − f
  // v3.1 外侧遮罩：绑定空间里顶点相对本侧髋关节的方向 · 本侧外向（两髋连线），内侧（裆中缝、两腿内侧）不补，平滑过渡
  const CR = TH.map(j => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(mesh.skeleton.boneInverses[j]).invert()).applyMatrix4(bindM)), LAT = [CR[0].clone().sub(CR[1]).normalize(), CR[1].clone().sub(CR[0]).normalize()];
  const maskOf = (k, x, y, z) => { const dx = x - CR[k].x, dy = y - CR[k].y, dz = z - CR[k].z, l = Math.hypot(dx, dy, dz) || 1; return sm(((dx * LAT[k].x + dy * LAT[k].y + dz * LAT[k].z) / l - P.m0) / (P.m1 - P.m0)); };
  const idx = [], wl = [], kl = [], wr = [], kr = [], hl = [], sl = [], hr = [], sr = [], ar = pa.array;
  for (let i = 0; i < n; i++) { let w0 = 0, w1 = 0, wo = 0, tot = 0; for (let c = 0; c < 4; c++) { const ww = SW.getComponent(i, c), b = SI.getComponent(i, c); tot += ww; if (b === TH[0]) w0 += ww; else if (b === TH[1]) w1 += ww; else if (PG.includes(b)) wo += ww; }
    if (tot <= 0 || (w0 <= 1e-4 && w1 <= 1e-4)) continue; const x = ar[3 * i], y = ar[3 * i + 1], z = ar[3 * i + 2];
    const K = [0, 1].map(s => { const c = C[s], t = -(c[1] * x + c[5] * y + c[9] * z + c[13]); return 1 - sm((t - P.t0) / (P.t1 - P.t0)); });
    const k0 = w0 > 1e-4 ? K[0] : 0, k1 = w1 > 1e-4 ? K[1] : 0;
    // v3.1 混合带：h = 大腿在「骨盆组+该大腿」中的份额，S = 两者权重和（归一）；h(1−h)·S 太小的不做体积补偿
    const tA = [0, 1].map(s => -(C[s][1] * x + C[s][5] * y + C[s][9] * z + C[s][13])), S0 = (w0 + wo) / tot * maskOf(0, x, y, z) * (1 - sm((tA[0] - P.f0) / (P.f1 - P.f0))) * sm((tA[0] - P.u0) / (P.u1 - P.u0)), S1 = (w1 + wo) / tot * maskOf(1, x, y, z) * (1 - sm((tA[1] - P.f0) / (P.f1 - P.f0))) * sm((tA[1] - P.u0) / (P.u1 - P.u0)), h0 = w0 > 1e-4 && wo > 1e-4 ? w0 / (w0 + wo) : 0, h1 = w1 > 1e-4 && wo > 1e-4 ? w1 / (w1 + wo) : 0, b0 = h0 * (1 - h0) * S0, b1 = h1 * (1 - h1) * S1;
    if (w0 * k0 / tot < P.prune && w1 * k1 / tot < P.prune && b0 < P.prune && b1 < P.prune) continue; // 剪枝：w·K 与混合带系数都太小（位移 <≈0.3 mm）的顶点不处理
    idx.push(i); wl.push(w0 / tot); kl.push(k0); wr.push(w1 / tot); kr.push(k1); hl.push(b0 >= P.prune ? h0 : 0); sl.push(S0); hr.push(b1 >= P.prune ? h1 : 0); sr.push(S1); }
  const V = Int32Array.from(idx), WL = Float32Array.from(wl), KL = Float32Array.from(kl), WR = Float32Array.from(wr), KR = Float32Array.from(kr), HL = Float32Array.from(hl), SL = Float32Array.from(sl), HR = Float32Array.from(hr), SR = Float32Array.from(sr), NV = V.length;
  const nI = new Int32Array(NV * 4), nW = new Float32Array(NV * 4);
  for (let u = 0; u < NV; u++) { const i = V[u]; let tot = 0; for (let c = 0; c < 4; c++) tot += SW.getComponent(i, c); for (let c = 0; c < 4; c++) { nI[4 * u + c] = SI.getComponent(i, c); nW[4 * u + c] = SW.getComponent(i, c) / (tot || 1); } }
  let volVerts = 0; for (let u = 0; u < NV; u++) if (HL[u] > 0 || HR[u] > 0) volVerts++;
  const st = { version: CROTCHFIX_V31_VERSION, verts: NV, volVerts, s: 0, theta: 0, twistL: 0, twistR: 0, swingL: 0, swingR: 0, volL: 0, volR: 0, maxOff: 0, ms: 0, frames: 0 };
  const bm = new THREE.Matrix4(), be = new Float32Array(NB * 16), Gm = new THREE.Matrix4(), G = [new Float32Array(9), new Float32Array(9)];
  const calcBM = () => { for (let j = 0; j < NB; j++) { bm.multiplyMatrices(bindInv, bonesArr[j].matrixWorld).multiply(mesh.skeleton.boneInverses[j]).multiply(bindM); be.set(bm.elements, 16 * j); } };
  const base = new Float32Array(NV * 3), lastW = new Float32Array(NV * 3), lastB = new Float32Array(NV * 3);
  let hasLast = false, dirty = false, NA = null, N0 = null, nDirty = false;
  function initN() { const N = g.attributes.normal; if (N && (N.isInterleavedBufferAttribute || !(N.array instanceof Float32Array))) { const a = new Float32Array(N.count * 3); for (let i = 0; i < N.count; i++) { a[3 * i] = N.getX(i); a[3 * i + 1] = N.getY(i); a[3 * i + 2] = N.getZ(i); } const b = new THREE.BufferAttribute(a, 3); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('normal', b); }
    NA = [g.attributes.normal, g.attributes.toonN].filter(Boolean);
    N0 = NA.map(A => { const o = new Float32Array(NV * 3); for (let u = 0; u < NV; u++) { const i = V[u]; o[3 * u] = A.array[3 * i]; o[3 * u + 1] = A.array[3 * i + 1]; o[3 * u + 2] = A.array[3 * i + 2]; } return o; }); }
  function restoreN() { if (!nDirty) return; for (let a = 0; a < NA.length; a++) { const arr = NA[a].array, o = N0[a]; for (let u = 0; u < NV; u++) { const i3 = 3 * V[u]; arr[i3] = o[3 * u]; arr[i3 + 1] = o[3 * u + 1]; arr[i3 + 2] = o[3 * u + 2]; } NA[a].needsUpdate = true; } nDirty = false; }
  function restore() { const arr = pa.array; if (hasLast) { for (let u = 0; u < NV; u++) { const i3 = 3 * V[u]; for (let c = 0; c < 3; c++) if (arr[i3 + c] === lastW[3 * u + c]) arr[i3 + c] = lastB[3 * u + c]; } hasLast = false; pa.needsUpdate = true; } restoreN(); }
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), dl = new THREE.Vector3(), dr = new THREE.Vector3();
  function gate() {
    dl.set(0, -1, 0).applyQuaternion(bonesArr[TH[0]].getWorldQuaternion(qa)); dr.set(0, -1, 0).applyQuaternion(bonesArr[TH[1]].getWorldQuaternion(qa));
    const th = Math.acos(Math.max(-1, Math.min(1, dl.dot(dr)))) * 180 / Math.PI; st.theta = th; return P.k * sm((th - P.th0) / (P.th1 - P.th0)); }
  function twistOf(j) { bonesArr[iP].getWorldQuaternion(qa); bonesArr[j].getWorldQuaternion(qb); qa.invert().multiply(qb); // 大腿相对骨盆（静止 = 单位四元数）
    if (qa.w < 0) { qa.x = -qa.x; qa.y = -qa.y; qa.z = -qa.z; qa.w = -qa.w; } return 2 * Math.atan2(qa.y, qa.w); } // (−π, π]
  // v3.1：该腿 swing（去扭转）相对旋转，输出空间轴角 + 髋关节中心
  const qs = new THREE.Quaternion(), qt = new THREE.Quaternion(), qP = new THREE.Quaternion(), cv = new THREE.Vector3(), bq = new THREE.Quaternion(), bsc = new THREE.Vector3(), bpo = new THREE.Vector3();
  mesh.bindMatrixInverse.decompose(bpo, bq, bsc);
  const SW_ = [0, 1].map(() => ({ ax: 0, ay: 0, az: 0, th: 0, cx: 0, cy: 0, cz: 0, ch: 1, sh: 0, R: new Float64Array(9) }));
  function swingOf(k) { const j = TH[k], o = SW_[k]; bonesArr[iP].getWorldQuaternion(qP); bonesArr[j].getWorldQuaternion(qb); qs.copy(qP).invert().multiply(qb);
    if (qs.w < 0) { qs.x = -qs.x; qs.y = -qs.y; qs.z = -qs.z; qs.w = -qs.w; } const ln = Math.hypot(qs.y, qs.w) || 1; qt.set(0, qs.y / ln, 0, qs.w / ln).invert(); qs.multiply(qt); // swing = q·t⁻¹
    qs.premultiply(qP).multiply(qt.copy(qP).invert()); qs.premultiply(bq).multiply(qt.copy(bq).invert()); if (qs.w < 0) { qs.x = -qs.x; qs.y = -qs.y; qs.z = -qs.z; qs.w = -qs.w; }
    const sn = Math.hypot(qs.x, qs.y, qs.z); o.th = 2 * Math.atan2(sn, qs.w); if (sn > 1e-9) { o.ax = qs.x / sn; o.ay = qs.y / sn; o.az = qs.z / sn; } else { o.ax = 1; o.ay = 0; o.az = 0; }
    cv.setFromMatrixPosition(bonesArr[j].matrixWorld).applyMatrix4(mesh.bindMatrixInverse); o.cx = cv.x; o.cy = cv.y; o.cz = cv.z; return o; }
  // 行主序 3×3 Rodrigues；R(θ) 每腿每帧一次，R(hθ) 用四元数 nlerp 近似（无三角函数）
  const rod = (o, c, sn, M) => { const t = 1 - c, ax = o.ax, ay = o.ay, az = o.az; M[0] = c + t * ax * ax; M[1] = t * ax * ay - sn * az; M[2] = t * ax * az + sn * ay; M[3] = t * ax * ay + sn * az; M[4] = c + t * ay * ay; M[5] = t * ay * az - sn * ax; M[6] = t * ax * az - sn * ay; M[7] = t * ay * az + sn * ax; M[8] = c + t * az * az; };
  const RhL = new Float64Array(9), RhR = new Float64Array(9), DL = new Float64Array(9), DR = new Float64Array(9), dV = new Float64Array(3);
  // D = R(hθ) − (1−h)I − h·R(θ)（未乘 S·g）；Rh 同时给出（径向投影用）
  const mkD = (o, h, Rh, D) => { const w = (1 - h) + h * o.ch, q = h * o.sh, n = w * w + q * q; rod(o, (w * w - q * q) / n, 2 * w * q / n, Rh); const R = o.R; for (let i = 0; i < 9; i++) D[i] = Rh[i] - h * R[i]; D[0] -= 1 - h; D[4] -= 1 - h; D[8] -= 1 - h; };
  const volP = (Rh, D, f, vx, vy, vz, acc, rad) => { let dx = D[0] * vx + D[1] * vy + D[2] * vz, dy = D[3] * vx + D[4] * vy + D[5] * vz, dz = D[6] * vx + D[7] * vy + D[8] * vz;
    if (rad) { const ax_ = Rh[0] * vx + Rh[1] * vy + Rh[2] * vz, ay_ = Rh[3] * vx + Rh[4] * vy + Rh[5] * vz, az_ = Rh[6] * vx + Rh[7] * vy + Rh[8] * vz, l2 = ax_ * ax_ + ay_ * ay_ + az_ * az_ || 1, dp = Math.max(0, dx * ax_ + dy * ay_ + dz * az_) / l2; dx = dp * ax_; dy = dp * ay_; dz = dp * az_; } // 只保留沿「髋关节中心→顶点」向外的分量：只补体积，不横移、不内收
    acc[0] += f * dx; acc[1] += f * dy; acc[2] += f * dz; };
  function update_() {
    st.frames++; const s = gate(); st.s = s; const arr = pa.array;
    const tw = [twistOf(TH[0]), twistOf(TH[1])]; st.twistL = +(tw[0] * 57.29578).toFixed(1); st.twistR = +(tw[1] * 57.29578).toFixed(1);
    // v3.1 大扭转门：|τ| 超过 cf31b0→cf31b1（默认 40°→90°）时即使两腿夹角 <60° 也做扭转分配（AF 起势 f66–81 右腿 −133°）；托马斯/健身扭转 ≤7°，不受影响
    const sT = [0, 1].map(k => Math.max(s, P.k * sm((Math.abs(tw[k]) * 57.29578 - P.b0) / (P.b1 - P.b0))));
    if (sT[0] <= 1e-4 && sT[1] <= 1e-4) { if (dirty) { restore(); dirty = false; } st.maxOff = 0; return; }
    // 基准 = 当前 position（含 r7 本帧写入）；若仍是本模块上一帧写的值，取当时的基准
    for (let u = 0; u < NV; u++) { const i3 = 3 * V[u], u3 = 3 * u; for (let c = 0; c < 3; c++) { const cur = arr[i3 + c]; base[u3 + c] = (hasLast && cur === lastW[u3 + c]) ? lastB[u3 + c] : cur; } }
    calcBM();
    for (let k = 0; k < 2; k++) { Gm.multiplyMatrices(bindInv, bonesArr[TH[k]].matrixWorld); const e = Gm.elements, Gk = G[k]; Gk[0] = e[0]; Gk[1] = e[1]; Gk[2] = e[2]; Gk[3] = e[4]; Gk[4] = e[5]; Gk[5] = e[6]; Gk[6] = e[8]; Gk[7] = e[9]; Gk[8] = e[10]; }
    if (P.nrm > 0 && !NA) initN();
    const tg = t => t * sm((Math.abs(t) * 57.29578 - P.g0) / (P.g1 - P.g0)); // 扭转门：|τ|<8° 不动，>15° 全量
    const tL0 = tg(tw[0]), tR0 = tg(tw[1]);
    const sw = [swingOf(0), swingOf(1)]; st.swingL = +(sw[0].th * 57.29578).toFixed(1); st.swingR = +(sw[1].th * 57.29578).toFixed(1);
    const tgw = t => (P.stg > 0 ? sm((Math.abs(t) * 57.29578 - P.g0) / (P.g1 - P.g0)) : 1); // 体积补偿也过该腿扭转门（托马斯/健身强制开时不变）
    const vg = [0, 1].map(k => ((P.legs >> k) & 1) * P.sk * s * sm((sw[k].th * 57.29578 - P.sa0) / (P.sa1 - P.sa0)) * tgw(tw[k])); st.volL = +vg[0].toFixed(3); st.volR = +vg[1].toFixed(3);
    if (tL0 === 0 && tR0 === 0 && vg[0] === 0 && vg[1] === 0) { if (dirty) { restore(); dirty = false; } st.maxOff = 0; return; }
    const pe = be, pO = 16 * iP, p0 = pe[pO], p1 = pe[pO + 1], p2 = pe[pO + 2], p4 = pe[pO + 4], p5 = pe[pO + 5], p6 = pe[pO + 6], p8 = pe[pO + 8], p9 = pe[pO + 9], p10 = pe[pO + 10], p12 = pe[pO + 12], p13 = pe[pO + 13], p14 = pe[pO + 14];
    // Δ(v) = S·g·[R(hθ)v − (1−h)v − h·R(θ)v]；Rodrigues
    for (const o of sw) { rod(o, Math.cos(o.th), Math.sin(o.th), o.R); o.ch = Math.cos(o.th / 2); o.sh = Math.sin(o.th / 2); }
    const vgL = vg[0], vgR = vg[1], oL = sw[0], oR = sw[1];
    const tL = -tL0 * sT[0], tR = -tR0 * sT[1], cL = C[0], cR = C[1], gL = G[0], gR = G[1], e = be; let mx = 0;
    const cL0 = cL[0], cL2 = cL[2], cL4 = cL[4], cL6 = cL[6], cL8 = cL[8], cL10 = cL[10], cL12 = cL[12], cL14 = cL[14], cR0 = cR[0], cR2 = cR[2], cR4 = cR[4], cR6 = cR[6], cR8 = cR[8], cR10 = cR[10], cR12 = cR[12], cR14 = cR[14];
    for (let u = 0; u < NV; u++) {
      const i3 = 3 * V[u], u3 = 3 * u, u4 = 4 * u, bL = tL * KL[u], bR = tR * KR[u];
      let a0 = 0, a1 = 0, a2 = 0, a4 = 0, a5 = 0, a6 = 0, a8 = 0, a9 = 0, a10 = 0;
      for (let c = 0; c < 4; c++) { const w = nW[u4 + c]; if (w <= 0) continue; const p = 16 * nI[u4 + c]; a0 += w * e[p]; a1 += w * e[p + 1]; a2 += w * e[p + 2]; a4 += w * e[p + 4]; a5 += w * e[p + 5]; a6 += w * e[p + 6]; a8 += w * e[p + 8]; a9 += w * e[p + 9]; a10 += w * e[p + 10]; }
      const A_ = a5 * a10 - a9 * a6, B_ = -(a1 * a10 - a9 * a2), C_ = a1 * a6 - a5 * a2, id = 1 / (a0 * A_ + a4 * B_ + a8 * C_);
      const m0 = A_ * id, m3 = -(a4 * a10 - a8 * a6) * id, m6 = (a4 * a9 - a8 * a5) * id, m1 = B_ * id, m4 = (a0 * a10 - a8 * a2) * id, m7 = -(a0 * a9 - a8 * a1) * id, m2 = C_ * id, m5 = -(a0 * a6 - a4 * a2) * id, m8 = (a0 * a5 - a4 * a1) * id;
      const px = base[u3], py = base[u3 + 1], pz = base[u3 + 2], wL = WL[u], wR = WR[u];
      // 骨局部向量 v = C·p 的 (x,z) 绕局部 Y 转 β 的差量 (R−I)v，经 G 到输出空间，乘权重；两侧相加
      let lcb = 0, lsb = 0, rcb = 0, rsb = 0, ox = 0, oy = 0, oz = 0;
      if (wL > 0 && bL !== 0) { lcb = Math.cos(bL) - 1; lsb = Math.sin(bL); const vx = cL0 * px + cL4 * py + cL8 * pz + cL12, vz = cL2 * px + cL6 * py + cL10 * pz + cL14, rx = wL * (lcb * vx + lsb * vz), rz = wL * (-lsb * vx + lcb * vz); ox += gL[0] * rx + gL[6] * rz; oy += gL[1] * rx + gL[7] * rz; oz += gL[2] * rx + gL[8] * rz; }
      if (wR > 0 && bR !== 0) { rcb = Math.cos(bR) - 1; rsb = Math.sin(bR); const vx = cR0 * px + cR4 * py + cR8 * pz + cR12, vz = cR2 * px + cR6 * py + cR10 * pz + cR14, rx = wR * (rcb * vx + rsb * vz), rz = wR * (-rsb * vx + rcb * vz); ox += gR[0] * rx + gR[6] * rz; oy += gR[1] * rx + gR[7] * rz; oz += gR[2] * rx + gR[8] * rz; }
      const hL = HL[u], hR = HR[u], doL = vgL > 0 && hL > 0, doR = vgR > 0 && hR > 0; let qx0 = 0, qy0 = 0, qz0 = 0, fL = 0, fR = 0;
      if (doL || doR) { qx0 = p0 * px + p4 * py + p8 * pz + p12; qy0 = p1 * px + p5 * py + p9 * pz + p13; qz0 = p2 * px + p6 * py + p10 * pz + p14; dV[0] = ox; dV[1] = oy; dV[2] = oz;
        fL = doL ? SL[u] * vgL : 0; fR = doR ? SR[u] * vgR : 0; if (doL) { mkD(oL, hL, RhL, DL); volP(RhL, DL, fL, qx0 - oL.cx, qy0 - oL.cy, qz0 - oL.cz, dV, P.rad); } if (doR) { mkD(oR, hR, RhR, DR); volP(RhR, DR, fR, qx0 - oR.cx, qy0 - oR.cy, qz0 - oR.cz, dV, P.rad); } ox = dV[0]; oy = dV[1]; oz = dV[2]; }
      const l2 = ox * ox + oy * oy + oz * oz; if (l2 > mx) mx = l2;
      arr[i3] = px + m0 * ox + m3 * oy + m6 * oz; arr[i3 + 1] = py + m1 * ox + m4 * oy + m7 * oz; arr[i3 + 2] = pz + m2 * ox + m5 * oy + m8 * oz;
      lastW[u3] = arr[i3]; lastW[u3 + 1] = arr[i3 + 1]; lastW[u3 + 2] = arr[i3 + 2]; lastB[u3] = px; lastB[u3 + 1] = py; lastB[u3 + 2] = pz;
      if (NA) for (let A = 0; A < NA.length; A++) { const na = NA[A].array, n0 = N0[A], nx = n0[u3], ny = n0[u3 + 1], nz = n0[u3 + 2]; let hx = 0, hy = 0, hz = 0;
        if (lsb !== 0 || lcb !== 0) { const vx = cL0 * nx + cL4 * ny + cL8 * nz, vz = cL2 * nx + cL6 * ny + cL10 * nz, rx = wL * (lcb * vx + lsb * vz), rz = wL * (-lsb * vx + lcb * vz); hx += gL[0] * rx + gL[6] * rz; hy += gL[1] * rx + gL[7] * rz; hz += gL[2] * rx + gL[8] * rz; }
        if (rsb !== 0 || rcb !== 0) { const vx = cR0 * nx + cR4 * ny + cR8 * nz, vz = cR2 * nx + cR6 * ny + cR10 * nz, rx = wR * (rcb * vx + rsb * vz), rz = wR * (-rsb * vx + rcb * vz); hx += gR[0] * rx + gR[6] * rz; hy += gR[1] * rx + gR[7] * rz; hz += gR[2] * rx + gR[8] * rz; }
        if (doL || doR) { const bx = p0 * nx + p4 * ny + p8 * nz, by = p1 * nx + p5 * ny + p9 * nz, bz = p2 * nx + p6 * ny + p10 * nz;
          hx += fL * (DL[0] * bx + DL[1] * by + DL[2] * bz) + fR * (DR[0] * bx + DR[1] * by + DR[2] * bz); hy += fL * (DL[3] * bx + DL[4] * by + DL[5] * bz) + fR * (DR[3] * bx + DR[4] * by + DR[5] * bz); hz += fL * (DL[6] * bx + DL[7] * by + DL[8] * bz) + fR * (DR[6] * bx + DR[7] * by + DR[8] * bz); }
        const qx = nx + m0 * hx + m3 * hy + m6 * hz, qy = ny + m1 * hx + m4 * hy + m7 * hz, qz = nz + m2 * hx + m5 * hy + m8 * hz, ln = 1 / (Math.sqrt(qx * qx + qy * qy + qz * qz) || 1);
        na[i3] = qx * ln; na[i3 + 1] = qy * ln; na[i3 + 2] = qz * ln; }
    }
    hasLast = true; dirty = true; pa.needsUpdate = true; if (NA) { for (const A of NA) A.needsUpdate = true; nDirty = true; } st.maxOff = +Math.sqrt(mx).toFixed(4);
  }
  function update() { const t0 = performance.now(); try { update_(); } finally { st.ms = +(performance.now() - t0).toFixed(3); } }
  if (P.nrm > 0) initN(); // 加载时就把 normal 换成等值 Float32（避免首个形变帧卡顿；数值不变）
  st.initMs = +(performance.now() - tInit).toFixed(1);
  const prev = scene.onBeforeRender;
  scene.onBeforeRender = function (...args) { if (prev) prev.apply(this, args); try { update(); } catch (e) { st.err = String(e); } };
  return { stats: st, params: P, update, gate, disable() { restore(); scene.onBeforeRender = prev; } };
}
