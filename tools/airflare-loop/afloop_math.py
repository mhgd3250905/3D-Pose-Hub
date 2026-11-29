"""Air Flare 循环样片：纯 Python 的四元数 / FK / 接缝度量（make_loop.py 与 test_loop.py 共用；不依赖 numpy）。
骨架 = coach-v3r3.glb 的骨骼节点（全部挂在场景根、只有平移）按 move-airflare.js 的 PARENT 重新 attach、旋转清零 → 局部偏移 = 子世界平移 − 父世界平移。"""
import json, math, struct
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
GLB = ROOT / 'tools/airflare-r2-v34/page/model/coach-v3r3.glb'
PARENT = {'spineLower': 'pelvis', 'spineUpper': 'spineLower', 'torso': 'spineUpper', 'neck': 'torso', 'head': 'neck',
          'leftScapula': 'torso', 'leftUpperArm': 'leftScapula', 'leftForearm': 'leftUpperArm', 'leftHand': 'leftForearm',
          'rightScapula': 'torso', 'rightUpperArm': 'rightScapula', 'rightForearm': 'rightUpperArm', 'rightHand': 'rightForearm',
          'leftThigh': 'pelvis', 'leftShin': 'leftThigh', 'leftFoot': 'leftShin', 'rightThigh': 'pelvis', 'rightShin': 'rightThigh', 'rightFoot': 'rightShin'}
JOINTS = ['pelvis', 'spineLower', 'spineUpper', 'torso', 'neck', 'head', 'leftScapula', 'leftUpperArm', 'leftForearm', 'leftHand',
          'rightScapula', 'rightUpperArm', 'rightForearm', 'rightHand', 'leftThigh', 'leftShin', 'leftFoot', 'rightThigh', 'rightShin', 'rightFoot']


def rest_offsets(glb=GLB):
    b = Path(glb).read_bytes(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n])
    W = {nd['name']: nd.get('translation', [0, 0, 0]) for nd in j['nodes'] if 'name' in nd}
    return {k: [W[k][i] - W[p][i] for i in range(3)] for k, p in PARENT.items()}


def qmul(a, b):
    x1, y1, z1, w1 = a; x2, y2, z2, w2 = b
    return [w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2, w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2]


def qconj(q): return [-q[0], -q[1], -q[2], q[3]]


def qnorm(q):
    n = math.sqrt(sum(c * c for c in q)) or 1.0
    return [c / n for c in q]


def qrot(q, v):
    x, y, z, w = q; tx, ty, tz = 2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])
    return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]


def qangle(a, b):
    """两个旋转之间的夹角（度，0..180）"""
    d = abs(sum(x * y for x, y in zip(qnorm(a), qnorm(b))))
    return math.degrees(2 * math.acos(min(1.0, d)))


def fk(frame, off):
    """frame {p, q} → {joint: world position}"""
    WR, WP = {}, {}
    for j in JOINTS:
        q = qnorm(frame['q'].get(j, [0, 0, 0, 1]))
        if j == 'pelvis':
            WR[j] = q; WP[j] = list(frame['p'])
        else:
            p = PARENT[j]; WR[j] = qmul(WR[p], q); o = qrot(WR[p], off[j]); WP[j] = [WP[p][i] + o[i] for i in range(3)]
    return WP


def dist(a, b): return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))


def seam_stats(frames, off, cyclic=True):
    """逐对相邻帧（cyclic 时含 末帧→首帧 的接缝对）：
    rot[k][j] = 帧 k→k+1 关节 j 的局部转角（度）；accRot[k][j] = 角速度跳变 = 帧 k-1→k 与 k→k+1 两个增量旋转之差（度）；
    root[k] = 根位移（m）；rootAcc[k] = |Δp(k→k+1) − Δp(k-1→k)|（m）；pos[k] = 全身关节世界位移最大值（m）。返回 接缝 与 其他帧的分位。"""
    n = len(frames); W = [fk(f, off) for f in frames]
    nxt = lambda k: (k + 1) % n
    pairs = range(n) if cyclic else range(n - 1)
    rot, inc, root, dp, pos = {}, {}, {}, {}, {}
    for k in pairs:
        a, b = frames[k], frames[nxt(k)]
        rot[k] = [qangle(a['q'][j], b['q'][j]) for j in JOINTS]
        inc[k] = {j: qmul(qnorm(b['q'][j]), qconj(qnorm(a['q'][j]))) for j in JOINTS}
        dp[k] = [b['p'][i] - a['p'][i] for i in range(3)]; root[k] = math.sqrt(sum(c * c for c in dp[k]))
        pos[k] = max(dist(W[k][j], W[nxt(k)][j]) for j in JOINTS)
    acc, racc = {}, {}
    for k in pairs:
        km = (k - 1) % n
        if km not in inc: continue
        acc[k] = [qangle(inc[km][j], inc[k][j]) for j in JOINTS]
        racc[k] = dist(dp[km], dp[k])
    return {'rot': rot, 'acc': acc, 'root': root, 'rootAcc': racc, 'pos': pos}


def summarize(st, seam_pair, seam_acc_frames):
    """seam_pair = 接缝那一对（末帧 n-1 → 首帧 0 的 k = n-1）；seam_acc_frames = 角速度跳变看的帧（接缝两侧的 k）"""
    def pct(v, p):
        v = sorted(v); return v[min(len(v) - 1, int(round(p * (len(v) - 1))))]
    others = [k for k in st['rot'] if k != seam_pair]
    oacc = [k for k in st['acc'] if k not in seam_acc_frames]
    allrot = [x for k in others for x in st['rot'][k]]; allacc = [x for k in oacc for x in st['acc'][k]]
    r = {
        'seamRotMaxDeg': max(st['rot'][seam_pair]), 'seamRotMeanDeg': sum(st['rot'][seam_pair]) / len(JOINTS),
        'seamRotWorstJoint': JOINTS[st['rot'][seam_pair].index(max(st['rot'][seam_pair]))],
        'typRotMeanDeg': sum(allrot) / len(allrot), 'typRotP95Deg': pct(allrot, .95), 'typRotMaxDeg': max(allrot),
        'seamAccMaxDeg': max(max(st['acc'][k]) for k in seam_acc_frames if k in st['acc']),
        'typAccP95Deg': pct(allacc, .95), 'typAccMaxDeg': max(allacc),
        'seamRootStepM': st['root'][seam_pair], 'typRootStepMedianM': pct([st['root'][k] for k in others], .5), 'typRootStepMaxM': max(st['root'][k] for k in others),
        'seamRootAccM': max(st['rootAcc'][k] for k in seam_acc_frames if k in st['rootAcc']),
        'typRootAccP95M': pct([st['rootAcc'][k] for k in oacc], .95), 'typRootAccMaxM': max(st['rootAcc'][k] for k in oacc),
        'seamJointPosStepMaxM': st['pos'][seam_pair], 'typJointPosStepP95M': pct([st['pos'][k] for k in others], .95), 'typJointPosStepMaxM': max(st['pos'][k] for k in others),
    }
    return {k: round(v, 5) if isinstance(v, float) else v for k, v in r.items()}


def plant_slide(frames, off):
    """lock = [左手撑地, 右手撑地]：每段连续撑地内该手腕点（手骨原点）水平 / 竖直最大漂移（m）"""
    W = [fk(f, off) for f in frames]; out = []
    for side, hand in ((0, 'leftHand'), (1, 'rightHand')):
        k = 0; n = len(frames)
        while k < n:
            if frames[k]['lock'][side]:
                e = k
                while e + 1 < n and frames[e + 1]['lock'][side]: e += 1
                p0 = W[k][hand]
                out.append({'hand': hand, 'from': k, 'to': e, 'maxDrift': round(max(dist(W[i][hand], p0) for i in range(k, e + 1)), 5)})
                k = e + 1
            else:
                k += 1
    return out
