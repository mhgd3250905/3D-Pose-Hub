#!/usr/bin/env python3
"""Air Flare 首页永续循环轨道（样片用）：从 r9f 轨道（原字节不动）派生 breaking-airflare-r9f-loop.json。
依据：开哥 2026-11-29 18:40–18:45「把起势去掉，用中间的几个循环…形成一个永不停止的…循环动作…首页的展示就可以循环不止」
「我要看到真实的效果之后，确定好了才能换」→ 只出样片；不上传、不切指针、不改目录。

做法（只动根位置 / 骨盆朝向的整体刚体修正 + 接缝窗口内的关节 slerp，其他姿态一个值都不改）：
 1) 周期：两圈。r9f 每圈身体朝向转 ≈ −557°（= −360° − 197°），一圈接回会差 ≈ 163°（修正太大，等于把转速改 30%）；
    两圈 ≈ −1114° ≡ −34°，只差 34°。接缝选在圈 1 腾空展开的后半段 f246（两手都离地），终点 f494（圈 3 同相位，P = 248）：
    逐相位扫描（--scan）局部关节差最小 = 1.49°、关节高度差 2 mm；圈 1 起始段（f178–f230）与圈 2/3 差 12–17°，所以不从 f178 起。
    循环 = 轨道帧 246…493（圈 1 后半 + 圈 2 全 + 圈 3 前半），去掉起势（start1/start2）与圈 1 入圈段。
 2) 刚体修正：用接缝 ±8 帧全身关节水平位置拟合「终点 → 起点」的水平刚体（绕竖直轴转 α + 平移 = 绕固定竖直轴 c 转 α），
    修正量 C(u) 只在两手都离地的腾空帧里增长（每段腾空一个 sin² 包络，跨接缝的那段腾空当成一段，归一使 C(P) = 1），
    撑地段 C 不变 → 撑地手不滑（撑地手漂移 = r9f 原值）。每帧：根水平位置绕 c 转 α·C(u)，骨盆四元数左乘同一绕 y 旋转；高度不动。
 3) 接缝融合：接缝前后各 H = 12 帧（都在腾空里），把「末尾接着往后走」（轨道 494+ 帧，修正量 1 + C）与「开头往前倒」
    （轨道 234–245 帧，修正量 C − 1）两条各自连续的序列用 quintic smootherstep 权重做四元数 slerp + 根位置线性插值
    → 接缝处姿态与速度都连续。
输出：同 schema（cams / id / name / model / fps / count / source / phases / frames[{p,q,lock}]）+ loop 元数据块；
count = 248（无重复端点帧；第 248 帧 ≡ 第 0 帧），fps 120；渲染 = 每 2 帧取 1（0.5x）30 fps → 124 帧 4.13 s 循环。
用法：python3 tools/airflare-loop/make_loop.py [--src <r9f.json>] [--out <loop.json>] [--scan]
后续轨道（r2-v39 起）：同一算法 / 参数，只换输入身份与出处标签：
  --src-sha <源 SHA> --src-label r9g --version airflare-r9g-loop-r1 --src-path <loop.srcPath>（默认值 = r9f 样片，逐字节复现 a9226989…）"""
import argparse, hashlib, json, math, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from afloop_math import ROOT, JOINTS, rest_offsets, fk, qmul, qnorm, qangle, seam_stats, summarize, plant_slide

SRC = ROOT / 'tools/v5/breaking/release/breaking-airflare-r9f.json'
SRC_SHA = '5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351'
OUT = ROOT / 'tools/airflare-loop/breaking-airflare-r9f-loop.json'
S, P = 246, 248            # 循环 = 轨道帧 S … S+P−1；S+P ≡ S
H = 12                     # 接缝两侧融合帧数
FIT = 8                    # 刚体拟合窗口 ±FIT 帧
MARGIN = 2                 # 腾空段离撑地帧至少 MARGIN 帧才计入修正
VERSION = 'airflare-loop-sample-r1'


def load_src(path, want=None):
    want = want or SRC_SHA
    b = Path(path).read_bytes()
    sha = hashlib.sha256(b).hexdigest()
    if sha != want and hashlib.sha256(b.replace(b'\r\n', b'\n')).hexdigest() != want:
        raise SystemExit(f'{path} 不是指定源轨（SHA {sha[:12]} ≠ {want[:12]}）')
    return json.loads(b.decode('utf8')), want


def fit_yaw(A, B):
    """水平刚体 B ≈ R(a)·A + t（A、B = [(x, z)]），返回 a（弧度，x' = x cos a − z sin a, z' = x sin a + z cos a）、t、固定点 c"""
    n = len(A); ca = [sum(p[i] for p in A) / n for i in (0, 1)]; cb = [sum(p[i] for p in B) / n for i in (0, 1)]
    sd = sc = 0.0
    for p, q in zip(A, B):
        ax, az = p[0] - ca[0], p[1] - ca[1]; bx, bz = q[0] - cb[0], q[1] - cb[1]
        sd += ax * bx + az * bz; sc += ax * bz - az * bx
    a = math.atan2(sc, sd); co, si = math.cos(a), math.sin(a)
    t = [cb[0] - (co * ca[0] - si * ca[1]), cb[1] - (si * ca[0] + co * ca[1])]
    # 固定点 c：(I − R) c = t
    m00, m01, m10, m11 = 1 - co, si, -si, 1 - co; det = m00 * m11 - m01 * m10
    c = [(t[0] * m11 - m01 * t[1]) / det, (m00 * t[1] - m10 * t[0]) / det]
    res = sum(math.hypot(co * p[0] - si * p[1] + t[0] - q[0], si * p[0] + co * p[1] + t[1] - q[1]) for p, q in zip(A, B)) / n
    return a, t, c, res


def flight_density(lock):
    """lock[u]（u = 0…P−1，循环）→ 修正密度 D[u]：两手都离地、且离最近撑地帧 ≥ MARGIN 的连续段（循环意义），每段 sin² 包络"""
    n = len(lock); air = [not any(lock[u]) for u in range(n)]
    ok = [air[u] and all(air[(u + k) % n] for k in range(-MARGIN, MARGIN + 1)) for u in range(n)]
    if all(ok) or not any(ok): raise SystemExit('腾空段判定异常')
    st = next(u for u in range(n) if not ok[u])          # 从一个非腾空帧开始走，保证跨接缝的段是一整段
    D = [0.0] * n; runs = []; k = 0
    while k < n:
        u = (st + k) % n
        if ok[u]:
            run = []
            while k < n and ok[(st + k) % n]: run.append((st + k) % n); k += 1
            L = len(run); runs.append((run[0], run[-1], L))
            for i, v in enumerate(run): D[v] = math.sin(math.pi * (i + 0.5) / L) ** 2
        else:
            k += 1
    return D, runs


def yaw_q(theta):
    """与 fit_yaw 的 R(θ) 一致的世界旋转（绕 y 轴 −θ）"""
    return [0.0, math.sin(-theta / 2), 0.0, math.cos(-theta / 2)]


def slerp(a, b, t):
    d = sum(x * y for x, y in zip(a, b))
    if d < 0: b = [-x for x in b]; d = -d
    if d > 0.9995: return qnorm([x + (y - x) * t for x, y in zip(a, b)])
    th = math.acos(d); s = math.sin(th)
    return [(math.sin((1 - t) * th) * x + math.sin(t * th) * y) / s for x, y in zip(a, b)]


def smootherstep(x):
    x = min(1.0, max(0.0, x)); return x * x * x * (x * (6 * x - 15) + 10)


def build(src):
    F = src['frames']; off = rest_offsets()
    if len(F) < S + P + H + 1 or S - H < 0: raise SystemExit('轨道帧数不够')
    # 1) 刚体：终点窗口 → 起点窗口
    A, B = [], []
    for k in range(-FIT, FIT + 1):
        wa, wb = fk(F[S + P + k], off), fk(F[S + k], off)
        for j in JOINTS: A.append((wa[j][0], wa[j][2])); B.append((wb[j][0], wb[j][2]))
    alpha, t, c, res = fit_yaw(A, B)
    # 2) 修正量 C(u)
    lock = [F[S + u]['lock'] for u in range(P)]
    D, runs = flight_density(lock); tot = sum(D)
    Cc = [0.0] * (P + 1)
    for u in range(P): Cc[u + 1] = Cc[u] + D[u] / tot
    Cf = lambda u: Cc[u % P] + (u // P)                        # u 可为负 / ≥ P（循环延拓）
    def xform(i, u):
        fr = F[i]; th = alpha * Cf(u); co, si = math.cos(th), math.sin(th)
        x, y, z = fr['p']; dx, dz = x - c[0], z - c[1]
        p = [c[0] + co * dx - si * dz, y, c[1] + si * dx + co * dz]
        q = {j: qnorm(fr['q'][j]) for j in JOINTS}; q['pelvis'] = qnorm(qmul(yaw_q(th), q['pelvis']))
        return p, q
    # 3) 循环帧 + 接缝融合
    out = []
    for u in range(P):
        p, q = xform(S + u, u)
        if u >= P - H or u < H:
            x = (u - P) / H if u >= P - H else u / H                 # −1 … <1，x = 0 在第 0 帧
            b = smootherstep((x + 1) / 2)
            if u >= P - H: pe, qe = p, q; ps, qs = xform(S + u - P, u - P)   # 末尾：往后走（本身）vs 开头往前倒（轨道 S+u−P）
            else: pe, qe = xform(S + u + P, u + P); ps, qs = p, q            # 开头：末尾往后走（轨道 S+u+P）vs 本身
            p = [pe[i] + (ps[i] - pe[i]) * b for i in range(3)]
            q = {j: slerp(qe[j], qs[j], b) for j in JOINTS}
        out.append({'p': [round(v, 5) for v in p], 'q': {j: [round(v, 6) for v in q[j]] for j in JOINTS}, 'lock': list(F[S + u]['lock'])})
    info = {'alphaDeg': round(math.degrees(alpha), 4), 'pivotXZ': [round(c[0], 5), round(c[1], 5)], 'translationXZ': [round(t[0], 5), round(t[1], 5)],
            'fitResidualM': round(res, 5), 'flightRuns': [{'fromLoopFrame': r[0], 'toLoopFrame': r[1], 'frames': r[2]} for r in runs],
            'maxExtraYawPerTrackFrameDeg': round(math.degrees(alpha) * max(D) / tot, 4)}
    return out, info


def scan(src):
    F = src['frames']; off = rest_offsets(); rows = []
    for s in range(176, 300, 2):
        best = None
        for p in range(240, 258):
            e = s + p
            if e + 1 >= len(F): continue
            loc = sum(qangle(F[e]['q'][j], F[s]['q'][j]) for j in JOINTS[1:]) / (len(JOINTS) - 1)
            we, ws = fk(F[e], off), fk(F[s], off); yd = sum(abs(we[j][1] - ws[j][1]) for j in JOINTS) / len(JOINTS)
            if best is None or loc + 100 * yd < best[0]: best = (loc + 100 * yd, p, loc, yd)
        rows.append((s,) + best)
    for r in rows: print('s %d P %d score %.2f localMean %.2f° heightMean %.3f m lock %s' % (r[0], r[2], r[1], r[3], r[4], F[r[0]]['lock']))


def main(argv=None):
    ap = argparse.ArgumentParser(); ap.add_argument('--src', default=str(SRC)); ap.add_argument('--out', default=str(OUT)); ap.add_argument('--scan', action='store_true')
    ap.add_argument('--src-sha', default=SRC_SHA); ap.add_argument('--src-label', default='r9f'); ap.add_argument('--version', default=VERSION)
    ap.add_argument('--src-path', default='tools/v5/breaking/release/breaking-airflare-r9f.json')
    a = ap.parse_args(argv)
    src, sha = load_src(a.src, a.src_sha); L, V = a.src_label, a.version
    if a.scan: scan(src); return
    frames, info = build(src)
    off = rest_offsets()
    after = summarize(seam_stats(frames, off), P - 1, (P - 1, 0))
    naive = [src['frames'][S + u] for u in range(P)]
    before = summarize(seam_stats(naive, off), P - 1, (P - 1, 0))
    phases = sorted(({'n': ph['n'], 'f': (ph['f'] - S) % P, 'srcF': ph['f']} for ph in src['phases'] if S <= ph['f'] < S + P), key=lambda x: x['f'])
    doc = {'cams': src['cams'], 'id': src['id'], 'name': f'Air Flare 首页永续循环（{L} 两圈：圈1 后半 + 圈2 + 圈3 前半，去起势）样片 ' + V,
           'model': src['model'], 'fps': src['fps'], 'count': P,
           'source': f'{V} (= {L} 轨道帧 {S}–{S + P - 1} 两圈循环；终点 {S + P} ≡ 起点 {S}；腾空帧内绕竖直轴刚体修正 α={info["alphaDeg"]}° 闭合朝向 / 位置，接缝 ±{H} 帧 slerp+smootherstep 融合) | ' + src['source'],
           'phases': phases,
           'loop': {'version': V, 'srcSha256': sha, 'srcPath': a.src_path, 'srcCount': src['count'],
                    'srcRange': [S, S + P - 1], 'period': P, 'seamSrcFrames': [S + P - 1, S], 'endpoint': 'none (frame count ≡ frame 0)',
                    'seam': {'method': 'rigid-yaw-in-flight + quaternion slerp crossfade', 'blendHalfWindow': H, 'blendWeight': 'quintic smootherstep, 0.5 at loop frame 0',
                             'blendSrcFrames': {'tail': [S + P - H, S + P - 1], 'towards': [S - H, S - 1], 'head': [S, S + H - 1], 'from': [S + P, S + P + H - 1]},
                             'rigid': info, 'fitWindow': FIT, 'flightMargin': MARGIN},
                    'untouched': 'all local joint rotations except pelvis world yaw outside the ±12-frame blend window; root height; lock flags; cams',
                    'seamQuality': {'naive': before, 'loop': after}},
           'frames': frames}
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    Path(a.out).write_bytes((json.dumps(doc, ensure_ascii=False, separators=(',', ':')) + '\n').encode('utf8'))   # LF（Windows 也一样）
    b = Path(a.out).read_bytes()
    print(json.dumps({'out': str(a.out), 'bytes': len(b), 'sha256': hashlib.sha256(b).hexdigest(), 'rigid': info, 'naive': before, 'loop': after,
                      'plantSlideMaxM': max(x['maxDrift'] for x in plant_slide(frames, off))}, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
