# [legacy-fix-r2 b2] before/after table from measure.py outputs.
#   python3 table.py <mdir> <spec.json> > part.md
# spec.json (optional "frames": [f, ...] = only those sampled frames): [{"id":..., "cat":"2a-db", "sides":["right"], "target":"prop" | "<region>", "before":"<id>.m.json", "after":"<id>.a.m.json", "note":"..."}]
# Per side over all sampled frames: contact = worst gap to the target (mm, 0 = touching / inside), pen = deepest penetration into it (mm),
# |dev| = max wrist deviation, ext = wrist extension range (deg); then the worst hand-into-body (mm, negative = inside, own hand/forearm
# excluded), arm self-penetration pairs that got > 2 mm deeper than before ("new self"), and the lowest V5 vertex (ground, mm).
import json, sys, os
M = sys.argv[1]; S = json.load(open(sys.argv[2]))

def load(f, frames=None):
    p = os.path.join(M, f)
    if not os.path.exists(p): return None
    D = json.load(open(p))
    if frames: D['frames'] = [fr for fr in D['frames'] if fr['f'] in frames]   # optional "frames": only the frames where the hand holds
    return D

def side_stats(D, side, target):
    gaps, pens, devs, exts = [], [], [], []
    for fr in D['frames']:
        h = fr[side]; devs.append(abs(h['dev'])); exts.append(h['ext'])
        if target == 'prop':
            p = h['prop']
            if p: gaps.append(p['gapMm']); pens.append(p['penMm'])
            else: gaps.append(None)
        else:
            v = h['body'].get(target)
            if v is not None: gaps.append(max(0.0, v)); pens.append(max(0.0, -v))
    g = None if not gaps or any(x is None for x in gaps) else max(gaps)
    return dict(gap=g, pen=max(pens) if pens else None, dev=max(devs), ext=(min(exts), max(exts)))

def body_worst(D, sides, target):
    w = None
    for fr in D['frames']:
        for sd in sides:
            for r, v in fr[sd]['body'].items():
                if r == target: continue
                if w is None or v < w[1]: w = (r, v)
    return w

def selfpen(D):
    out = {}
    for fr in D['frames']:
        for k, v in fr['self'].items(): out[k] = min(out.get(k, 99), v)
    return out

def f1(x): return '–' if x is None else f'{x:.1f}'
def fd(x): return f'{x:.1f}' if 24.5 <= x < 26 else f'{x:.0f}'   # wrist deviation: one decimal round the 25 deg line
rows = ['| 类 | 动作 | 手 | 目标 | 接触 mm 前→后 | 穿入 mm 前→后 | 腕偏 max° 前→后 | 腕背伸° 前→后 | 手入身体最深 mm 后 | 新自穿模 | 入地 mm 前→后 | 结论 |',
        '|---|---|---|---|---|---|---|---|---|---|---|---|']
for a in S:
    B, A = load(a['before'], a.get('frames')), load(a['after'], a.get('frames'))
    if not B or not A: rows.append(f"| {a['cat']} | {a['id']} | | | 缺数据 | | | | | | | |"); continue
    for sd in a['sides']:
        b, c = side_stats(B, sd, a['target']), side_stats(A, sd, a['target'])
        sb, sa = selfpen(B), selfpen(A)
        new = [f'{k} {sa[k]:.1f}' for k in sa if sa[k] < -2 and sa[k] < sb.get(k, 99) - 2]
        bw = body_worst(A, [sd], a['target'] if a['target'] != 'prop' else None)
        gb = min(fr['groundMm'] for fr in B['frames']); ga = min(fr['groundMm'] for fr in A['frames'])
        # b2 (hark-sk 07:25): a newly closed grip must keep the wrist deviation <= 25 deg; an action whose deviation was already 25-39 deg
        # before the fix (and did not get worse by more than 1 deg) passes on contact here and has its wrist pressed in batch 3
        okc = c['gap'] is not None and c['gap'] <= 10 and (c['pen'] or 0) <= 5 and not new
        if okc and c['dev'] <= 25: verdict = '过'
        elif okc and 25 < b['dev'] < 40 and c['dev'] <= b['dev'] + 1: verdict = '接触过；腕偏留第 3 批压'
        else: verdict = a.get('note', '未过')
        rows.append(f"| {a['cat']} | {a['id']} | {sd[0].upper()} | {a['target']} | {f1(b['gap'])}→{f1(c['gap'])} | {f1(b['pen'])}→{f1(c['pen'])} | "
                    f"{fd(b['dev'])}→{fd(c['dev'])} | {b['ext'][0]:.0f}..{b['ext'][1]:.0f}→{c['ext'][0]:.0f}..{c['ext'][1]:.0f} | "
                    f"{(bw[0] + ' ' + f1(bw[1])) if bw else '–'} | {', '.join(new) or '无'} | {gb:.1f}→{ga:.1f} | {verdict} |")
print('\n'.join(rows))
