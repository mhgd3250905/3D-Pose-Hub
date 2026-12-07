#!/usr/bin/env python3
"""只读机械扫描：3D-Pose-Hub 候选包 catalog 前一半（sorted 第 1~250 条）。
输出 flat 摘要与规则命中，供人工逐条判断。不改任何数据。"""
import json, re, sys, os, collections
PACK = '/workspace/work/pack-r1-audit-rc/catalog.json'
TAGS = os.path.join(os.path.dirname(__file__), '../../../catalog/ai-tags/actions')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/workspace/work/qua_scan'
os.makedirs(OUT, exist_ok=True)
c = json.load(open(PACK))
A = {x['id']: x for x in c['actions']}
ALL = sorted(A)
IDS = ALL[:250]

def tags(i):
    p = os.path.join(TAGS, i + '.json')
    return json.load(open(p)) if os.path.exists(p) else {}

def phases(x):
    ex = x.get('training') or {}
    ph = ex.get('phases') or []
    if isinstance(ph, list):
        return {p['id']: p['seconds'] for p in ph}
    return {}

def est(x):
    d = x.get('defaultDose') or {}
    vg = x.get('voiceGuide') or {}
    ex = x['rhythm'].get('execution', {})
    if not d: return None
    sides = 2 if ex.get('perSide') == 'each-side-separately' else 1
    sw = ex.get('sideSwitchSeconds', 0) if sides == 2 else 0
    if d['mode'] == 'time':
        per = d['seconds']
    else:
        per = d['reps'] * (vg.get('repSeconds') or sum(phases(x).values()) or 3)
    return sides * (d['sets'] * per + (d['sets'] - 1) * d['restSeconds']) + sw + (d['restSeconds'] if sides == 2 else 0)

flags = collections.defaultdict(list)
flat = []
fam_level = collections.defaultdict(list)
for i in ALL:
    x = A[i]
    fam_level[i.split('-')[0]].append((i, x.get('level')))

zh_cnt = lambda s: len(re.sub(r'[\s，。、！？；：,.!?]', '', s or ''))
VAGUE = ['注意安全', '量力而行', '循序渐进', '保持正确姿势', '感受发力', '注意呼吸', '不要勉强']
BANNED = ['医疗', '疗效', '防伤', '康复', '缓解', '治疗', '开髋']
for idx, i in enumerate(IDS, 1):
    x = A[i]; t = tags(i)
    d = x.get('defaultDose') or {}; r = x.get('doseRange') or {}
    ex = x['rhythm'].get('execution', {}); vg = x.get('voiceGuide') or {}
    ph = phases(x)
    e = est(x)
    # --- rules
    if not d:
        flags[i].append('无 defaultDose/训练定义')
    else:
        if e and e > 900: flags[i].append(f'估算总时长 {e:.0f}s >15min')
        if e and e < 60: flags[i].append(f'估算总时长 {e:.0f}s <1min')
        if d['mode'] == 'reps':
            rs = vg.get('repSeconds') or 0
            if rs and d['reps'] * rs > 90: flags[i].append(f'单组 {d["reps"]}×{rs}s={d["reps"]*rs:.0f}s 过长')
            if ph and abs(sum(ph.values()) * (2 if ex.get('repUnit') == 'left+right' else 1) - rs) > 0.6:
                flags[i].append(f'相位和 {sum(ph.values())} 与 repSeconds {rs} 不一致')
            if rs and rs < 1.2: flags[i].append(f'repSeconds {rs} 过快')
        if d['mode'] == 'time' and d['seconds'] >= 90: flags[i].append(f'保持 {d["seconds"]}s 偏长')
        rest = d['restSeconds']; lv = x.get('level') or 0
        if lv >= 4 and rest < 45 and x.get('category') == 'strength': flags[i].append(f'L{lv} 力量 休息 {rest}s 偏短')
        if lv <= 1 and rest >= 90: flags[i].append(f'L{lv} 休息 {rest}s 偏长')
        for k in ('sets', 'reps', 'seconds', 'restSeconds'):
            if k in d and k in r and not (r[k][0] <= d[k] <= r[k][1]): flags[i].append(f'{k}={d[k]} 不在 doseRange {r[k]}')
        # voice consistency
        rem = vg.get('reminders') or []
        for m in rem:
            if m.get('key') == 'p.last_rep' and d['mode'] == 'reps' and m['afterRep'] != d['reps'] - 1:
                flags[i].append(f'last_rep afterRep {m["afterRep"]} ≠ reps-1')
            if m.get('afterRep', 0) >= d.get('reps', 99) and m.get('zh'):
                flags[i].append(f'提醒 afterRep {m["afterRep"]} 超出 reps')
            if m.get('zh') and vg.get('repSeconds') and zh_cnt(m['zh']) / 4 > vg['repSeconds'] * 1.6:
                flags[i].append(f'提醒「{m["zh"]}」{zh_cnt(m["zh"])}字 约{zh_cnt(m["zh"])/4:.1f}s > rep {vg["repSeconds"]}s')
        for s in vg.get('set') or []:
            if s.get('at') is not None and d['mode'] == 'time' and s['at'] >= d['seconds']:
                flags[i].append(f'hold 语音 at {s["at"]} ≥ 保持 {d["seconds"]}s')
        aft = json.dumps(vg.get('afterSet', {}))
        m = re.search(r'sec\.(\d+)', aft)
        if m and int(m.group(1)) != d['restSeconds']: flags[i].append(f'语音休息 sec.{m.group(1)} ≠ rest {d["restSeconds"]}')
    if x.get('unilateral') and not ex.get('perSide'): flags[i].append('unilateral 但无 perSide')
    if ex.get('perSide') and not x.get('unilateral'): flags[i].append('有 perSide 但 unilateral=false')
    cues = (x.get('cues') or {}).get('zh', [])
    txt = ''.join(cues) + ''.join(x.get('cautions') or []) + ''.join(e_['zh'] for e_ in x.get('commonErrors') or [])
    if ex.get('perSide') == 'each-side-separately' and not re.search(r'每侧|每边|换边|换另一|两侧|两边|另一侧|另一边', txt + json.dumps(vg, ensure_ascii=False)):
        flags[i].append('按侧动作文案未提每侧/换边')
    for w in VAGUE:
        if w in txt: flags[i].append(f'空话「{w}」')
    alltxt = json.dumps({k: x.get(k) for k in ('nameZh', 'nameEn', 'purpose', 'purposeEn', 'cues', 'cuesEn', 'cautions', 'cautionsEn', 'commonErrors', 'voiceGuide', 'phases')}, ensure_ascii=False)
    for w in BANNED:
        if w in alltxt: flags[i].append(f'禁词「{w}」')
    if len(x.get('commonErrors') or []) != 2: flags[i].append(f'commonErrors {len(x.get("commonErrors") or [])} 条')
    if len(x.get('cautions') or []) != 2: flags[i].append(f'cautions {len(x.get("cautions") or [])} 条')
    if len(cues) != len(x.get('cuesEn') or []): flags[i].append('cues 中英条数不一')
    for n in re.findall(r'(\d+)\s*(?:个|次|下)', ''.join(cues + (x.get('cautions') or []))):
        if d.get('mode') == 'reps' and int(n) > 1 and int(n) != d.get('reps'): flags[i].append(f'文案数字 {n} 与 reps {d.get("reps")} 不同')
    if x.get('level') and t.get('difficulty') and x['level'] != t['difficulty']: flags[i].append(f'level {x["level"]} ≠ ai-tags {t["difficulty"]}')
    alt = x.get('alternative')
    if alt and alt not in A: flags[i].append(f'alternative {alt} 不在库内')
    for k in ('regressions', 'progressions'):
        for j in t.get(k, []):
            if j not in A: flags[i].append(f'{k} {j} 不在库内'); continue
            lj, li = A[j].get('level') or 0, x.get('level') or 0
            if k == 'regressions' and lj > li: flags[i].append(f'退阶 {j} L{lj} > 本 L{li}')
            if k == 'progressions' and lj < li: flags[i].append(f'进阶 {j} L{lj} < 本 L{li}')
    if alt in A and (A[alt].get('level') or 0) > (x.get('level') or 0) + 1: flags[i].append(f'替代 {alt} L{A[alt].get("level")} 比本条难')
    flat.append(dict(n=idx, id=i, name=[x.get('nameZh'), x.get('nameEn')], cat=x.get('category'), lv=x.get('level'), uni=x.get('unilateral'),
                     pos=x.get('position'), eq=x.get('equipment'), sc=x.get('scenes'), dose=d, range=r,
                     ex={k: ex.get(k) for k in ('kind', 'phases', 'perSide', 'repUnit', 'sideSwitchSeconds')}, repS=vg.get('repSeconds'), est=e,
                     purpose=x.get('purpose'), cues=cues, cuesEn=x.get('cuesEn'), err=[(e_['zh'], e_['en']) for e_ in x.get('commonErrors') or []],
                     cau=x.get('cautions'), cauEn=x.get('cautionsEn'), alt=alt, reg=t.get('regressions'), prog=t.get('progressions'),
                     sub=t.get('substitutes'), mg=x.get('muscleGroups'), ph={k: v.get('zh') for k, v in (x.get('phases') or {}).items()},
                     vrem=[m.get('zh') or m.get('key') for m in (vg.get('reminders') or [])] + [f"@{s['at']}:{s.get('zh') or s.get('key')}" for s in (vg.get('set') or [])],
                     flags=flags.get(i, [])))
# similar names / duplicate texts across all 499
names = {i: A[i].get('nameZh') or '' for i in ALL}
dup = []
cuemap = collections.defaultdict(list)
for i in ALL:
    for s in (A[i].get('cues') or {}).get('zh', []): cuemap[s.strip('。')].append(i)
for s, l in cuemap.items():
    if len(l) > 1 and any(j in IDS for j in l): dup.append(('cue', s, l))
import difflib
for a_ in IDS:
    for b in ALL:
        if b <= a_ and b in IDS: continue
        if a_ == b: continue
        ra = difflib.SequenceMatcher(None, names[a_], names[b]).ratio()
        if ra >= 0.75: dup.append(('name', f'{names[a_]} / {names[b]} {ra:.2f}', [a_, b]))
json.dump(flat, open(f'{OUT}/flat.json', 'w'), ensure_ascii=False, indent=0)
json.dump(dup, open(f'{OUT}/dup.json', 'w'), ensure_ascii=False, indent=0)
cnt = collections.Counter(re.sub(r'[\d.]+|「.*?」|\S+-\S+', '#', f) for v in flags.values() for f in v)
print('first', IDS[0], 'last', IDS[-1], 'flagged', len(flags))
for k, v in cnt.most_common(): print(v, k)
