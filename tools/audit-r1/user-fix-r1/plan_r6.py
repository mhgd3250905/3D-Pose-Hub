#!/usr/bin/env python3
"""user-fix-r1 rc v6 voice plan — same rules, baseline = rc v5 pack (qua/user-fix-r1 @6a49d197) at /workspace/work/pack-r1-audit-rc before it is moved. Original doc: sentences whose text changed, or whose beat changed (repSeconds for reminders, at/next for
timed lines), versus the rc v4 candidate pack (/workspace/work/pack-r1-audit-rc, release/fitness-r1-audit @45c76028).
Same spoken()/window rules as audit-r1-voice/plan.py. Writes plan.json here."""
import json, os, sys
OUT = '/workspace/work/user-fix-r1-voice'
REPO = '/workspace/work/ph-userfix'
BASE = '/workspace/work/pack-r1-audit-rc/catalog.json'
sys.path.insert(0, '/workspace/work/audit-r1-voice')
cwd = os.getcwd()
import plan as P  # noqa: E402  (chdirs to ph-audit for the r2-v44 common durations)
os.chdir(cwd)
base = {a['id']: a for a in json.load(open(BASE))['actions']}


def base_text(a):
    t = dict(a['poseHubText'])
    vg = json.loads(json.dumps(a.get('voiceGuide') or {}))
    if vg.get('phaseCues') == 'first-2-reps':
        vg['phaseCues'] = 'none'
    t['voiceGuide'] = vg
    return t


def main():
    plan = []
    for f in sorted(os.listdir(f'{REPO}/catalog/production/v3-text')):
        if not f.endswith('.json'):
            continue
        i = f[:-5]
        t = json.load(open(f'{REPO}/catalog/production/v3-text/{f}'))
        if i not in base:
            continue
        cur, old = P.spoken(t), P.spoken(base_text(base[i]))
        have = {(x['language'], x['clipId']): (x.get('text') or '').strip() for x in base[i]['voice']['files']}
        items = []
        for cid, v in cur.items():
            if v['kind'] == 'phase':
                continue
            for l in ('zh', 'en'):
                txt = v[l].strip()
                o = old.get(cid)
                reasons = []
                if have.get((l, cid)) != txt:
                    reasons.append('文本变' + (f'（原「{o[l]}」）' if o else '（新增句）'))
                elif v['kind'] == 'guide' and o and o.get('timing') != v['timing']:
                    ot, nt = o['timing'], v['timing']
                    beat = ot.get('repSeconds') != nt.get('repSeconds') or ot.get('next') != nt.get('next') or ot.get('at') != nt.get('at')
                    if beat:
                        reasons.append(f'节拍变（原 {ot} → {nt}）')
                if reasons:
                    items.append({'clip': cid, 'lang': l, 'text': v[l], 'kind': v['kind'], 'reasons': reasons,
                                  'window': (v.get('window') or {}).get(l), 'windowDesc': v.get('windowDesc', '开场（无固定时间窗）')})
        if items:
            vg = t['voiceGuide']
            plan.append({'id': i, 'released': 'rc-v5', 'mode': vg.get('mode'), 'phaseCues': vg.get('phaseCues'),
                         'rhythm': {'repSeconds': vg.get('repSeconds'), 'seconds': t['defaultDose'].get('seconds'),
                                    'baseRepSeconds': (base[i].get('voiceGuide') or {}).get('repSeconds'),
                                    'baseSeconds': base[i]['defaultDose'].get('seconds')},
                         'commonKeysMissing': [k for k in P.keys_used(t) if k not in P.SCRIPT_COMMON or ('zh', k) not in P.COMMON],
                         'items': items, 'baseline': True})
    json.dump(plan, open(f'{OUT}/plan-r6.json', 'w'), ensure_ascii=False, indent=1)
    print('ids', len(plan), 'sentences', sum(len(p['items']) for p in plan),
          'zh', sum(1 for p in plan for x in p['items'] if x['lang'] == 'zh'), 'en', sum(1 for p in plan for x in p['items'] if x['lang'] == 'en'))
    for p in plan:
        print(p['id'], [(x['lang'], x['clip'], x['reasons'][0][:4]) for x in p['items']], p['commonKeysMissing'] or '')


if __name__ == '__main__':
    main()
