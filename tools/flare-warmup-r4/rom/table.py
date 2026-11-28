#!/usr/bin/env python3
"""Flare 练前热身 r4 ROM table (copy of fingers-out r1): python3 tools/flare-warmup-r4/rom/table.py rom.jsonl [--json out.json]
Per id / variant / side, worst frame over the dense samples (ROM.md r1.1 section 8 calibrated criteria: htw <= 75, foreTot <= 140,
elbow min section >= 0.85, wrist section not worse than the original, joint/palm drift 0, solve warnings / near-body count not up)."""
import json, math, sys
rows = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
def unit(v):
    n = math.hypot(*v); return [x / n for x in v]
def summ(d, s):
    R = d['rows']; L = s
    foreTot = max(abs(r['m5'][s]['elTw'] + r['m5'][s]['htw5']) for r in R)
    htw = max(abs(r['m5'][s]['htw5']) for r in R)
    elTw = max(abs(r['m5'][s]['elTw']) for r in R)
    el = min(r['m2'][s]['ratio'] for r in R if r['m2'][s]['ratio'] is not None)
    wr2 = min(r['m2'][s]['wr'] for r in R if r['m2'][s]['wr'] is not None)
    wr4 = min(r['m4'][s]['wr4'] for r in R if r['m4'][s]['wr4'] is not None)
    near = max(r['m2'][s]['near'] for r in R)
    p0 = R[0]['joints'][L + 'Palm']; w0 = R[0]['joints'][L + 'Wrist']
    palmDrift = max(math.dist(r['joints'][L + 'Palm'], p0) for r in R) * 1000
    wristDrift = max(math.dist(r['joints'][L + 'Wrist'], w0) for r in R) * 1000
    elbowAng = min(180 - r['m2'][s]['elbow'] for r in R)
    # finger heading from wrist -> palm centre (horizontal), frame head -X, body left -Z
    hd = []
    for r in R:
        w, p = r['joints'][L + 'Wrist'], r['joints'][L + 'Palm']; v = unit([p[0] - w[0], p[2] - w[2]]); hd.append(v)
    hx = sum(v[0] for v in hd) / len(hd); hz = sum(v[1] for v in hd) / len(hd)
    palmN = [r['m5'][s]['palmW'] for r in R if r['m5'][s].get('palmW')]
    palmDownDeg = max(math.degrees(math.acos(max(-1, min(1, -n[1])))) for n in palmN) if palmN else None
    sh = [r['joints'][L + 'Shoulder'] for r in R]
    return dict(foreTot=round(foreTot), htw=round(htw), elTw=round(elTw), elbowSection=round(el, 3), wristSection2=round(wr2, 3),
                wristSection4=round(wr4, 3), near=near, palmDriftMm=round(palmDrift, 1), wristDriftMm=round(wristDrift, 1),
                elbowAngMin=round(elbowAng, 1), fingerHeadingXZ=[round(hx, 2), round(hz, 2)], palmDownMaxDeg=round(palmDownDeg, 1) if palmDownDeg is not None else None,
                shTw=round(max(abs(r['m3'][s]['shTw']) for r in R)), shW=round(min(r['m3'][s]['shW'] for r in R), 3),
                shR5=round(min(r['m3'][s]['shR5'] for r in R), 3), flip=max(r['m3'][s]['shFlip'] for r in R))
out = []
for d in rows:
    w = sum(r['warn'] for r in d['rows']); wt = sorted({str(x) for r in d['rows'] for x in r.get('warnText', [])})
    for s in ('left', 'right'):
        m = summ(d, s); m.update(id=d['id'], name=d['name'], side=s, warn=w, frames=len(d['rows'])); out.append(m)
        fl = [k for k, ok in (('foreTot>140', m['foreTot'] <= 140), ('htw>75', m['htw'] <= 75), ('elbow<0.85', m['elbowSection'] >= 0.85)) if not ok]
        print(f"{d['id']:22s} {d['name']:11s} {s[0]} foreTot {m['foreTot']:4d} htw {m['htw']:4d} elTw {m['elTw']:4d} | elbowSec {m['elbowSection']:.3f} "
              f"wrSec m2 {m['wristSection2']:.3f} m4 {m['wristSection4']:.3f} | palmDrift {m['palmDriftMm']:5.1f} wristDrift {m['wristDriftMm']:5.1f} mm | "
              f"near {m['near']:3d} warn {w} | elbow {m['elbowAngMin']:5.1f} | fingers xz {m['fingerHeadingXZ']} palmDown<= {m['palmDownMaxDeg']} | "
              f"shTw {m['shTw']} shW {m['shW']} R5 {m['shR5']} flip {m['flip']} n{m['frames']} {'OK' if not fl else 'OVER: ' + ','.join(fl)}")
    if wt: print('   warnings:', wt[:6])
if '--json' in sys.argv: json.dump(out, open(sys.argv[sys.argv.index('--json') + 1], 'w'), ensure_ascii=False, indent=1)
