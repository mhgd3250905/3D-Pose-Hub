"""r8 clip configuration (env CLIP=AF1..AF7, optional F0/F1 env sub-range). No mirror: the performer's hand order in all
seven clips is right hand first at the entry, then left catches (same as r7), so data stay anatomical."""
import os, sys, json, numpy as np
CLIP = os.environ.get('CLIP', 'AF4')
D = '/workspace/work/af-r8/data/'
P = D + f'{CLIP}/{CLIP}/'
META = json.load(open(P + 'meta.json'))
NFR = META['frame_count']
F0 = int(os.environ.get('F0', 0)); F1 = int(os.environ.get('F1', NFR - 1))
FPS0 = 30.0; IW, IH = 1920, 1080
F_PX = META['estimated_camera']['fx']; CX, CY = META['estimated_camera']['cx'], META['estimated_camera']['cy']
MIRROR = False
WORK = f'/workspace/work/af-r8/w/{CLIP}_{F0}_{F1}/'; os.makedirs(WORK, exist_ok=True)
sys.path.insert(0, '/workspace/work/af-r8/tools')


def _segs(flag, gap=3, mn=3):
    s = []; i = 0; n = len(flag)
    while i < n:
        if flag[i]:
            j = i
            while j + 1 < n and flag[j + 1]: j += 1
            s.append([i, j]); i = j + 1
        else: i += 1
    m = []
    for a, b in s:
        if m and a - m[-1][1] - 1 <= gap: m[-1][1] = b
        else: m.append([a, b])
    return [(a, b) for a, b in m if b - a + 1 >= mn]


def _windows():
    """hand plants from 2D (wrist still + near the floor line), feet plants likewise; clipped to [F0, F1]."""
    from plant import plants
    from ld import kp
    K, C, U = kp(CLIP); pl = plants(CLIP)
    W = {'leftHand': _segs(pl[:, 0]), 'rightHand': _segs(pl[:, 1])}
    n = len(K); gy = np.percentile(K[:, [9, 10], 1], 97)
    for nm, j in (('leftFoot', 15), ('rightFoot', 16)):
        p = K[:, j]; v = np.zeros(n); v[1:-1] = np.linalg.norm(p[2:] - p[:-2], axis=1) / 2; v[0] = v[1]; v[-1] = v[-2]
        W[nm] = _segs((v < 6) & (p[:, 1] > gy - 60), mn=4)
    ov = json.loads(os.environ.get('WIN', '{}'))   # manual overrides
    W.update({k: [tuple(x) for x in v] for k, v in ov.items()})
    out = {}
    for k, v in W.items():
        out[k] = [(max(a, F0), min(b, F1)) for a, b in v if b >= F0 and a <= F1]
    return out


WIN = _windows()
GRIP = None; FACING = {}; SPIN = None; GV_BAD = {}
FR = list(range(F0, F1 + 1)); N = len(FR)
PERM = list(range(135))
for a, b in [(1, 2), (3, 4), (5, 6), (7, 8), (9, 10), (11, 12), (13, 14), (15, 16), (17, 20), (18, 21), (19, 22), (133, 134)] + [(91 + k, 112 + k) for k in range(21)]:
    PERM[a], PERM[b] = b, a
