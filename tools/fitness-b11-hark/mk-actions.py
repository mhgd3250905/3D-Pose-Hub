#!/usr/bin/env python3
"""fitness-b11-hark: writes tools/fitness-b11-hark/actions.json (the plan gen-recipes.py reads)."""
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = ['drill-anim/specs/_fb3h-body.mjs', 'drill-anim/specs/_home-armfix-r1.mjs', 'drill-anim/specs/_fb11h-raise.mjs']
stand = lambda T: [{'bone': 'rightFoot', 'hub': 'rightAnkle', 'when': [[0, T]], 'label': 'stand-R'}, {'bone': 'leftFoot', 'hub': 'leftAnkle', 'when': [[0, T]], 'label': 'stand-L'}]
kpins = lambda T: [{'bone': 'leftFoot', 'hub': 'leftToe', 'when': [[0, T]], 'label': 'instep-L'}, {'bone': 'rightFoot', 'hub': 'rightToe', 'when': [[0, T]], 'label': 'instep-R'},
  {'bone': 'leftShin', 'hub': 'leftKnee', 'when': [[0, T]], 'label': 'knee-L'}, {'bone': 'rightShin', 'hub': 'rightKnee', 'when': [[0, T]], 'label': 'knee-R'}]
V = lambda cam: 'cam:%s;front:0,0.1,1;side:-1,0.12,0.02;top:0.2,1,0.6' % cam
A = [
 dict(id='h-db-horse-stance-lateral-raise', nameZh='马步双哑铃侧平举', nameEn='Horse Stance Dumbbell Lateral Raise',
  item='马步双哑铃侧平举（双手各一只轻哑铃）',
  plans='宽马步停住（同 b10 h-horse-stance-punch 的马步：双脚约两倍肩宽、脚尖略外开、膝对脚尖、上身直立）；双手各握一只哑铃垂于体侧稍前方，掌心向内；双臂伸直（肘微屈）向两侧举到肩高，停 0.5 s，慢慢放下；马步、髋和躯干不动，头颈中立；一次 4 s，2 次 8 s，首尾帧相同；手臂与握法照 h-db-lateral（v5.grip 右手 + v5.grip2 左手）',
  camera={'dir': [-0.3, 0.12, 1], 'fit': ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], 'pad': 0.14, 'k': 1.0, 'at': 1.8},
  pen='handL:thighL,handR:thighR,handL:torso,handR:torso', T=8, frames=[0, 54, 63, 239],
  labels=['start: horse stance, dumbbells hanging', 'hold: arms level at shoulder height', 'hold (later)', 'last frame = first frame'],
  cam='-0.3,0.12,1', related='h-db-lateral'),
 dict(id='h-db-standing-alternating-front-raise', nameZh='站姿哑铃交替前平举', nameEn='Standing Alternating Dumbbell Front Raise',
  item='站姿哑铃交替前平举（双手各一只轻哑铃）',
  plans='站直，双脚与髋同宽，双手各握一只哑铃放在大腿前，掌心朝后；右臂伸直（肘微屈）向前举到肩高，停 0.5 s，慢慢放下；再换左臂；躯干不晃，头颈中立；一侧 4 s，左右一轮 8 s，首尾帧相同；底座 h-db-front-raise，双手 v5.grip + v5.grip2',
  camera={'dir': [-1, 0.12, 0.55], 'fit': ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], 'pad': 0.14, 'k': 1.0, 'at': 1.8},
  pen='handL:thighL,handR:thighR,handL:torso,handR:torso', T=8, frames=[0, 54, 174, 239],
  labels=['start: dumbbells in front of the thighs', 'right arm level at shoulder height', 'left arm level at shoulder height', 'last frame = first frame'],
  cam='-1,0.12,0.55', related='h-db-front-raise'),
 dict(id='h-horse-stance-twist-reach', nameZh='马步前平举转体', nameEn='Horse Stance Twist Reach',
  item='马步前平举转体（无器械）',
  plans='宽马步停住（同 b10 h-horse-stance-punch）；双臂伸直前平举到肩高，掌心相对；胸段向右转约 35°（骨盆、膝、脚不动），手臂随胸转，停 1 s，回正；再向左转停 1 s 回正；头随胸转（颈中立）；一侧约 5.33 s，左右一轮约 10.7 s（320 帧），首尾帧相同',
  camera={'dir': [-0.3, 0.6, 1], 'fit': ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], 'pad': 0.14, 'k': 1.0, 'at': 2.5},
  pen='handL:torso,handR:torso', T=10.667, frames=[0, 75, 235, 319],
  labels=['start: arms level in front', 'hold: chest turned right ~35 deg', 'hold: chest turned left ~35 deg', 'last frame = first frame'],
  cam='-0.3,0.6,1', related='h-horse-stance-punch'),
 dict(id='h-split-stance-overhead-reach', nameZh='分腿站双臂上举', nameEn='Split Stance Overhead Reach',
  item='分腿站双臂上举（无器械）',
  plans='前后分腿站（同 h-split-stance-single-arm-band-row 的站姿），后脚跟抬起、前脚全掌；双臂垂于体侧，伸直从前方举过头顶，停 1 s，放下；肋骨不外翻、不塌腰；一侧两次后换腿（踏步换前后脚）再做两次；首尾帧相同',
  camera={'dir': [-1, 0.15, 0.45], 'fit': ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], 'pad': 0.14, 'k': 1.0, 'at': 1.5},
  pen='handL:head,handR:head', T=10.667, frames=[0, 45, 200, 319],
  labels=['start: split stance, arms down', 'hold: arms overhead', 'other leg forward, arms overhead', 'last frame = first frame'],
  cam='-1,0.15,0.45', related='h-split-stance-single-arm-band-row',
  pins=[{'bone': 'rightFoot', 'hub': 'rightAnkle', 'when': [[0, 3.8]], 'label': 'back-R'}, {'bone': 'rightFoot', 'hub': 'rightAnkle', 'when': [[4.45, 9.133]], 'label': 'front-R'},
        {'bone': 'leftFoot', 'hub': 'leftAnkle', 'when': [[0, 4.45]], 'label': 'front-L'}, {'bone': 'leftFoot', 'hub': 'leftAnkle', 'when': [[5.1, 9.133]], 'label': 'back-L'},
        {'bone': 'leftFoot', 'hub': 'leftAnkle', 'when': [[10.433, 10.667]], 'label': 'front-L2'}]),
 dict(id='h-tall-kneeling-overhead-reach', nameZh='跪立双臂上举', nameEn='Tall-Kneeling Overhead Reach',
  item='跪立双臂上举（瑜伽垫，无器械）',
  plans='瑜伽垫上跪立（同 fitness-b2 h-tall-kneeling-hip-hinge 的跪立：膝与髋同宽、小腿与脚背贴垫、脚尖朝后），夹臀、骨盆中立、上身直立；双臂伸直从体侧经前平举（停 0.3 s）继续上举过头顶，停 1 s，慢慢放下；肋骨不外翻、不塌腰，头颈中立；双膝 / 小腿 / 脚背全程贴垫不动；一次 5 s，2 次 10 s（300 帧），首尾帧相同',
  camera={'dir': [0.55, 0.15, 1], 'fit': ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], 'pad': 0.14, 'k': 1.0, 'at': 2.9},
  pen='handL:head,handR:head', T=10, frames=[0, 43, 87, 299], mat=True, cs=1.0,
  labels=['start: tall kneeling, arms down', 'pause: arms level in front', 'hold: arms overhead', 'last frame = first frame'],
  cam='0.55,0.15,1', views='cam:0.55,0.15,1;front:1,0.1,0;side:0.02,0.12,1;top:0.6,1,0.3', related='h-tall-kneeling-hip-hinge',
  pins=kpins(10), allow=['thighL|shinL', 'thighR|shinR'], deps=['drill-anim/lib/neck-relief-floor-r1.mjs']),
 dict(id='h-half-kneeling-overhead-reach', nameZh='半跪双臂上举', nameEn='Half-Kneeling Overhead Reach',
  item='半跪双臂上举（瑜伽垫，无器械）',
  plans='瑜伽垫上半跪（同 s-kneel-hipflex 的半跪：后膝、小腿、脚背贴垫，前脚全掌着地、前膝约 90°），骨盆后倾、夹臀，上身直立；双臂伸直从前方举过头顶，停 1 s，慢慢放下；肋骨不外翻、不塌腰，头颈中立；然后经跪立换腿（前脚退回跪下，另一侧膝抬起、脚向前踩住）再做一次；一侧约 5.33 s，左右一轮约 10.7 s（320 帧），首尾帧相同',
  camera={'dir': [0.35, 0.15, 1], 'fit': ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], 'pad': 0.14, 'k': 1.0, 'at': 2.0},
  pen='handL:head,handR:head', T=10.667, frames=[60, 135, 220, 319], mat=True, cs=1.0,
  labels=['hold: arms overhead (left knee down)', 'switch: tall kneeling', 'hold: arms overhead (right knee down)', 'last frame = first frame'],
  cam='0.35,0.15,1', views='cam:0.35,0.15,1;front:1,0.1,0;side:0.02,0.12,1;top:0.6,1,0.3', related='s-kneel-hipflex',
  pins=[{'bone': 'leftShin', 'hub': 'leftKnee', 'when': [[0, 4.5], [9.833, 10.667]], 'label': 'knee-L'}, {'bone': 'leftFoot', 'hub': 'leftToe', 'when': [[0, 4.5], [9.833, 10.667]], 'label': 'instep-L'},
        {'bone': 'rightShin', 'hub': 'rightKnee', 'when': [[4.5, 9.833]], 'label': 'knee-R'}, {'bone': 'rightFoot', 'hub': 'rightToe', 'when': [[4.5, 9.833]], 'label': 'instep-R'},
        {'bone': 'rightFoot', 'hub': 'rightAnkle', 'when': [[0, 3.8], [10.533, 10.667]], 'label': 'front-R'}, {'bone': 'leftFoot', 'hub': 'leftAnkle', 'when': [[5.2, 9.133]], 'label': 'front-L'}],
  allow=['thighL|shinL', 'thighR|shinR'], deps=['drill-anim/lib/neck-relief-floor-r1.mjs']),
]
out = []
for a in A:
    out.append({'hands': {'left': 'native', 'right': 'native'}, 'exerciseMat': a.get('mat', False), 'cameraScale': a.get('cs', 1.2), 'gap': '', 'pen': a['pen'], 'deps': D + a.get('deps', []),
      'id': a['id'], 'nameZh': a['nameZh'], 'nameEn': a['nameEn'], 'item': a['item'], 'plans': a['plans'], 'spec': 'drill-anim/specs/%s.js' % a['id'],
      'camera': a['camera'], 'checks': {'pins': a.get('pins') or stand(a['T']), 'allowContact': a.get('allow', [])}, 'sheetFrames': a['frames'], 'sheetLabels': a['labels'],
      'sheetViews': a.get('views') or V(a['cam']), 'related': a['related'], 'status': 'draft'})
p = os.path.join(ROOT, 'tools/fitness-b11-hark/actions.json')
old = {x['id']: x for x in json.load(open(p))['actions']} if os.path.exists(p) else {}
for x in out:
    if x['id'] in old: x['status'] = old[x['id']]['status']
plan = {'format': 'pose-hub-action-plan@1', 'base': 'origin/qua/fitness-b10-hark 5ab49833',
  'brief': '健身动作 fitness-b11（Hark 分支 qua/fitness-b11-hark，mhgd 2026-12-04）：马步双哑铃侧平举、站姿哑铃交替前平举、马步前平举转体、分腿站双臂上举（余量：跪立双臂上举、半跪双臂上举）；只出沙箱预览拼图，mp4 交渲染机',
  'status': 'sandbox-preview', 'actions': out}
json.dump(plan, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2); open(p, 'a').write('\n')
print(len(out))
