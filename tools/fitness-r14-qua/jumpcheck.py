#!/usr/bin/env python3
"""fitness-r14 batch 2 (qua, 2026-12-06): contact / flight self-check for jumping and running specs, from a check.mjs output
(use the preview-mp4 one: every 3rd frame). Windows come from tools/fitness-r14-qua/actions.json:
  ground = [[t0, t1], ...] when that foot is on the floor (per foot: groundL / groundR, or 'ground' for both),
  air = [[t0, t1], ...] when both feet are off the floor (flight phase).
Per foot, in its ground windows: lowest skin above the floor (mm; < -2 = through, > 3 = floating) and the ball slide = largest
horizontal travel of the ball of the foot (hub ankle + the _fr14q2 FOOT ball offset turned by the measured foot pitch) inside one contiguous contact window (mm, the ball of the foot must not slide);
in the air windows: lowest foot skin (mm, > 0 = clear). Flight frames are not counted as pin failures.
   python3 tools/fitness-r14-qua/jumpcheck.py <id> <check.json>"""
import json, math, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
aid, chk = sys.argv[1:3]
plan = next(a for a in json.load(open(os.path.join(ROOT, 'tools/fitness-r14-qua/actions.json')))['actions'] if a['id'] == aid)
S = json.load(open(chk))['samples']
BALL, ANK_H = 0.14, 0.084   # ball of the foot vs the ankle in the rest foot (drill-anim/specs/_fr14q2.mjs FOOT)
inw = lambda t, w: [i for i, (a, b) in enumerate(w) if a - 1e-6 <= t <= b + 1e-6]
out = {'id': aid, 'samples': len(S)}
for side, k in (('left', 'L'), ('right', 'R')):
    W = plan.get('ground' + k) or plan.get('ground') or []
    lo, hi, slide = 1e9, -1e9, 0.0
    groups = {}
    for s in S:
        w = inw(s['t'], W)
        if not w: continue
        y = s['minY']['foot' + k]; lo = min(lo, y); hi = max(hi, y)
        A_, T_ = s['H'][side + 'Ankle'], s['H'][side + 'Toe']
        h = math.hypot(T_[0] - A_[0], T_[2] - A_[2]); pt = math.atan2(-(T_[1] - A_[1]), h)   # foot pitch (+ = toes down)
        d = [(T_[0] - A_[0]) / h, (T_[2] - A_[2]) / h]; fw = BALL * math.cos(pt) - ANK_H * math.sin(pt)
        groups.setdefault(w[0], []).append([A_[0] + d[0] * fw, 0, A_[2] + d[1] * fw])
    for g in groups.values():
        for p in g:
            for q in g: slide = max(slide, math.hypot(p[0] - q[0], p[2] - q[2]) * 1000)
    out['ground' + k] = {'windows': len(W), 'frames': sum(len(g) for g in groups.values()), 'floorMinMm': round(lo, 1), 'floorMaxMm': round(hi, 1), 'ballSlideMm': round(slide, 1)}
A = plan.get('air') or []
air = [s for s in S if inw(s['t'], A)]
if air:
    out['air'] = {'frames': len(air), 'footMinMm': round(min(min(s['minY']['footL'], s['minY']['footR']) for s in air), 1),
                  'peakFootMm': round(max(min(s['minY']['footL'], s['minY']['footR']) for s in air), 1)}
print(json.dumps(out, ensure_ascii=False))
