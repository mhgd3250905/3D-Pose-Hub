# [legacy-fix-r2 b1, 2026-11-23] Crotch regression table: crotchfix-v5-r2 off vs on over the live library (285 actions, mesh only).
#   python3 summarize.py <regress.json> <actions285.tsv> <out.csv> <out.md> [applied.json]
# applied.json (2026-11-23, optional): per-action decisions taken after the regression (patch off / seat-edge variant with its rerun row /
# accepted within threshold). The r2 columns stay as measured; applied/a* columns give what the renderer now uses and the verdict follows it.
# Input: regress.py output (one row per action, max over frames sampled every 10th frame). Output: CSV (every action, in library order;
# actions not yet dumped are listed as pending) + Markdown (thresholds, the WORSE list, the WATCH list, progress).
#
# "WORSE" (变差) thresholds, any one is enough. Scale: a 1080 master frames the whole 1.8 m body in ~900 px, so 1 px ~ 2 mm.
#   bumpOn - bumpOff > 3.0 mm   the regional crotch bump (the thing the patch removes) got bigger by more than 1.5 px; below that the
#                               difference is not visible in a master and is within the bump measure's own spread (4 cm neighbourhood mean)
#   lapIncMm > 3.0 mm           a patched vertex sticks out of its one-ring by 3 mm more than before = a new spike/dent > 1.5 px.
#                               The first 20 actions measured 0.0-2.2 mm (smooth weight blend), so 3 mm is clear of that spread
#   floorNewMm > 2.0 mm         patched vertices go deeper into the floor/mat than before by > 2 mm (1 px): new floor clipping
# "WATCH" (待看, needs a crotch close-up, not counted as worse):
#   foldNew >= 20               in some sampled frame the patched region has >= 20 more sharp face pairs (normals > ~107 deg apart,
#                               legacy-fix-r1 b2 folds.py rule) than without the patch. A proxy only: r1 (CHANGES.md 第 2 批) saw s-9090 go
#                               130 -> 200 with no crease visible in the close-ups, and in the first 20 actions a crease that merely moved
#                               gave 0-14; so >= 20 asks for a look but does not by itself mean worse
#   bump +1.5..3 mm, lapInc 2..3 mm
# Also listed (not a regression): actions still >= 28 mm with the patch on (the r1 crotch.bump threshold, tools/legacy-fix-r1/CHANGES.md).
# Joint/bone change is 0 by construction (weights only).
import csv, json, sys
TH = dict(bump=3.0, lap=3.0, floor=2.0)
R1_BUMP = 28.0   # r1 crotch.bump threshold (audit.mjs / analyze.py CROTCH_BUMP)
WT = dict(bump=1.5, lap=2.0, fold=20)
COLS = ['id', 'recipe', 'status', 'verdict', 'reasons', 'bumpOffMm', 'bumpOnMm', 'bumpDeltaMm', 'fBumpOff', 'fBumpOn', 'maxDeltaMm', 'lapIncMm', 'fLap',
        'foldsOffMax', 'foldsOnMax', 'foldNew', 'fFold', 'floorNewMm', 'minYOffMm', 'minYOnMm', 'frames', 'stride', 'applied', 'aBumpOnMm', 'aBumpDeltaMm', 'aLapIncMm', 'aFoldNew', 'aFloorNewMm', 'decision']

def judge(r):
    d = r['bumpOn'] - r['bumpOff']; bad, watch = [], []
    if d > TH['bump']: bad.append(f'bump +{d:.1f}mm')
    elif d > WT['bump']: watch.append(f'bump +{d:.1f}mm')
    if r['lapIncMm'] > TH['lap']: bad.append(f'spike {r["lapIncMm"]}mm')
    elif r['lapIncMm'] > WT['lap']: watch.append(f'spike {r["lapIncMm"]}mm')
    if r['foldNew'] >= WT['fold']: watch.append(f'+{r["foldNew"]} fold pairs @f{r["fFold"]}')
    if r['floorNewMm'] > TH['floor']: bad.append(f'floor +{r["floorNewMm"]}mm')
    return ('worse' if bad else 'watch' if watch else 'ok'), bad + watch, d

def main():
    rj, lst, oc, om = sys.argv[1:5]; AP = json.load(open(sys.argv[5]))['ids'] if len(sys.argv) > 5 else {}
    R = json.load(open(rj)); acts = [l.split('\t')[:2] for l in open(lst, encoding='utf8').read().splitlines() if l.strip()]
    rows = []
    for aid, rec in acts:
        r = R.get(aid)
        if not r: rows.append(dict(id=aid, recipe=rec, status='pending')); continue
        v, why, d = judge(r)
        rows.append(dict(id=aid, recipe=rec, status='done', verdict=v, reasons='; '.join(why), bumpOffMm=r['bumpOff'], bumpOnMm=r['bumpOn'], bumpDeltaMm=round(d, 1),
                         fBumpOff=r['fOff'], fBumpOn=r['fOn'], maxDeltaMm=r['maxDeltaMm'], lapIncMm=r['lapIncMm'], fLap=r['fLap'], foldsOffMax=r['foldsOff'],
                         foldsOnMax=r['foldsOn'], foldNew=r['foldNew'], fFold=r['fFold'], floorNewMm=r['floorNewMm'], minYOffMm=r['minYOffMm'], minYOnMm=r['minYOnMm'],
                         frames=r['frames'], stride=r['stride']))
        ap = AP.get(aid)
        if ap:
            x = rows[-1]; x['applied'] = ap.get('applied', 'r2'); x['decision'] = ap.get('note') or ap.get('accept', '')
            a = dict(r, bumpOn=r['bumpOff'], lapIncMm=0.0, foldNew=0, floorNewMm=0.0) if x['applied'] == 'off' else ap.get('row', r)
            av, awhy, ad = judge(a)
            x.update(aBumpOnMm=a['bumpOn'], aBumpDeltaMm=round(ad, 1), aLapIncMm=a['lapIncMm'], aFoldNew=a['foldNew'], aFloorNewMm=a['floorNewMm'])
            x['verdict'] = ('fixed' if v == 'worse' and av != 'worse' else av) if 'applied' in ap else ('accepted' if av == 'watch' and all(('fold' not in w) for w in awhy) else av)
    with open(oc, 'w', newline='', encoding='utf8') as f:
        w = csv.DictWriter(f, COLS, lineterminator='\n'); w.writeheader(); [w.writerow({k: x.get(k, '') for k in COLS}) for x in rows]
    done = [x for x in rows if x['status'] == 'done']; worse = [x for x in done if x['verdict'] == 'worse']; watch = [x for x in done if x['verdict'] == 'watch']
    better = [x for x in done if x['bumpDeltaMm'] < -TH['bump']]
    nfix = sum(1 for x in done if x['verdict'] == 'fixed'); nacc = sum(1 for x in done if x['verdict'] == 'accepted')
    L = ['# V5 裆部补丁 crotchfix-v5-r2 全库回归（关 vs 开，只算网格）', '',
         f'- 进度：**{len(done)}/{len(rows)}** 个动作已算' + ('（全部完成）' if len(done) == len(rows) else f'（还差 {len(rows) - len(done)} 个，导出未完成；pending 行见 CSV）'),
         f'- 变差 **{len(worse)}** 个（另有已处理 {nfix} 个，见「已处理」），待看 {len(watch)} 个（另有阈值内收下 {nacc} 个），鼓包明显变小（> {TH["bump"]} mm）{len(better)} 个',
         '- 数据：每动作每 10 帧取一帧（dump-bones.mjs），同一组骨骼矩阵分别用原权重和 r2 补丁权重蒙皮（regress.py），所以关节/骨骼变化恒为 0。',
         '- 明细：`tools/legacy-fix-r2/crotch-regression.csv`；脚本：`tools/legacy-fix-r2/crotch/{dump-bones.mjs,regress.py,summarize.py}`', '',
         '## 「变差」判定阈值（任一条成立即算变差）', '',
         '尺度：1080 母版全身约 900 px 对 1.8 m，1 px ≈ 2 mm。', '',
         '| 指标 | 阈值 | 理由 |', '|---|---|---|',
         f'| 鼓包增量 bumpOn − bumpOff（r1 crotch.bump 度量，最坏帧） | > {TH["bump"]} mm | 补丁要消的就是鼓包；增大超过 1.5 px 才在母版上看得出，也超出该指标本身（4 cm 邻域均值）的波动 |',
         f'| 尖刺 lapIncMm（补丁顶点一环 Laplacian 增量） | > {TH["lap"]} mm | 新出现 >1.5 px 的尖刺/凹坑；前 20 个动作实测 0.0–2.2 mm（权重平滑过渡），3 mm 与之拉开 |',
         f'| 入地 floorNewMm | > {TH["floor"]} mm | 补丁顶点比不开时多穿进地面/垫子 >1 px |', '',
         '## 「待看」（不算变差，建议看裆部特写）', '',
         f'- 新折面 foldNew ≥ {WT["fold"]}：某帧补丁区锐角面对（法线夹角 >~107°，r1 b2 folds.py 规则）比不开多 ≥{WT["fold"]}。这是代理指标：r1 第 2 批 s-9090 计数 130→200，特写里看不出折痕；前 20 个动作折痕只挪位置时为 0–14。所以 ≥{WT["fold"]} 只要求看图，不单独判变差。',
         f'- 鼓包 +{WT["bump"]}–{TH["bump"]} mm、尖刺 {WT["lap"]}–{TH["lap"]} mm。', '',
         '## 变差动作', '']
    hdr = ['| 动作 | 原因 | 鼓包 关→开 mm | 尖刺 mm | 新折痕 | 入地 mm |', '|---|---|---|---|---|---|']
    fmt = lambda x: f'| {x["id"]} | {x["reasons"]} | {x["bumpOffMm"]} → {x["bumpOnMm"]} | {x["lapIncMm"]} | {x["foldNew"]} | {x["floorNewMm"]} |'
    L += (hdr + [fmt(x) for x in worse]) if worse else ['（无）']
    fixed = [x for x in done if x['verdict'] == 'fixed']; acc = [x for x in done if x['verdict'] == 'accepted']
    L += ['', '## 已处理（2026-11-23 hark-sk 定法；`tools/legacy-fix-r2/crotch/applied.json`）', '',
          '| 动作 | 现用补丁 | r2 时 鼓包 关→开 / 尖刺 / 新折痕 / 入地 | 现在 鼓包 关→开 / 尖刺 / 新折痕 / 入地 | 处理 |', '|---|---|---|---|---|']
    L += [f'| {x["id"]} | {x["applied"]} | {x["bumpOffMm"]}→{x["bumpOnMm"]} / {x["lapIncMm"]} / {x["foldNew"]} / {x["floorNewMm"]} | {x["bumpOffMm"]}→{x["aBumpOnMm"]} / {x["aLapIncMm"]} / {x["aFoldNew"]} / {x["aFloorNewMm"]} | {x["decision"]} |' for x in fixed]
    L += ['', '收下（阈值内，不改）：' + '；'.join(f'{x["id"]}（{x["decision"]}）' for x in acc)]
    L += ['', '## 待看', ''] + ((hdr + [fmt(x) for x in watch]) if watch else ['（无）'])
    hi = [x for x in done if x['bumpOnMm'] >= R1_BUMP]
    L += ['', f'## 开补丁后鼓包仍 ≥ {R1_BUMP:g} mm（r1 crotch.bump 阈值；不算变差，只是没修到阈值下）', '']
    L += ['、'.join(f"{x['id']} {x['bumpOffMm']}→{x['bumpOnMm']}" for x in hi) if hi else '（无）']
    if len(done) < len(rows): L += ['', '## 未完成', '', '、'.join(x['id'] for x in rows if x['status'] == 'pending')]
    open(om, 'w', encoding='utf8').write('\n'.join(L) + '\n')
    print(json.dumps(dict(done=len(done), total=len(rows), worse=[x['id'] for x in worse], watch=[x['id'] for x in watch], stillOver28=[x['id'] for x in done if x['bumpOnMm'] >= R1_BUMP])))

if __name__ == '__main__': main()
