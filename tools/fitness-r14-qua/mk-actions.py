#!/usr/bin/env python3
"""fitness-r14 (qua, 2026-12-06): writes tools/fitness-r14-qua/actions.json (the plan gen-recipes.py / check.mjs / sheet.py read).
   Same shape as tools/fitness-b12-hark/mk-actions.py (qua/fitness-b12-hark)."""
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = ['drill-anim/specs/_fb3h-body.mjs', 'drill-anim/specs/_home-armfix-r1.mjs']
stand = lambda T: [{'bone': 'rightFoot', 'hub': 'rightAnkle', 'when': [[0, T]], 'label': 'stand-R'}, {'bone': 'leftFoot', 'hub': 'leftAnkle', 'when': [[0, T]], 'label': 'stand-L'}]
V = lambda cam: 'cam:%s;front:0,0.1,1;side:-1,0.12,0.02;top:0.2,1,0.6' % cam
A = [
 dict(id='h-triangle-stretch', nameZh='站姿三角式拉伸', nameEn='Standing Triangle Stretch',
  item='站姿三角式拉伸（徒手，单侧计时拉伸）',
  plans='宽站约 1.05 m，前脚（右）外转 90°、后脚内扣约 12°，两腿全程伸直（膝 176°）；双臂侧平举，上身向前脚一侧侧倾，前手落到小腿上段（膝下），另一臂伸直指天，两臂成一条竖线；保持后回到侧平举；10 s 一轮（0.6 s 静止、2.4 s 侧倾、4 s 保持、2.4 s 回正、0.6 s 静止），首尾帧相同；演示右侧，左侧为镜像',
  camera={'dir': [0, 0.12, 1], 'fit': ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftWrist', 'rightWrist'], 'pad': 0.14, 'k': 1.0, 'at': 5.0},
  pen='handR:shinR,handR:thighR,forearmR:thighR,forearmR:shinR', T=10, frames=[0, 54, 150, 299], gap='handR:shinR',
  labels=['start: wide stance, arms in a T', 'tipping over the front leg', 'hold: hand on the shin, top arm up', 'last frame = first frame'],
  cam='0,0.12,1', views='cam:0,0.12,1;side:-1,0.12,0.02;top:0.05,1,0.4;hand:-0.4,0.2,1:0,1,0:rightHand,0.18', related='o-stand-sidebend',
  deps=['drill-anim/specs/_fr14q.mjs'], cs=1.15),
]
out = []
for a in A:
    out.append({'hands': {'left': 'native', 'right': 'native'}, 'exerciseMat': a.get('mat', False), 'cameraScale': a.get('cs', 1.2), 'gap': a.get('gap', ''), 'pen': a['pen'], 'deps': D + a.get('deps', []),
      'id': a['id'], 'nameZh': a['nameZh'], 'nameEn': a['nameEn'], 'item': a['item'], 'plans': a['plans'], 'spec': 'drill-anim/specs/%s.js' % a['id'],
      'camera': a['camera'], 'checks': {'pins': a.get('pins') or stand(a['T']), 'allowContact': a.get('allow', [])}, 'sheetFrames': a['frames'], 'sheetLabels': a['labels'],
      'sheetViews': a.get('views') or V(a['cam']), 'related': a['related'], 'status': 'draft', **({'meshClip': a['meshClip']} if a.get('meshClip') else {})})
p = os.path.join(ROOT, 'tools/fitness-r14-qua/actions.json')
old = {x['id']: x for x in json.load(open(p))['actions']} if os.path.exists(p) else {}
for x in out:
    if x['id'] in old: x['status'] = old[x['id']]['status']
plan = {'format': 'pose-hub-action-plan@1', 'base': 'origin/qua/user-fix-r1 f6e6ace6',
  'brief': '健身动作库 r14 第一批 qua 线（分支 qua/fitness-r14，mhgd 2026-12-06 派单）：站姿三角式拉伸、靠墙倒立屈臂下放、双哑铃俯身划船（重试）、哑铃深蹲推举（重试）；沙箱预览（拼图 + 低清 mp4），成片交渲染机',
  'status': 'sandbox-preview', 'actions': out}
json.dump(plan, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2); open(p, 'a').write('\n')
print(len(out))
