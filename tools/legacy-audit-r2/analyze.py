#!/usr/bin/env python3
"""legacy-audit-r2 analyze (rebuilt 2026-11-23). analyze.py <dump.json> -> stdout an JSON {id,name,cf,metrics,findings,frames}.
Classes: A hand contact / grasp / penetration / free-wrist hyperextension; B crotch bump (ship config); C planted-foot orientation.
Everything from world-space visible geometry: hand-body distances from the V5 mesh, palm/finger axes = hand bone world rotation x the
V5 hand mesh's bind palm / finger axes (bind world rotations are identity), foot roll/toe = foot bone rotation x bind sole axes,
knee-shin plane from hub joints (hip-knee-ankle). Thresholds = FINDINGS-r2.md."""
import json, sys, math, os, re, statistics as stt
W = '/workspace/work/legacy-audit-r2'
PALM = {'L': (0.0146, -0.996, -0.0883), 'R': (-0.0218, -0.9957, -0.0897)}
FING = {'L': (0.99989, 0.0149, -0.0025), 'R': (-0.99976, 0.0219, 0.0)}
MED = {'L': (-1.0, 0.0, 0.0), 'R': (1.0, 0.0, 0.0)}          # medial axis of each foot in bind (+ roll = inversion)
TOE = (0.0, 0.0, 1.0)
OLDPROP = set('abs-A adductors-A chest-A deltoids-A erectors-A forearms-A glute-max-A h-9090-liftoff h-adductor-rock h-banana h-band-hip-extension'.split())
HELD = ('dumbbell', 'kettlebell', 'dHandle', 'grip', 'landmine', 'parallettes', 'dipBars', 'pullupBar', 'rings')

def qrot(q, v):
    x, y, z, w = q; vx, vy, vz = v
    tx, ty, tz = 2 * (y * vz - z * vy), 2 * (z * vx - x * vz), 2 * (x * vy - y * vx)
    return (vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx))
def sub(a, b): return tuple(a[i] - b[i] for i in range(3))
def dot(a, b): return sum(a[i] * b[i] for i in range(3))
def cross(a, b): return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
def norm(a): return math.sqrt(dot(a, a))
def unit(a):
    n = norm(a); return tuple(x / n for x in a) if n > 1e-9 else (0.0, 0.0, 0.0)
def ang(a, b): return math.degrees(math.acos(max(-1, min(1, dot(unit(a), unit(b))))))
def med(x): return stt.median(x) if x else None

BODY_T = [('脚踝|脚背|脚尖|脚跟|脚掌|裤脚|后脚|脚', ['footL', 'footR', 'shinL', 'shinR']), ('小腿', ['shinL', 'shinR']),
          ('膝盖|膝', ['thighL', 'thighR', 'shinL', 'shinR']), ('大腿', ['thighL', 'thighR']),
          ('手腕|手指|手掌|手背|另一只手|对侧手', ['@otherhand']), ('上臂|胳膊|手臂|肘', ['@otherarm']), ('后脑|后脖子|脖子|颈|头', ['head']),
          ('胯|腰|肚子', ['pelvis', 'torso']), ('胸前', ['torso']), ('肩膀|肩', ['torso', '@otherarm'])]
PROP_T = [('椅', ['chair', 'officeChair', 'bench']), ('墙|门框', ['wall']), ('把手', ['reverseHyper', 'legExtension', 'hipAbductor', 'romanChair', 'ghd', 'dHandle', 'grip'])]

def targets(phrase):   # the target word nearest the start of the phrase wins (扶墙屈膝 -> wall, 扶膝 -> knee)
    best = None
    for kind, table in (('body', BODY_T), ('prop', PROP_T)):
        for pat, regs in table:
            m = re.search(pat, phrase)
            if m and (best is None or m.start() < best[0]): best = (m.start(), kind, regs)
    return (best[1], best[2]) if best else (None, None)

def side_regs(regs, h):
    o = 'R' if h == 'L' else 'L'; out = []
    for r in regs:
        if r == '@otherhand': out += ['hand' + o, 'forearm' + o]
        elif r == '@otherarm': out += ['upperArm' + o, 'forearm' + o]
        else: out.append(r)
    return out

def analyze(path):
    d = json.load(open(path)); i = d['id']
    man = {a['id']: a for a in json.load(open(f'{W}/data/manifest.json'))}[i]
    st = {r['id']: r for r in json.load(open(f'{W}/data/static-A.json'))}[i]
    cf = {l.split('\t')[0]: l.rstrip('\n').split('\t')[2] for l in open(f'{W}/data/all.tsv')}[i] == 'r2'
    S = d['samples']; floor_ok = True
    oldprop = i in OLDPROP and 'laInfo' not in d
    frames = []; F = []
    # --------- per frame
    for s in S:
        fr = {'f': s['f']}
        J, Q, H = s['J'], s['Q'], s['H']
        for h in 'LR':
            side = 'left' if h == 'L' else 'right'
            palm = qrot(Q[side + 'Hand'], PALM[h]); fing = qrot(Q[side + 'Hand'], FING[h])
            fa = Q.get(side + 'ForearmTwist6') or Q[side + 'Forearm']
            palmFA = qrot(fa, PALM[h])
            a = unit(sub(J[side + 'Hand'], J[side + 'Forearm']))
            pf = unit(sub(palmFA, tuple(dot(palmFA, a) * x for x in a)))
            ext = math.degrees(math.atan2(dot(fing, tuple(-x for x in pf)), dot(fing, a)))   # + = dorsal extension
            hand = s.get('hand', {}).get('hand' + h, {})
            prop = {} if oldprop else {k: v['hand' + h] for k, v in (s.get('prop') or {}).items() if 'hand' + h in v}
            pdep = {k: v['hand' + h] for k, v in (s.get('propDepth') or {}).items() if 'hand' + h in v}
            hf = s['minY'].get('hand' + h)
            touchBody = any(v['mm'] < 15 for v in hand.values())
            touchProp = any(v < 15 for k, v in prop.items() if 'prop_mat' not in k)
            free = (hf is None or hf > 60) and not touchBody and not touchProp
            fr.update({f'wrist{h}': round(ext, 1), f'palm{h}': [round(x, 3) for x in palm], f'fing{h}': [round(x, 3) for x in fing], f'handFloor{h}': hf,
                       f'hand{h}': hand, f'prop{h}': prop, f'propDepth{h}': pdep, f'free{h}': free})
            # foot
            heel, fore = s['sole'][f'foot{h}_heel'], s['sole'][f'foot{h}_fore']
            fq = Q[side + 'Foot']
            roll = math.degrees(math.asin(max(-1, min(1, qrot(fq, MED[h])[1]))))
            toe = qrot(fq, TOE)
            hip, knee, ank = H[side + 'Hip'], H[side + 'Knee'], H[side + 'Ankle']
            kflex = 180 - ang(sub(hip, knee), sub(ank, knee))
            tvs = None
            if kflex >= 20:
                n = unit(cross(sub(knee, hip), sub(ank, knee)))
                t = unit(sub(H[side + 'Toe'], ank))
                comp = dot(t, n)
                lat = unit(sub(H['leftHip'], H['rightHip'])) if h == 'L' else unit(sub(H['rightHip'], H['leftHip']))
                sign = 1 if dot(tuple(comp * x for x in n), lat) >= 0 else -1      # + = toe points outward of the knee plane
                tvs = sign * math.degrees(math.asin(min(1, abs(comp))))
            planted = min(heel, fore) < 15 and abs(roll) < 45
            fr.update({f'planted{h}': planted, f'soleHeel{h}': heel, f'soleFore{h}': fore, f'kneeFlex{h}': round(kflex, 1),
                       f'toeVsShin{h}': None if tvs is None else round(tvs, 1), f'footRoll{h}': round(roll, 1), f'footFwd{h}': [round(x, 3) for x in toe],
                       f'foreFlat{h}': fore < 15 and abs(roll) < 45})
        frames.append(fr)
    n = len(frames); findings = []; M = {'handCfg': d.get('handCfg'), 'props': d.get('props'), 'intents': [], 'A': [], 'B': None, 'C': {}}
    def add(cls, sev, code, msg, **kw): findings.append({'cls': cls, 'sev': sev, 'code': code, 'msg': msg, **kw})
    HS = {'L': '左手', 'R': '右手'}
    # --------- A1 static (grasp hand / equipment) carried in
    for x in st['issues']:
        if x['sev'] <= 2: add('A', x['sev'], x['code'] + '-static', x['msg'])
    # --------- A2 text intents (grasp / support of a body part or prop) -> contact distance
    seen = set()
    extra = sorted({m.group(0) for t in st['texts'][:1 + len(st['texts'])] for m in re.finditer(r'(手?叉腰|叉在腰|(手|掌)(放|搭|按|贴)在(大腿|膝盖|膝|胸前|肚子|腰|胯|椅子?|墙|后脑|后脖子|脖子|头))(?!附近|旁边|边上|前面|上方)', t)})
    sup = [p for p in st['support'] if re.match(r'(扶|按|托)', p) or (re.match('撑', p) and re.search('椅|墙|凳|门框', p))] + extra
    clasp = sorted({m.group(0) for t in st['texts'] for m in re.finditer(r'(交扣|十指相扣|十指交叉|互扣|环抱|抱住自己)', t)})
    for kind, phrases in (('grasp', st['graspText']), ('support', sup), ('clasp', clasp)):
        for ph in phrases:
            if kind == 'grasp' and re.search('拳|哑铃|壶铃|把手|握把|手柄|杠|杆|吊环|弹力带|带子|毛巾|绳|椅|门框|扶手|桌', ph): continue   # equipment phrases: static check
            tk, regs = (('body', ['@otherhand']) if re.search('扣|交叉', ph) else ('body', ['torso', '@otherarm', '@otherhand'])) if kind == 'clasp' else targets(ph)
            if not tk or (tk, tuple(regs)) in seen: continue
            if kind == 'support' and re.search(r'^托', ph) is None and re.search('撑地|贴地|贴住地|贴住垫|贴着垫|贴垫|贴着地|撑在肩|撑，|撑练|撑交替|撑住体重|撑手|撑（|撑再|撑离|撑平衡|撑回|撑屈膝|撑单膝|撑抬膝|撑脚|撑地时|贴着另一只膝盖|贴住椅|压住凳子|贴身|贴在身边|贴墙，|贴肩|贴着大腿|压住手背', ph):
                continue   # floor / limb-on-limb / non-hand support phrases
            seen.add((tk, tuple(regs)))
            both = bool(re.search('双手|两手', ph)) or kind == 'clasp'
            per = {}
            for h in 'LR':
                ds = []
                for fr in frames:
                    if tk == 'body':
                        rr = side_regs(regs, h); v = [fr[f'hand{h}'][r]['mm'] for r in rr if r in fr[f'hand{h}']]
                        dep = [fr[f'hand{h}'][r]['depthMm'] for r in rr if r in fr[f'hand{h}']]
                    else:
                        v = [mm for k, mm in fr[f'prop{h}'].items() if any(('prop_' + q + '<') in k or ('prop_' + q) == k.split('<')[0] or ('prop_' + q) in k for q in regs)]
                        dep = []
                    ds.append((min(v) if v else 999.0, min(dep) if dep else 0.0))
                per[h] = {'medianMm': round(med([x[0] for x in ds]), 1), 'minMm': round(min(x[0] for x in ds), 1), 'depthMm': round(min(x[1] for x in ds), 1)}
            best = min('LR', key=lambda h: per[h]['medianMm']); worst = max('LR', key=lambda h: per[h]['medianMm'])
            use = worst if both else best
            rec = {'kind': kind, 'phrase': ph, 'target': regs, 'both': both, 'hand': use, **per[use], 'other': per['R' if use == 'L' else 'L']}
            M['intents'].append(rec)
            if tk == 'prop' and not any(any(q in (p or '') for q in regs) for p in d.get('props', [])):
                rec['note'] = 'no such prop'; continue
            if tk == 'prop' and any(re.search(r'(肘|前臂)[^，。；]{0,4}(搭|放|撑|压|靠)[^，。；]{0,4}(椅|墙|门框|凳)', t) for t in st['texts']):
                rec['note'] = 'elbow/forearm support (not hand)'; continue
            dm = per[use]['medianMm']
            if dm > 25:
                add('A', 1 if dm > 60 else 2, f'contact-{kind}', f'「{ph}」{HS[use]}离目标 ' + ('>80 mm（全程没碰到）' if dm >= 999 else f'{dm:.0f} mm（中位，最近 {per[use]["minMm"]:.0f}）') + ('（要求双手）' if both else ''), rec=rec)
    # --------- A3 penetration hand -> body (any region), >=2 frames
    for h in 'LR':
        worst = {}
        for fr in frames:
            for r, v in fr[f'hand{h}'].items():
                if v['depthMm'] < -10: worst.setdefault(r, []).append(v['depthMm'])
        for r, L in worst.items():
            if len(L) >= 2:
                dmin = min(L); add('A', 1 if dmin < -20 else 2, 'hand-penetration', f'{HS[h]}插进 {r} {-dmin:.0f} mm（{len(L)}/{n} 帧）', region=r, depthMm=dmin, frames=len(L))
    # --------- A4 held equipment: floating / penetration (props with hands)
    for h in 'LR':
        keys = set(k for fr in frames for k in fr[f'prop{h}'] if any('prop_' + q in k for q in HELD))
        for k in keys:
            v = [fr[f'prop{h}'].get(k, 999.0) for fr in frames]; dm = med(v)
            dp = [fr[f'propDepth{h}'].get(k, 0) for fr in frames]
            M['A'].append({'hand': h, 'prop': k, 'medianMm': dm, 'minMm': min(v), 'depthMin': min(dp)})
        # per prop kind: the hand's nearest held prop mesh
        kinds = {}
        for k in keys:
            q = next(q for q in HELD if 'prop_' + q in k); kinds.setdefault(q, []).append(k)
        for q, ks in kinds.items():
            v = [min(fr[f'prop{h}'].get(k, 999.0) for k in ks) for fr in frames]; dm = med(v)
            held_side = st['held'].get('left' if h == 'L' else 'right', []) + st['held'].get('?', [])
            if q in ('pullupBar', 'dipBars', 'parallettes', 'rings') and (st['recipeHands'] or {}).get('left' if h == 'L' else 'right') != 'bar-grasp': held_side = []   # bar is a band anchor, not held
            if q in held_side and dm > 25:
                add('A', 1 if dm > 60 else 2, 'equip-float', f'{HS[h]}离 {q} {dm:.0f} mm（中位），器械悬空/没握住')
            dp = min(min(fr[f'propDepth{h}'].get(k, 0) for k in ks) for fr in frames)
            if q in held_side and dp < -15:
                add('A', 2, 'equip-penetration', f'{HS[h]}插进 {q} {-dp:.0f} mm')
    # --------- A4b support hand lifting off the floor (hand on the floor in most frames, but 20-60 mm up in others)
    for h in 'LR':
        hf = [fr[f'handFloor{h}'] for fr in frames if fr[f'handFloor{h}'] is not None]
        if len(hf) >= 4 and sum(1 for x in hf if x < 10) >= len(hf) / 2:
            up = [x for x in hf if 20 <= x < 80]
            if len(up) >= 2: add('A', 2, 'support-lift', f'{HS[h]}撑地手在 {len(up)}/{n} 帧离地 {max(up):.0f} mm（其余帧着地，支撑手应一直贴地）')
    # --------- A5 free-hanging wrist hyperextension
    for h in 'LR':
        L = [fr[f'wrist{h}'] for fr in frames if fr[f'free{h}']]
        if not L: continue
        mx = max(L); c90 = sum(1 for x in L if x > 90); c70 = sum(1 for x in L if x > 70)
        M['A'].append({'hand': h, 'freeFrames': len(L), 'wristExtMax': round(mx, 1)})
        if c90 >= 2: add('A', 1, 'wrist-hyperext', f'{HS[h]}悬空腕背伸 {mx:.0f}°（>90° {c90}/{n} 帧）')
        elif c70 >= 2: add('A', 2, 'wrist-hyperext', f'{HS[h]}悬空腕背伸 {mx:.0f}°（>70° {c70}/{n} 帧）')
    # --------- B crotch
    off = [s['crotch']['bump']['mm'] for s in S]; r2 = [c['crotch']['bump']['mm'] for c in d.get('cf2', [])]
    ship = r2 if (cf and r2) else off
    B = {'shipCf': cf, 'offMax': max(off), 'r2Max': max(r2) if r2 else None, 'shipMax': max(ship)}
    if d.get('cf2'):
        B.update({'lapIncMax': max(c['diff']['lapIncMm'] for c in d['cf2']), 'lapInc2mmN': max(c['diff']['lapInc2mmN'] for c in d['cf2']),
                  'moveMax': max(c['diff']['moveMm'] for c in d['cf2']), 'jointDiffMax': max(c['jointDiffMm'] for c in d['cf2'])})
    M['B'] = B
    if B['shipMax'] >= 28:
        add('B', 1 if B['shipMax'] >= 32 else 2, 'crotch-bump', f"裆部鼓包 {B['shipMax']:.0f} mm（出货{'开 r2' if cf else '未开补丁'}；关 {B['offMax']:.0f} / 开 r2 {B['r2Max'] if B['r2Max'] is None else round(B['r2Max'])}）")
    # --------- C planted foot
    for h in 'LR':
        P = [fr for fr in frames if fr[f'planted{h}']]
        tv = [abs(fr[f'toeVsShin{h}']) for fr in P if fr[f'toeVsShin{h}'] is not None]
        tvs = [fr[f'toeVsShin{h}'] for fr in P if fr[f'toeVsShin{h}'] is not None]
        rl = [fr[f'footRoll{h}'] for fr in frames if fr[f'foreFlat{h}']]
        edge = sum(1 for fr in frames if min(fr[f'soleHeel{h}'], fr[f'soleFore{h}']) < 15 and abs(fr[f'footRoll{h}']) >= 45)
        c = {'plantedFrames': len(P), 'toeVsShinMed': round(med(tv), 1) if len(tv) >= 2 else None, 'toeVsShinMax': round(max(tv), 1) if tv else None,
             'toeSignMed': round(med(tvs), 1) if len(tvs) >= 2 else None,
             'rollMed': round(med(rl), 1) if len(rl) >= 2 else None, 'rollAbsMax': round(max(abs(x) for x in rl), 1) if rl else None, 'edgeFrames': edge}
        M['C'][h] = c
        side = '左脚' if h == 'L' else '右脚'
        if c['toeVsShinMed'] is not None and c['toeVsShinMed'] >= 25:
            add('C', 1 if c['toeVsShinMed'] >= 40 else 2, 'toe-vs-shin', f"{side}落地时脚尖偏出膝-小腿平面 {c['toeVsShinMed']:.0f}°（中位，最大 {c['toeVsShinMax']:.0f}°，{len(tv)} 帧；{'脚尖朝外/膝内扣' if (c['toeSignMed'] or 0) > 0 else '脚尖朝内'}）")
        if c['rollMed'] is not None and abs(c['rollMed']) >= 12:
            add('C', 1 if abs(c['rollMed']) >= 20 else 2, 'foot-roll', f"{side}脚掌{'内翻' if c['rollMed'] > 0 else '外翻'} {abs(c['rollMed']):.0f}°（中位，{len(rl)} 帧前脚掌着地）")
    return {'id': i, 'name': man['name'], 'cf': cf, 'oldProp': oldprop, 'metrics': M, 'findings': findings, 'frames': frames}

if __name__ == '__main__':
    print(json.dumps(analyze(sys.argv[1]), ensure_ascii=False))
