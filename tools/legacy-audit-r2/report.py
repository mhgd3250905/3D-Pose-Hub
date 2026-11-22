#!/usr/bin/env python3
"""legacy-audit-r2 report: analyze every dump (dumps/*.json -> an2/*.json) and write FINDINGS-r2.md / FINDINGS-r2.json.
Static class-A issues are cross-checked against the render: an equipment-open-hand line whose hand never comes within 60 mm of a held
prop is moved to false positives (spec prop replaced at runtime / other hand holds it)."""
import json, os, sys, glob, subprocess
W = '/workspace/work/legacy-audit-r2'; T = f'{W}/hub/tools/legacy-audit-r2'
sys.path.insert(0, T); import analyze as AN
os.makedirs(f'{W}/an2', exist_ok=True)
man = json.load(open(f'{W}/data/manifest.json')); ids = [a['id'] for a in man]
res = {}
for i in ids:
    p = f'{W}/dumps/{i}.json'
    if not os.path.exists(p) or os.path.getsize(p) == 0: continue
    out = f'{W}/an2/{i}.json'
    if os.path.exists(out) and os.path.getmtime(out) > max(os.path.getmtime(p), os.path.getmtime(f'{T}/analyze.py'), os.path.getmtime(f'{W}/data/static-A.json')):
        res[i] = json.load(open(out)); continue
    try:
        r = AN.analyze(p)
    except Exception as e:
        print('analyze fail', i, e); continue
    json.dump(r, open(out, 'w'), ensure_ascii=False); res[i] = r
st = {r['id']: r for r in json.load(open(f'{W}/data/static-A.json'))}
FP = []
def near_held(r, h):
    L = [x for x in r['metrics']['A'] if x.get('hand') == h and 'prop' in x]
    return min([x['medianMm'] for x in L], default=999)
for i, r in res.items():
    keep = []
    for f in r['findings']:
        if f['code'] == 'equip-open-hand-static':
            h = 'L' if f['msg'].startswith('左') else 'R'
            if 'laInfo' in json.load(open(f'{W}/dumps/{i}.json')) or i not in AN.OLDPROP:
                d = near_held(r, h); anyheld = any('prop' in x for x in r['metrics']['A'])
                if d > 60 and anyheld:
                    FP.append((i, r['name'], f['msg'], f'渲染时该手离任何手持器械 ≥{d:.0f} mm（spec 道具运行时被替换/另一只手拿），不算')); continue
        if f['code'].startswith('contact-') and ('no such prop' in json.dumps(f.get('rec', {})) or 'elbow/forearm' in json.dumps(f.get('rec', {}), ensure_ascii=False)):
            continue
        if f['code'] == 'equip-penetration':
            h = f['msg'][:2]
            if any(g['code'] == 'equip-open-hand-static' and g['msg'].startswith(h) for g in r['findings']):
                f = {**f, 'sev': 2, 'msg': f['msg'] + '（张开手模穿过把手/杆，随抓握手一起修）'}
        keep.append(f)
    r['findings'] = keep
SEV = {1: '严重', 2: '明显'}
def table(cls, title):
    rows = [(r, f) for i, r in res.items() for f in r['findings'] if f['cls'] == cls]
    ids_ = sorted({r['id'] for r, _ in rows}); sv = sorted({r['id'] for r, f in rows if f['sev'] == 1})
    L = [f'## {title}', '', f'涉及动作 {len(ids_)} 个（含严重 {len(sv)} 个）', '', '| 级别 | 动作 | 名称 | 问题与数字 |', '|---|---|---|---|']
    rows.sort(key=lambda x: (x[1]['sev'], x[0]['id']))
    for r, f in rows: L.append(f"| {SEV[f['sev']]} | {r['id']} | {r['name']} | {f['msg']} |")
    return L + ['']
done = len(res); missing = [i for i in ids if i not in res]
L = [f'# 旧动作审计 r2 全库结果（r2-v23，{done}/285 个动作）', '']
if missing: L += ['未完成：' + '、'.join(missing), '']
L += ['阈值：A 手接触 >25 mm 明显、>60 mm 严重；手插进身体 >10 mm 明显、>20 mm 严重（≥2 帧）；文字要抓/握而 V5 是张开普通手 = 抓脚/器械严重、其余明显；悬空腕背伸 >70° 明显、>90° 严重（≥2 帧）。',
      'B 裆部 4 cm 邻域鼓包（r1 同一量法）≥28 mm 列出，≥32 mm 严重。C 落地脚：脚尖偏出膝-小腿平面中位 ≥25° 明显、≥40° 严重；脚掌内/外翻中位 ≥12° 明显、≥20° 严重。',
      '量法：全部用 V5 网格的世界坐标几何（手-身体最近顶点距离与沿身体法线的穿入深度；手-道具三角形距离；脚掌滚转 = 脚骨世界旋转 × 绑定脚掌内侧轴；膝-小腿平面取 hub 髋-膝-踝）。', '']
L += table('A', 'A 手-身体 / 手-物体接触与抓握') + table('C', 'C 落地脚朝向') + table('B', 'B 裆部鼓包（出货配置，QUA 回归另算）')
L += ['## 误报 / 不计', '', '| 动作 | 名称 | 原始条目 | 原因 |', '|---|---|---|---|'] + [f'| {a} | {b} | {c} | {d} |' for a, b, c, d in FP] + ['']
open(f'{W}/FINDINGS-r2.md', 'w').write('\n'.join(L) + '\n')
json.dump({'count': done, 'missing': missing, 'falsePositives': FP, 'actions': {i: {'name': r['name'], 'findings': r['findings'], 'metrics': {k: r['metrics'][k] for k in ('A', 'B', 'C', 'intents', 'handCfg')}} for i, r in res.items()}},
          open(f'{W}/FINDINGS-r2.json', 'w'), ensure_ascii=False, indent=1)
print('done', done, 'A', len({i for i, r in res.items() for f in r['findings'] if f['cls'] == 'A'}), 'C', len({i for i, r in res.items() for f in r['findings'] if f['cls'] == 'C'}), 'FP', len(FP))
