#!/usr/bin/env python3
"""fitness-b12-hark: writes tools/fitness-b12-hark/actions.json (the plan gen-recipes.py reads)."""
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = ['drill-anim/specs/_fb3h-body.mjs', 'drill-anim/specs/_home-armfix-r1.mjs', 'drill-anim/specs/_fb11h-raise.mjs', 'drill-anim/specs/_fb12h.mjs']
stand = lambda T: [{'bone': 'rightFoot', 'hub': 'rightAnkle', 'when': [[0, T]], 'label': 'stand-R'}, {'bone': 'leftFoot', 'hub': 'leftAnkle', 'when': [[0, T]], 'label': 'stand-L'}]
kpins = lambda T: [{'bone': 'leftFoot', 'hub': 'leftToe', 'when': [[0, T]], 'label': 'instep-L'}, {'bone': 'rightFoot', 'hub': 'rightToe', 'when': [[0, T]], 'label': 'instep-R'},
  {'bone': 'leftShin', 'hub': 'leftKnee', 'when': [[0, T]], 'label': 'knee-L'}, {'bone': 'rightShin', 'hub': 'rightKnee', 'when': [[0, T]], 'label': 'knee-R'}]
V = lambda cam: 'cam:%s;front:0,0.1,1;side:-1,0.12,0.02;top:0.2,1,0.6' % cam
A = [
 dict(id='h-db-sumo-deadlift', nameZh='哑铃相扑硬拉', nameEn='Dumbbell Sumo Deadlift',
  item='哑铃相扑硬拉（一只哑铃）',
  plans='宽站距、脚尖外开约 22°；双手掌心相对夹住一只竖直哑铃的上端，直臂垂在两腿之间；屈髋后坐、屈膝（膝对脚尖），背部平直，哑铃下放到小腿中段，停 0.4 s，站起到直立；头颈与躯干一线；一次 4 s，2 次 8 s，首尾帧相同',
  camera={'dir': [-1, 0.15, 0.6], 'fit': ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], 'pad': 0.14, 'k': 1.0, 'at': 2.1},
  pen='handL:thighL,handR:thighR', T=8, frames=[0, 30, 63, 239],
  labels=['start: standing tall, dumbbell hanging', 'halfway down', 'bottom: dumbbell at mid-shin', 'last frame = first frame'],
  cam='-1,0.15,0.6', related='h-db-rdl'),
 dict(id='h-db-lateral-lunge', nameZh='高脚杯持铃侧弓步', nameEn='Goblet Dumbbell Lateral Lunge',
  item='高脚杯持铃侧弓步（一只哑铃）',
  plans='站直，双手掌心向上托住一只竖直哑铃的上端放在胸前（高脚杯握法），肘朝下；右脚向右侧跨一大步，屈右膝、臀部向后坐，左腿伸直，停 0.5 s，蹬回站直、收脚；再换左侧；躯干挺直，头颈中立；一侧 4 s，左右一轮 8 s，首尾帧相同',
  camera={'dir': [0.3, 0.15, 1], 'fit': ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], 'pad': 0.14, 'k': 1.0, 'at': 2.2},
  pen='handL:torso,handR:torso', T=8, frames=[0, 66, 186, 239],
  labels=['start: standing, goblet hold', 'hold: right lateral lunge', 'hold: left lateral lunge', 'last frame = first frame'],
  cam='0.3,0.15,1', related='h-lateral-step-lunge',
  pins=[{'bone': 'rightFoot', 'hub': 'rightAnkle', 'when': [[0, 0.3], [1.0, 3.3], [3.9, 8]], 'label': 'foot-R'},
        {'bone': 'leftFoot', 'hub': 'leftAnkle', 'when': [[0, 4.3], [5.0, 7.3], [7.9, 8]], 'label': 'foot-L'}]),
]
out = []
for a in A:
    out.append({'hands': {'left': 'native', 'right': 'native'}, 'exerciseMat': a.get('mat', False), 'cameraScale': a.get('cs', 1.2), 'gap': '', 'pen': a['pen'], 'deps': D + a.get('deps', []),
      'id': a['id'], 'nameZh': a['nameZh'], 'nameEn': a['nameEn'], 'item': a['item'], 'plans': a['plans'], 'spec': 'drill-anim/specs/%s.js' % a['id'],
      'camera': a['camera'], 'checks': {'pins': a.get('pins') or stand(a['T']), 'allowContact': a.get('allow', [])}, 'sheetFrames': a['frames'], 'sheetLabels': a['labels'],
      'sheetViews': a.get('views') or V(a['cam']), 'related': a['related'], 'status': 'draft'})
p = os.path.join(ROOT, 'tools/fitness-b12-hark/actions.json')
old = {x['id']: x for x in json.load(open(p))['actions']} if os.path.exists(p) else {}
for x in out:
    if x['id'] in old: x['status'] = old[x['id']]['status']
plan = {'format': 'pose-hub-action-plan@1', 'base': 'origin/main 9f22b132',
  'brief': '健身动作 fitness-b12（Hark 分支 qua/fitness-b12-hark，mhgd 2026-12-04）：高脚杯持铃侧弓步、哑铃相扑硬拉、单臂哑铃地板卧推、反向桌面抬髋；只出沙箱预览拼图，mp4 交渲染机',
  'status': 'sandbox-preview', 'actions': out}
json.dump(plan, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2); open(p, 'a').write('\n')
print(len(out))
