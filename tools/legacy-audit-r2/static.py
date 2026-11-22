#!/usr/bin/env python3
"""legacy-audit-r2 class A static pass (no rendering).
Inputs: ../data/manifest.json, ../data/spec-hand.json (spec-dump.mjs), ../data/catalog-r2-v23.json, ../data/flare-plans.json, v3-text jsons.
Effective V5 hand per side = grasp only if spec v5.grip.side == side or side in v5.hubGraspHands; otherwise plain rigid open V5 hand.
Text intent from name/purpose/cues (+ Flare plan displayName/voiceCue/segment labels); cautions/commonErrors excluded (alternatives / wrong-form).
Output: ../data/static-A.json + ../FINDINGS-A-static.md"""
import json,re,os,collections
W='/workspace/work/legacy-audit-r2'
man=json.load(open(f'{W}/data/manifest.json')); sh=json.load(open(f'{W}/data/spec-hand.json'))
cat={a['id']:a for a in json.load(open(f'{W}/data/catalog-r2-v23.json'))['actions']}
plans=json.load(open(f'{W}/data/flare-plans.json'))['plans']
ptxt=collections.defaultdict(list)
def walkp(o):
    if isinstance(o,dict):
        ids=[o.get(k) for k in ('drill',) if isinstance(o.get(k),str)]   # text belongs to the drill whose video is shown
        if ids:
            t=[o.get('displayName',''),o.get('voiceCue','')]+[s.get('label','') for s in o.get('workSegments',[]) if isinstance(s,dict)]
            for i in ids: ptxt[i]+=[x for x in t if x]
        for v in o.values(): walkp(v)
    elif isinstance(o,list):
        for v in o: walkp(v)
walkp(plans)
BODYT='脚踝|脚背|脚尖|脚跟|脚掌|脚|小腿|膝盖|膝|大腿|手腕|手指|手掌|手背|后脑|头|肘|胳膊|手臂|上臂|前臂|肩膀|裤脚'
BODY='脚踝|脚背|脚尖|脚跟|脚掌|脚|小腿|膝盖|膝|大腿|手腕|手指|手掌|手背|拳|后脑|头|肘|胳膊|手臂|上臂|前臂|肩|胯|腰|裤脚|对侧手|另一只手|双手|两手'
EQUIP='哑铃|壶铃|把手|握把|手柄|单杠|双杠|平行杆|杠|杆|吊环|弹力带|带子|毛巾|绳子|绳|椅背|椅子边|椅子|椅边|椅|门框|栏杆|扶手|桌边|桌'
GRASP=r'(抓住|抓着|抓|握住|握着|握紧|握(?!力)|攥|捏住|捏|拽住|拽|抱住|抱紧|抱|扣住|扣(?!在)|拉住|拉着|拿着|拿|提着)'
GRASP_EQ=r'(抓住|抓着|抓紧|抓|握住|握着|握紧|握(?!力)|攥|拽住|拉住|拉着|拿着|拿|提着|提(?!踵|胯|起胯|膝)|勾住)'
FIST=r'(握拳|握紧拳|拳头|拳面|攥拳)'
CLASP=r'(交扣|十指相扣|十指交叉|互扣|抓住另一只手|握住另一只手|手扣手|环抱|抱住自己)'
SUPPORT=r'(托住|托着|扶住|扶着|扶|按住|按着|按|撑住|撑着|撑|压住|压着|贴住|贴着|贴)'
EN_G=r'\b(grab|grasp|grip|hold(?:ing)?|clasp|hug|pull|holds?)\b'
def scan(texts):
    hits=[]
    for t in texts:
        for m in re.finditer(FIST,t): hits.append(('fist',m.group(0),t))
        for m in re.finditer(CLASP,t): hits.append(('clasp',m.group(0),t))
        for m in re.finditer(GRASP+r'[^，。、；,.！？]{0,5}?('+BODYT+')',t):
            hits.append(('grasp',m.group(0),t))
        for m in re.finditer(r'手[^，。、；,.]{0,3}?(拉|拽|勾)(?!伸|长|开|直|高|远|紧|近|回|起来)[^，。、；,.]{0,4}?('+BODYT+')',t):
            hits.append(('grasp',m.group(0),t))
        for m in re.finditer(GRASP_EQ+r'[^，。、；,.]{0,6}?('+EQUIP+')',t): hits.append(('grasp_eq',m.group(0),t))
        for m in re.finditer('('+EQUIP+r')[^，。、；,.]{0,3}?'+GRASP_EQ,t): hits.append(('grasp_eq',m.group(0),t))
        for m in re.finditer(SUPPORT+r'[^，。、；,.]{0,4}?('+BODY+'|'+EQUIP+')',t):
            hits.append(('support',m.group(0),t))
    return hits
HELD={'dumbbell','kettlebell','dHandle','grip','landmine'}
BARS={'pullupBar','dipBars','parallettes','rings'}
def handEnds(p):
    e=[p.get('from'),p.get('to'),p.get('attach')]
    s=set()
    for x in e:
        if x in('leftHand','hL'): s.add('left')
        if x in('rightHand','hR'): s.add('right')
        if x=='handle': s.add('?')
    return s
rows=[]
for a in man:
    i=a['id']; s=sh[i]; v5=s['v5'] or {}
    gs=set(v5.get('hubGraspHands') or [])|({v5['grip']['side']} if v5.get('grip') else set())
    rec=json.load(open(f'{W}/hub/{a["recipe"]}'))['hands']
    tp=f'{W}/hub/catalog/production/v3-text/{i}.json'
    texts=[a['name'],a.get('purpose') or '',*a.get('cues',[]),s.get('nameEn') or '',*ptxt.get(i,[])]
    if os.path.exists(tp):
        T=json.load(open(tp)); texts+= [T['name']['en'],T.get('purpose',{}).get('en','')]+[c['text']['en'] for c in T.get('cues',[])]
    hits=scan(texts)
    en=[(m.group(0),t) for t in texts for m in re.finditer(EN_G,t,re.I)]
    held=collections.defaultdict(set)
    dside=[p.get('side') for p in s['props'] if p['type']=='dHandle']
    for p in s['props']:
        if p['type'] in HELD:
            sd=p.get('side') or ('left' if (p.get('attach') or '').startswith('left') else 'right' if (p.get('attach') or '').startswith('right') else '?')
            held[sd].add(p['type'])
        if p['type'] in BARS and 'bar-grasp' in rec.values(): held['left'].add(p['type']); held['right'].add(p['type'])
        if p['type'] in('band','cable'):
            for sd in handEnds(p):
                if sd=='?' and dside: sd=dside[0]
                held[sd].add(p['type'])
                if sd in dside: held[sd].add('dHandle')
    issues=[]
    for side in ('left','right'):
        r=rec.get(side,''); eq=held.get(side,set())|held.get('?',set())
        if side in gs: continue
        if eq & (HELD|BARS):
            issues.append(dict(sev=1,side=side,code='equip-open-hand',msg=f"{'左' if side=='left' else '右'}手持 {'/'.join(sorted(eq)) or '器械'}（配方 {r}），V5 普通张开手（未开 hubGraspHands/grip）"))
        elif eq & {'band','cable'}:
            issues.append(dict(sev=2,side=side,code='band-open-hand',msg=f"{'左' if side=='left' else '右'}手拉 {'/'.join(sorted(eq))}（配方 {r}），V5 普通张开手"))
        elif r in('dumbbell-grasp','bar-grasp','fixed-grasp'):
            issues.append(dict(sev=3,side=side,code='recipe-grasp-noprop',msg=f"{'左' if side=='left' else '右'}手配方 {r}，但 spec 无手持器械（可能只是配方标签）"))
    gb=[h for h in hits if h[0]=='grasp']
    body=[h for h in gb if not re.search(EQUIP+'|拳|交扣|扣把',h[1])]
    eqt=[h for h in hits if h[0]=='grasp_eq']
    fist=sorted({h[1] for h in hits if h[0]=='fist'}); clasp=sorted({h[1] for h in hits if h[0]=='clasp'})
    if fist and not gs: issues.append(dict(sev=2,code='text-fist',msg='文字要握拳：'+'；'.join(fist)+' — V5 手模无手指骨，只能是张开手（需看图）'))
    if clasp and not gs: issues.append(dict(sev=2,code='text-clasp',msg='文字要两手互扣/环抱：'+'；'.join(clasp)+' — V5 张开手，查两手接触/穿模'))
    if body: issues.append(dict(sev=2 if gs else 1,code='text-grasp-body',msg='文字要抓/握身体：'+'；'.join(sorted({h[1] for h in body}))+(' — V5 开了抓握手 '+','.join(sorted(gs)) if gs else ' — V5 两手都是普通张开手')))
    if eqt and not held and not gs:
        issues.append(dict(sev=2,code='text-grasp-equip-noprop',msg='文字要抓/握/拉器械：'+'；'.join(sorted({h[1] for h in eqt}))+' — spec 无对应手持道具，V5 张开手'))
    sup=sorted({h[1] for h in hits if h[0]=='support'})
    rows.append(dict(id=i,name=a['name'],recipeHands=rec,v5Grasp=sorted(gs),held={k:sorted(v) for k,v in held.items()},issues=issues,support=sup,
                     graspText=sorted({h[1] for h in gb}),en=sorted({x[0].lower() for x in en}),texts=texts))
json.dump(rows,open(f'{W}/data/static-A.json','w'),ensure_ascii=False,indent=1)
SEV={1:'严重',2:'明显',3:'提示'}
L=['# A 类静态排查（不渲染，r2-v23 285 个动作）','',
 '方法：spec 在 node 里求值取 v5（grip / hubGraspHands）与道具（哑铃/壶铃/D 把手/杠/双杠/平行杆/吊环/弹力带或拉索挂在手上）；文字取名称、目的、动作要点（中英）和 Flare 计划名称/口令/分段名；注意事项与常见错误不计（多为替代做法或错误示范）。V5 手是一整块张开手模，只有开了 v5.grip 或 v5.hubGraspHands 的那只手才是抓握手。','',
 '级别：器械（哑铃/杠类）却用张开手 = 严重；文字要抓/握身体部位而全是张开手 = 严重；弹力带/拉索手柄用张开手 = 明显；配方写 grasp 但没有手持道具 = 提示。','']
for sv in (1,2,3):
    rr=[(r,x) for r in rows for x in r['issues'] if x['sev']==sv]
    if sv==3:
        L+=[f'## 提示（配方写 fixed-grasp/bar-grasp 但那只手没有手持器械，{len({r["id"] for r,_ in rr})} 个动作，大多只是配方标签，不算问题）','', '、'.join(sorted({r['id'] for r,_ in rr})),'']; continue
    ids=sorted({r['id'] for r,_ in rr})
    L+=[f'## {SEV[sv]}（{len(ids)} 个动作）','','| 动作 | 名称 | 问题 |','|---|---|---|']
    for r,x in rr: L.append(f"| {r['id']} | {r['name']} | {x['msg']} |")
    L.append('')
L+=['## 已开抓握手的动作（对照）','']+[f"- {r['id']} {r['name']}：{','.join(r['v5Grasp'])}" for r in rows if r['v5Grasp']]
L+=['','## 只说「扶/按/撑/贴」的接触类（不要求抓握，进渲染查接触/穿模）','']
L+=[f"- {r['id']} {r['name']}：{'；'.join(r['support'][:6])}" for r in rows if r['support'] and not r['issues']]
open(f'{W}/FINDINGS-A-static.md','w').write('\n'.join(L)+'\n')
print({SEV[s]:len({r['id'] for r in rows for x in r['issues'] if x['sev']==s}) for s in (1,2,3)}, 'support-only',sum(1 for r in rows if r['support'] and not r['issues']))
