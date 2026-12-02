#!/usr/bin/env python3
"""Video clip library r3 (2026-12-01): sandbox pose / pair / join / keypoint self-check of the r3 breaking-anim renders.
   python3 tools/vid-library-r3/selfcheck-move.py --probe-dir <dir> [--run <run-dir>] [--out <json>]
<probe-dir>/<anim stem>.json = tools/vid-library-r3/probe-move.mjs output for every anim of clips.json (+ loop.json = the online loop);
<run-dir> = a produce.mjs run (clips/*.mp4 + *.keypoints.json) for the keypoint check (optional).
Checks
  floor     lowest skinned vertex per region over every anim frame (mm above y = 0). Feet / body ok >= -2 mm. Hands: the planted hands are
            the online loop's own (upper body = loop at phase phi), whose deepest contact is -6.1 mm (loop frame 5, left hand lifting off) =
            ok when not deeper than the loop's own worst - 0.5 mm.
  selfclip  capsule hulls (tools/vid-library-r3/thomas/posecheck.py = check.mjs segments / radii), worst gap; ok >= 0 (no negative gap).
  joins     pose step (max joint displacement, mm) across prep -> drive -> hold -> prep at normal (2 anim frames) and slow (1) speed vs the
            largest ordinary step inside the loop at the same speed; ok when not bigger.
  pairs     wrong vs right (the loop) frame by frame: every joint above the pelvis (spine, head, arms, planted hands) identical (< 0.5 mm) and the setpoint constant (the local rotation
            difference wrong vs right of the changed bones varies < 0.05 deg over the loop); leg joints differ (max mm reported).
  keypoints per clip, every 10th frame: share of keypoints whose pixel (+-2 px) is inside the clip's alpha (> 50 %); joints are bone origins
            so a few can sit on the silhouette edge; ok when >= 97 % per clip and every joint >= 90 %."""
import argparse, json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, 'thomas'))
import posecheck, fk

ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
LEGS = {'pelvis', 'leftThigh', 'leftShin', 'leftFoot', 'rightThigh', 'rightShin', 'rightFoot'}   # pelvis origin moves when the sag tilt pivots it about the lower-spine joint


def stem(anim):
    s = os.path.basename(anim)[:-5]
    return 'loop' if s.startswith('flare-arm8legs') else s.replace('thomas-', '')


def maxstep(P, a, b):
    return max(np.linalg.norm(np.array(P['frames'][a]['J'][j]) - np.array(P['frames'][b]['J'][j])) for j in P['frames'][a]['J']) * 1000


def cross(P, i, Q, k):
    return max(np.linalg.norm(np.array(P['frames'][i]['J'][j]) - np.array(Q['frames'][k]['J'][j])) for j in P['frames'][i]['J']) * 1000


def qang(a, b):
    d = abs(float(np.dot(fk.qnorm(a), fk.qnorm(b))))
    return float(np.degrees(2 * np.arccos(min(1.0, d))))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--probe-dir', required=True); ap.add_argument('--run'); ap.add_argument('--out')
    a = ap.parse_args()
    lib = json.load(open(os.path.join(HERE, 'clips.json'), encoding='utf-8'))
    P = {}
    for r in lib['renders']:
        s = stem(r['anim'])
        if s not in P: P[s] = json.load(open(os.path.join(a.probe_dir, s + '.json')))
    if 'loop' not in P: P['loop'] = json.load(open(os.path.join(a.probe_dir, 'loop.json')))
    res = {'anims': {}, 'joins': {}, 'pairs': {}, 'keypoints': {}}
    loop_hand = min(posecheck.check(P['loop'])['floorMinMm'][k][0] for k in ('handL', 'handR'))
    for s, pr in P.items():
        c = posecheck.check(pr)
        fl = c['floorMinMm']
        ok_floor = all(v[0] >= -2 for k, v in fl.items() if not k.startswith('hand')) and all(fl[k][0] >= loop_hand - 0.5 for k in ('handL', 'handR'))
        res['anims'][s] = {'frames': len(pr['frames']), 'floorMinMm': fl, 'selfClipWorst': c['selfClipWorst'],
                           'ok': bool(ok_floor and c['selfClipWorst']['mm'] >= 0)}
    res['loopHandContactMm'] = loop_hand
    # joins
    L = P['loop']; n = len(L['frames'])
    for sp, st in (('normal', 2), ('slow', 1)):
        ref = max(maxstep(L, i, (i + st) % n) for i in range(n))
        if all(k in P for k in ('prep', 'drive', 'hold')):
            pp, dd, hh = P['prep'], P['drive'], P['hold']
            js = {'prep->drive': cross(pp, len(pp['frames']) - st, dd, 0), 'drive->hold': cross(dd, len(dd['frames']) - st, hh, 0),
                  'hold->prep': cross(hh, len(hh['frames']) - 1, pp, 0)}
            inner = {k: max(maxstep(x, i, i + st) for i in range(len(x['frames']) - st)) for k, x in (('prep', pp), ('drive', dd), ('hold', hh))}
            res['joins'][sp] = {'loopMaxStepMm': round(ref, 1), 'joinStepMm': {k: round(v, 1) for k, v in js.items()},
                                'segmentMaxStepMm': {k: round(v, 1) for k, v in inner.items()},
                                'ok': all(v <= ref + 0.5 for v in js.values()) and all(v <= ref + 0.5 for v in inner.values())}
    # pairs (right = loop)
    A_loop = json.load(open(os.path.join(ROOT, 'tools/v5/runtime/anim/flare-arm8legs-v3r3.json')))
    for c in lib['clips']:
        if c.get('half') != 'wrong': continue
        r = next(x for x in lib['renders'] if x['id'] == c['render'])
        s = stem(r['anim']); W = P[s]
        Aw = json.load(open(os.path.join(ROOT, r['anim'])))
        up, legs = 0.0, {}
        for i in range(n):
            for j, v in W['frames'][i]['J'].items():
                d = np.linalg.norm(np.array(v) - np.array(L['frames'][i]['J'][j])) * 1000
                if j in LEGS: legs[j] = max(legs.get(j, 0), d)
                else: up = max(up, d)
        changed, spread = [], {}
        for b in fk.JOINTS:
            dq = [fk.qmul(fk.qinv(fk.qnorm(A_loop['frames'][i]['q'].get(b, [0, 0, 0, 1]))), fk.qnorm(Aw['frames'][i]['q'].get(b, [0, 0, 0, 1]))) for i in range(n)]
            ang = [qang(x, [0, 0, 0, 1]) for x in dq]
            if max(ang) < 0.01: continue
            # setpoint constant: post-multiplied delta (local) or pre-multiplied (parent frame), whichever is constant
            pre = [fk.qmul(fk.qnorm(Aw['frames'][i]['q'][b]), fk.qinv(fk.qnorm(A_loop['frames'][i]['q'][b]))) for i in range(n)]
            v_post = max(qang(dq[0], x) for x in dq); v_pre = max(qang(pre[0], x) for x in pre)
            changed.append(b); spread[b] = {'deltaDeg': round(max(ang), 2), 'variationDeg': round(min(v_post, v_pre), 4), 'frame': 'local' if v_post <= v_pre else 'parent'}
        ok = up < 0.5 and all(v['variationDeg'] < 0.05 for k, v in spread.items() if k not in ('pelvis', 'spineLower'))
        # pelvis + spineLower: the tilt is pelvis * D and spineLower = D^-1 * spineLower (one setpoint, D constant)
        if 'pelvis' in spread:
            D = [fk.qmul(fk.qinv(fk.qnorm(A_loop['frames'][i]['q']['pelvis'])), fk.qnorm(Aw['frames'][i]['q']['pelvis'])) for i in range(n)]
            spread['pelvis']['variationDeg'] = round(max(qang(D[0], x) for x in D), 4); ok = ok and spread['pelvis']['variationDeg'] < 0.05
        res['pairs'][c['pair']] = {'wrong': c['render'], 'right': 'vr3-thomas-loop-side', 'upperBodyMaxDiffMm': round(up, 3),
                                   'legMaxDiffMm': {k: round(v, 1) for k, v in legs.items()}, 'changedBones': spread, 'ok': ok}
    # keypoints inside the alpha
    if a.run:
        for c in lib['clips']:
            mp4 = os.path.join(a.run, 'clips', c['id'] + '.mp4'); kpf = os.path.join(a.run, 'clips', c['id'] + '.keypoints.json')
            if not (os.path.exists(mp4) and os.path.exists(kpf)): res['keypoints'][c['id']] = {'ok': False, 'error': 'missing'}; continue
            K = json.load(open(kpf)); S = K['imageSize'][0]
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
            fr = np.frombuffer(raw, np.uint8).reshape(-1, 2 * S, S)
            tot, ins, per = 0, 0, {}
            for i in range(0, len(K['frames']), 10):
                al = fr[i][S:]
                for j, (x, y) in K['frames'][i]['kp'].items():
                    xi, yi = int(round(x)), int(round(y))
                    win = al[max(0, yi - 2):yi + 3, max(0, xi - 2):xi + 3]
                    hit = win.size > 0 and win.max() > 128
                    tot += 1; ins += hit; p = per.setdefault(j, [0, 0]); p[0] += hit; p[1] += 1
            rate = ins / tot; pj = {j: round(v[0] / v[1], 3) for j, v in per.items()}
            res['keypoints'][c['id']] = {'frames': len(K['frames']), 'videoFrames': int(fr.shape[0]), 'inside': round(rate, 4), 'perJoint': pj,
                                         'ok': rate >= 0.97 and min(pj.values()) >= 0.9 and fr.shape[0] == len(K['frames'])}
    res['ok'] = all(v['ok'] for v in res['anims'].values()) and all(v['ok'] for v in res['joins'].values()) \
        and all(v['ok'] for v in res['pairs'].values()) and all(v['ok'] for v in res['keypoints'].values())
    conv = lambda o: bool(o) if isinstance(o, np.bool_) else float(o) if isinstance(o, np.floating) else int(o) if isinstance(o, np.integer) else str(o)
    if a.out: json.dump(res, open(a.out, 'w'), ensure_ascii=False, indent=1, default=conv)
    print(json.dumps(res, ensure_ascii=False, default=conv))


if __name__ == '__main__':
    main()
