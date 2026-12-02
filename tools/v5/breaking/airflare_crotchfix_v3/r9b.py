"""r9 -> r9b：只改两条大腿的轴向扭转（髋内外旋）。做法：绕「髋→踝」轴整体摆动整条腿（swivel），踝点位置、膝角、踝局部旋转都不变；
扭转（相对静止的 swing-twist 分解，外旋为正）先按时间展开（unwrap），再软限幅到 [EI, EO]，高斯平滑后逐帧解出摆角。"""
import json, sys, math, numpy as np
from scipy.spatial.transform import Rotation as R
from scipy.ndimage import gaussian_filter1d
SRC = sys.argv[1] if len(sys.argv) > 1 else '/workspace/work/af-r9/out/breaking-airflare-r9.json'
DST = sys.argv[2] if len(sys.argv) > 2 else '/workspace/work/crotch-v3/breaking-airflare-r9b.json'
EI, EO, KNEE, SIG, LAM = -30.0, 40.0, 8.0, 2.0, 300.0
OFF = {'left': (np.array([0.081543, 0.915738, 0.0036963]), np.array([0.0819641, 0.506, 0.0049111]), np.array([0.0828367, 0.0900208, -0.0207756]))}
OFF['right'] = tuple(v * np.array([-1, 1, 1]) for v in OFF['left'])
def ext(q, side):
    x, y, z, w = q; t = math.degrees(2 * math.atan2(y, w)); t = (t + 180) % 360 - 180
    return t if side == 'left' else -t
def soft(e):
    if e > EO - KNEE: return EO - KNEE + KNEE * math.tanh((e - EO + KNEE) / KNEE)
    if e < EI + KNEE: return EI + KNEE + KNEE * math.tanh((e - EI - KNEE) / KNEE)
    return e
d = json.load(open(SRC)); FR = d['frames']; N = len(FR); rep = {}
H0, H1, LIMC, COMP = 0.22, 0.50, 0.0, 0.0   # LIMC/COMP>0：脚低段也摆腿并用踝补偿（试过 20°/1.0，footaudit 左脚超限 2→64 帧，弃用）
AH = {k: np.load(sys.argv[3] if len(sys.argv) > 3 else '/workspace/work/crotch-v3/d_r9.npz')['P_' + k + 'Foot'][:, 1] for k in ('left', 'right')}  # 原动画踝点世界高度（摆腿不改踝点）
for side in ('left', 'right'):
    H, K, A = OFF[side]
    qt = np.array([FR[i]['q'][side + 'Thigh'] for i in range(N)], float); qs = np.array([FR[i]['q'][side + 'Shin'] for i in range(N)], float)
    e0 = np.array([ext(q, side) for q in qt])
    # DP：结果 e1∈[EI,EO]（1° 网格），代价 = 与原扭转的环形角差² + LAM·相邻帧变化²（避免在 ±180° 处左右翻支）
    G = np.arange(EI, EO + 0.5, 1.0); dev = lambda e: (((G - e) + 180) % 360 - 180) ** 2
    C = dev(e0[0]); BK = np.zeros((N, len(G)), int); T = LAM * (G[:, None] - G[None, :]) ** 2
    for i in range(1, N):
        M = C[None, :] + T; BK[i] = M.argmin(1); C = M.min(1) + dev(e0[i])
    path = [int(C.argmin())]
    for i in range(N - 1, 0, -1): path.append(BK[i][path[-1]])
    tgt = gaussian_filter1d(G[path[::-1]].astype(float), SIG, mode='nearest')
    # 落地/扫地段不改（踝高 <H0 时权重 0，>H1 时 1；时间上平滑），避免着地脚/低扫脚的脚尖绕腿轴转进地面
    hw = gaussian_filter1d(np.clip((AH[side] - H0) / (H1 - H0), 0, 1), 6, mode='nearest'); hw = hw * hw * (3 - 2 * hw)
    dd = (tgt - e0 + 180) % 360 - 180; tgt = e0 + hw * dd + (1 - hw) * np.clip(dd, -LIMC, LIMC)
    comp = COMP * (1 - hw)   # 脚低/着地段：踝关节反向补偿摆角，脚掌世界朝向不变（脚尖不入地、不滑）
    # 不需要改的帧（原值本就在范围内且平滑后差 <0.5°）保持原样
    phis = np.zeros(N); new = qt.copy(); qf = np.array([FR[i]['q'][side + 'Foot'] for i in range(N)], float); newf = qf.copy()
    for i in range(N):
        Rt, Rs = R.from_quat(qt[i]), R.from_quat(qs[i])
        ank = H + Rt.apply(K - H) + (Rt * Rs).apply(A - K); u = (ank - H) / np.linalg.norm(ank - H)
        f = lambda p: (R.from_rotvec(u * p) * Rt).as_quat()
        def err(p):
            v = ext(f(p), side) - tgt[i]; return (v + 180) % 360 - 180
        if abs(err(0.0)) < 0.5: continue
        p = (phis[i - 1] if i else 0.0)
        for _ in range(30):
            ev = err(p); h = 1e-3; dv = (err(p + h) - ev) / h
            if abs(dv) < 1e-6: dv = -1.0
            p -= ev / dv
            if abs(ev) < 0.01: break
        phis[i] = p; q = f(p)
        if np.dot(q, qt[i]) < 0: q = -q
        new[i] = q
        if comp[i] > 1e-3:
            Rf = R.from_quat(qf[i]); Rn = R.from_quat(q)
            qn = ((Rn * Rs).inv() * R.from_rotvec(u * p * (1 - comp[i])) * Rt * Rs * Rf).as_quat()
            newf[i] = qn if np.dot(qn, qf[i]) >= 0 else -qn
    for i in range(N): FR[i]['q'][side + 'Thigh'] = [round(float(v), 6) for v in new[i]]; FR[i]['q'][side + 'Foot'] = [round(float(v), 6) for v in newf[i]] if np.abs(newf[i] - qf[i]).max() > 1e-7 else FR[i]['q'][side + 'Foot']
    e1 = np.array([ext(q, side) for q in new])
    rep[side] = dict(e0=e0, e1=e1, phi=np.degrees(phis))
d['name'] = d['name'].replace('r9', 'r9b', 1) if 'r9' in d['name'] else d['name'] + ' r9b'
d['source'] = 'airflare_r9b (= r9 + 大腿轴向扭转限幅：绕髋-踝轴摆腿，外旋 ' + f'[{EI:.0f},{EO:.0f}]°' + ' 软限幅，踝点/膝角不变；脚低于 0.22 m 的着地/扫地段不改) | ' + d.get('source', '')
json.dump(d, open(DST, 'w'), ensure_ascii=False, separators=(',', ':'))
np.save(DST.replace('.json', '_rep.npy'), rep, allow_pickle=True)
for s in rep:
    r = rep[s]; print(s, 'e0 range %.0f..%.0f  e1 range %.1f..%.1f  max|phi| %.0f  max frame jump e1 %.1f' % (r['e0'].min(), r['e0'].max(), r['e1'].min(), r['e1'].max(), np.abs(r['phi']).max(), np.abs(np.diff(r['e1'])).max()))
    for f in (136, 201, 576, 303, 401): print('   f%d e %.1f -> %.1f phi %.0f' % (f, r['e0'][f], r['e1'][f], r['phi'][f]))
