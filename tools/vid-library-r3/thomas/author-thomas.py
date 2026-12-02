#!/usr/bin/env python3
"""Video clip library r3 (2026-12-01, hark-qua P0): Thomas (托马斯全旋) prep / drive / hold segments + two wrong-vs-right setpoint variants,
authored from the V5 Thomas loop tools/v5/runtime/anim/flare-arm8legs-v3r3.json (162 frames @120 fps, that file is untouched).
   python3 tools/vid-library-r3/thomas/author-thomas.py [--check]     (writes / verifies tools/vid-library-r3/anim/*.json, deterministic;
   --check compares numbers with a 2e-5 tolerance so a different numpy / platform does not count as a change)

Loop phases used (qua 2026-12-01 11:31: cut at the hand switches 41 / 81 / 118 of 162): 0 = both hands planted, 1 = left hand leaves,
41 = right-hand single support, 81 = left hand lands, 118 = legs widest on the left hand, 161 = right hand lands.
Segments (anim frames; the video plays 2 anim frames per video frame at normal speed = the app's 0.5x, 1 per frame for -slow):
  prep  (172) : READY stance (= loop frame 0 upper body and pelvis exactly, both hands planted, legs straight in a wide straddle, soles
                flat on the floor) held 90 frames, then the kick-in: loop phase phi eases in from 0 with zero speed to speed 1 at the
                segment end (phi(i) = (i-90)^2 / 164), legs blend READY -> loop legs (smootherstep, done by i = 160).
                Ends on phi = 39.0 / 40.0; the next frame is loop 41 = drive frame 0.
  drive (238) : the loop itself from 41 through one full turn to 116 (loop 41..161, 0..116), speed 1; the next frame is loop 117 = hold 0.
  hold  (240) : loop phase eases out from 117 at speed 1 to a stop on 162 (= 0, both hands planted) at i = 90 (phi = 117 + 45 (1-(1-i/90)^2)),
                legs blend loop -> READY from i = 50 to i = 120 (smootherstep), then the READY stance is held to the end.
                Last frame = READY = prep frame 0, so prep -> drive -> hold -> prep plays as one seamless sequence.
Upper body (pelvis, spine, arms, head) is always the loop at phase phi (slerp / lerp between neighbouring loop frames), so the
planted hands are exactly the loop's; only the legs are new (READY = swing of each straight leg from its loop-frame-0 direction down to
the floor, minimal swing, foot set flat with the toes along the pelvis' forward direction turned out 12 deg).
Wrong-vs-right variants (162 frames each, the loop + ONE constant setpoint, every frame, nothing else changes):
  sagtuck  (塌腰缩腿) : pelvis tilted SAG_DEG about its own x axis around the lower-spine joint (pelvis position compensated so the spine,
                        arms and planted hands stay exactly where the loop has them) + both knees bent TUCK_DEG.
  hipclosed (髋不展)  : both thighs adducted HIP_DEG toward the midline in the pelvis frame (legs do not open).
  right = the loop file itself (tools/v5/runtime/anim/flare-arm8legs-v3r3.json)."""
import copy, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fk
from fk import qmul, qinv, qnorm, qrot, qaxis, qbetween, slerp

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SRC = 'tools/v5/runtime/anim/flare-arm8legs-v3r3.json'
OUT = 'tools/vid-library-r3/anim'
A = json.load(open(os.path.join(ROOT, SRC), encoding='utf-8'))
N = A['count']
assert N == 162 and A['fps'] == 120
LEGS = ['leftThigh', 'leftShin', 'leftFoot', 'rightThigh', 'rightShin', 'rightFoot']
UPPER = [j for j in fk.JOINTS if j not in LEGS]
ANKLE_Y = 0.0865         # foot bone origin height that puts the sole (foot-points.json, lowest vertex y = -0.084 in the foot frame) 2.5 mm above the floor
TOE_OUT = np.radians(12)
SAG_DEG, TUCK_DEG, HIP_DEG = 20.0, 45.0, 25.0   # sagtuck: pelvis -20 deg about its x axis (legs drop) + knees 45 deg; hipclosed: 25 deg
SAG_SIGN = -1.0
CLEAR = 0.002            # floor clearance kept by the leg lift in prep / hold (rigid sole model is within ~3 mm of the skinned mesh)


def smoother(t):
    t = min(1.0, max(0.0, t)); return t * t * t * (t * (6 * t - 15) + 10)


def at(phi):
    """loop pose at fractional phase phi (mod 162): slerp of every joint, lerp of the pelvis position."""
    phi = phi % N
    i = int(np.floor(phi)); t = phi - i; j = (i + 1) % N
    a, b = A['frames'][i], A['frames'][j]
    if t < 1e-9:
        return copy.deepcopy(a)
    fr = {'p': [round(float(x), 6) for x in (1 - t) * np.array(a['p']) + t * np.array(b['p'])],
          'q': {k: [float(x) for x in slerp(a['q'][k], b['q'][k], t)] for k in a['q']}}
    for k in ('lock', 'a'):
        if k in a: fr[k] = copy.deepcopy(a[k] if t < 0.5 else b[k])
    return fr


def ready_legs():
    """READY leg locals relative to loop frame 0's pelvis."""
    f0 = A['frames'][0]
    W = fk.fk(f0)
    pp, pr = W['pelvis']
    fwd = qrot(pr, [0, 0, 1]); fwd[1] = 0; fwd /= np.linalg.norm(fwd)
    out = {}
    for s, sgn in (('left', 1), ('right', -1)):
        hip, hr = W[s + 'Thigh']
        ank = W[s + 'Foot'][0]
        L = np.linalg.norm(ank - hip)
        cur = ank - hip
        drop = hip[1] - ANKLE_Y
        rad = np.sqrt(max(L * L - drop * drop, 0))
        hz = np.array([cur[0], 0, cur[2]]); hz /= np.linalg.norm(hz)
        tgt = np.array([hz[0] * rad, -drop, hz[2] * rad])
        sw = qbetween(cur, tgt)                        # world swing
        thigh_world = qmul(sw, hr)
        q_t = qmul(qinv(pr), thigh_world)              # thigh local (pelvis parent)
        q_s = np.array(f0['q'][s + 'Shin'], float)     # loop shins are straight (identity)
        shin_world = qmul(thigh_world, q_s)
        yaw = np.arctan2(fwd[0], fwd[2]) + sgn * TOE_OUT
        foot_world = qaxis([0, 1, 0], yaw)
        q_f = qmul(qinv(shin_world), foot_world)
        out[s + 'Thigh'] = q_t; out[s + 'Shin'] = q_s; out[s + 'Foot'] = q_f
    return {k: [float(x) for x in qnorm(v)] for k, v in out.items()}


READY = ready_legs()


def blend_legs(fr, w):
    """legs = slerp(READY, fr legs, w) ; READY is relative to the pelvis, so it rides on fr's pelvis."""
    g = copy.deepcopy(fr)
    for k in LEGS:
        g['q'][k] = [float(x) for x in slerp(READY[k], fr['q'][k], w)]
    return g


def lift_legs(frames):
    """prep / hold only: where a blended foot would go below CLEAR, swing that whole leg up about its hip (world axis perpendicular to
    the leg, horizontal), by the smallest angle that clears it; the per-frame angles are widened (running max +-6 frames) and smoothed
    (gaussian sigma 4 frames) so the lift itself is smooth. Upper body / hands untouched. Returns the max lift in degrees per leg."""
    n = len(frames); out = {}
    for s in ('left', 'right'):
        need, axes = np.zeros(n), [None] * n
        for i, fr in enumerate(frames):
            W = fk.fk(fr)
            if fk.sole_min(W, s) >= CLEAR: continue
            hip = W[s + 'Thigh'][0]; leg = W[s + 'Foot'][0] - hip
            ax = np.cross(leg, [0, -1, 0]); ax /= np.linalg.norm(ax)
            pp, pr = W['pelvis']
            def solemin(th):
                g = {'p': fr['p'], 'q': dict(fr['q'])}
                g['q'][s + 'Thigh'] = list(qmul(qmul(qinv(pr), qaxis(ax, th)), qmul(pr, fr['q'][s + 'Thigh'])))
                return fk.sole_min(fk.fk(g), s)
            sgn = 1 if solemin(0.02) > solemin(-0.02) else -1
            lo, hi = 0.0, np.radians(40)
            for _ in range(30):
                mid = (lo + hi) / 2
                if solemin(sgn * mid) >= CLEAR: hi = mid
                else: lo = mid
            need[i] = sgn * hi; axes[i] = ax
        if not need.any(): out[s] = 0.0; continue
        mag = np.abs(need); sg = np.sign(need[np.argmax(mag)])
        wide = np.array([mag[max(0, i - 6):i + 7].max() for i in range(n)])
        k = np.exp(-0.5 * (np.arange(-12, 13) / 4.0) ** 2); k /= k.sum()
        sm = np.convolve(np.pad(wide, 12, mode='edge'), k, mode='valid')
        sm = np.maximum(sm, mag)
        last_ax = None
        for i in range(n):
            if sm[i] < 1e-6: continue
            ax = axes[i]
            if ax is None:   # nearest computed axis
                j = min((j for j in range(n) if axes[j] is not None), key=lambda j: abs(j - i)); ax = axes[j]
            W = fk.fk(frames[i]); pr = W['pelvis'][1]
            frames[i]['q'][s + 'Thigh'] = [float(x) for x in qnorm(qmul(qmul(qinv(pr), qaxis(ax, sg * sm[i])), qmul(pr, frames[i]['q'][s + 'Thigh'])))]
        out[s] = round(float(np.degrees(sm.max())), 2)
    return out


LIFT = {}


def rnd(fr):
    return {'p': [round(x, 6) for x in fr['p']], 'q': {k: [round(float(x), 7) for x in v] for k, v in fr['q'].items()},
            **({'lock': fr['lock']} if 'lock' in fr else {}), **({'a': fr['a']} if 'a' in fr else {})}


def head(id_, name, count, note, phases):
    return {'cams': A['cams'], 'id': id_, 'name': name, 'model': A['model'], 'fps': 120, 'count': count,
            'source': f'tools/vid-library-r3/thomas/author-thomas.py from {SRC} (vid-library r3)', 'note': note, 'phases': phases}


def prep():
    fr = []
    for i in range(172):
        phi = 0.0 if i <= 90 else (i - 90) ** 2 / 164.0
        w = smoother((i - 90) / 70.0)
        g = blend_legs(at(phi), w)
        if i <= 90: g['lock'] = [1, 1]
        fr.append(g)
    LIFT['prep'] = lift_legs(fr)
    fr = [rnd(g) for g in fr]
    return {**head('vid-thomas-prep', '托马斯·准备（分腿撑地起势→甩腿进圈）', 172,
                   '准备段：0–90 帧分腿撑地站定（上身 = 循环第 0 帧，双手撑地，双腿伸直分开、脚掌踩地），90 帧起循环相位从 0 加速到 1 倍速、双腿从撑地站姿融合进循环（160 帧完成）；末帧相位 40，下一帧 = 循环 41 = 发力段第 0 帧',
                   [{'n': '分腿撑地站定', 'f': 0}, {'n': '甩腿起势', 'f': 90}, {'n': '左手离地', 'f': 103}, {'n': '接发力段（循环 41）', 'f': 171}]), 'frames': fr}


def drive():
    fr = [rnd(at(41 + i)) for i in range(238)]
    return {**head('vid-thomas-drive', '托马斯·发力（换手 41 起整圈 + 到 117）', 238,
                   '发力段：循环 41→161→0→116 原样（一圈半），1 倍速；首帧 = 循环 41（接准备段），下一帧 = 循环 117 = 定格段第 0 帧',
                   [{'n': '右手单撑（循环 41）', 'f': 0}, {'n': '左手落地（循环 81）', 'f': 40}, {'n': '腿张开最大（循环 118）', 'f': 77},
                    {'n': '右手落地（循环 161）', 'f': 120}, {'n': '左手落地（循环 81）', 'f': 202}, {'n': '接定格段（循环 117）', 'f': 237}]), 'frames': fr}


def hold():
    fr = []
    for i in range(240):
        phi = 117 + 45 * (1 - (1 - min(i, 90) / 90.0) ** 2)
        w = 1 - smoother((i - 50) / 70.0)
        g = blend_legs(at(phi), w)
        if i >= 90: g['lock'] = [1, 1]
        fr.append(g)
    LIFT['hold'] = lift_legs(fr)
    fr = [rnd(g) for g in fr]
    return {**head('vid-thomas-hold', '托马斯·定格（减速收圈→双手撑地落腿定住）', 240,
                   '定格段：首帧 = 循环 117（接发力段），相位以 1 倍速起减速，90 帧停在 162（= 0，双手撑地）；50–120 帧双腿落回分腿撑地站姿，之后定住到末帧（= 准备段第 0 帧，三段可首尾相接循环）',
                   [{'n': '接发力段（循环 117）', 'f': 0}, {'n': '开始落腿', 'f': 50}, {'n': '停在双手撑地', 'f': 90}, {'n': '定格', 'f': 120}]), 'frames': fr}


def sagtuck():
    D = qaxis([1, 0, 0], SAG_SIGN * np.radians(SAG_DEG))
    K = qaxis([1, 0, 0], np.radians(TUCK_DEG))
    off = np.array(fk.REST['bones']['spineLower']['pos'])
    fr = []
    for f in A['frames']:
        g = copy.deepcopy(f)
        qp = np.array(f['q']['pelvis'], float)
        qp2 = qmul(qp, D)
        g['q']['pelvis'] = list(qnorm(qp2))
        g['q']['spineLower'] = list(qnorm(qmul(qinv(D), f['q']['spineLower'])))
        g['p'] = list(np.array(f['p']) + qrot(qp, off) - qrot(qp2, off))
        for s in ('leftShin', 'rightShin'):
            g['q'][s] = list(qnorm(qmul(f['q'][s], K)))
        fr.append(rnd(g))
    return {**head('vid-thomas-sagtuck', '托马斯·错：塌腰缩腿', N,
                   f'错误示范：循环原样 + 一个常量设定点（骨盆绕自身 x 轴 {SAG_SIGN * SAG_DEG:+.0f}°、以腰椎根为支点并补偿骨盆位置，上身 / 双手与循环逐帧完全相同；双膝屈 {TUCK_DEG:.0f}°），其余逐帧相同',
                   A['phases']), 'frames': fr}


def hipclosed():
    fr = []
    for f in A['frames']:
        g = copy.deepcopy(f)
        for s, sgn in (('leftThigh', -1), ('rightThigh', 1)):
            g['q'][s] = list(qnorm(qmul(qaxis([0, 0, 1], sgn * np.radians(HIP_DEG)), f['q'][s])))
        fr.append(rnd(g))
    return {**head('vid-thomas-hipclosed', '托马斯·错：髋不展（腿打不开）', N,
                   f'错误示范：循环原样 + 一个常量设定点（双腿在骨盆坐标系内各向中线内收 {HIP_DEG:.0f}°），上身 / 双手与循环逐帧完全相同',
                   A['phases']), 'frames': fr}


def same(a, b, tol=2e-5):
    if isinstance(a, dict):
        return isinstance(b, dict) and a.keys() == b.keys() and all(same(a[k], b[k], tol) for k in a)
    if isinstance(a, list):
        return isinstance(b, list) and len(a) == len(b) and all(same(x, y, tol) for x, y in zip(a, b))
    if isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool):
        return abs(a - b) <= tol
    return a == b


def main():
    check = '--check' in sys.argv
    os.makedirs(os.path.join(ROOT, OUT), exist_ok=True)
    bad = []
    for name, fn in (('thomas-prep', prep), ('thomas-drive', drive), ('thomas-hold', hold), ('thomas-sagtuck', sagtuck), ('thomas-hipclosed', hipclosed)):
        txt = json.dumps(fn(), ensure_ascii=False, separators=(',', ':')) + '\n'
        p = os.path.join(ROOT, OUT, name + '.json')
        if check:   # numeric compare (last-digit float differences between platforms / numpy builds are not a change)
            if not os.path.exists(p) or not same(json.loads(txt), json.load(open(p, encoding='utf-8'))): bad.append(name)
        else:
            open(p, 'w', encoding='utf-8', newline='\n').write(txt)
    print(json.dumps({'ok': not bad, 'check': check, 'differs': bad, 'legLiftMaxDeg': LIFT}))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
