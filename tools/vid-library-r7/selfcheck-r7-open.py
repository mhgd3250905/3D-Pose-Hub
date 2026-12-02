#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02, open baby): self-check numbers for the open baby-freeze still = selfcheck-r7.py (unchanged) plus the
leg-shape numbers the open variant is judged on:
  legs.kneeDeg            included knee angles (180 = straight), V5 bones;
  legs.thighAngleDeg      3D angle between the two thighs (hip -> knee);
  legs.legAxisAngleDeg    3D angle between the two leg axes (hip -> ankle);
  legs.sideViewAngleDeg   the same two angles projected on the side camera's image plane (world XY: the silhouette the side view shows);
  legs.footAnkleShinDeg   angle between shank (knee -> ankle) and foot (ankle -> toe): ~90 = neutral foot, smaller = toes pointed;
   python3 tools/vid-library-r7/selfcheck-r7-open.py <res.json> [frame]   -> JSON on stdout"""
import json, math, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
base = json.loads(subprocess.check_output([sys.executable, os.path.join(HERE, 'selfcheck-r7.py')] + sys.argv[1:]))
res = json.load(open(sys.argv[1])); fr = int(sys.argv[2]) if len(sys.argv) > 2 else None
S = next(s for s in res['samples'] if fr is None or s['f'] == fr); J, H = S['J'], S['H']
sub = lambda a, b: [x - y for x, y in zip(a, b)]; dot = lambda a, b: sum(x * y for x, y in zip(a, b)); n = lambda a: math.sqrt(dot(a, a))
ang = lambda a, b: round(math.degrees(math.acos(max(-1, min(1, dot(a, b) / n(a) / n(b))))), 1)
th = {s: sub(J[s + 'Shin'], J[s + 'Thigh']) for s in ('left', 'right')}
ax = {s: sub(J[s + 'Foot'], J[s + 'Thigh']) for s in ('left', 'right')}
xy = lambda v: [v[0], v[1], 0]
base['legs'] = {
    'kneeDeg': {s: round(S['ang'][s + 'Knee'], 1) for s in ('left', 'right')},
    'thighAngleDeg': ang(th['left'], th['right']), 'legAxisAngleDeg': ang(ax['left'], ax['right']),
    'sideViewAngleDeg': {'thighs': ang(xy(th['left']), xy(th['right'])), 'legAxes': ang(xy(ax['left']), xy(ax['right']))},
    'footAnkleShinDeg': {s: ang(sub(J[s + 'Foot'], J[s + 'Shin']), sub(H[s + 'Toe'], J[s + 'Foot'])) for s in ('left', 'right')},
    'ankleHeightM': {s: round(J[s + 'Foot'][1], 3) for s in ('left', 'right')}, 'kneeHeightM': {s: round(J[s + 'Shin'][1], 3) for s in ('left', 'right')},
}
print(json.dumps(base, ensure_ascii=False, indent=1))
