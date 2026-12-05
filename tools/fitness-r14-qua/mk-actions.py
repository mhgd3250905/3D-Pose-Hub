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
 dict(id='h-wall-hspu-negative', nameZh='靠墙倒立屈臂下放', nameEn='Wall Handstand Push-Up Negative',
  item='靠墙倒立屈臂下放（面墙倒立，瑜伽垫 + 墙）',
  plans='面墙倒立（同 t-wall-handstand-hold：双手与肩同宽、掌根离墙约 22 cm、手指朝房间、手臂伸直、脚尖贴墙）；慢慢屈肘（肘向两侧略向后），身体下放到头接近垫面（头略在双手前方靠墙一侧，成三角），底部短停；之后回到顶端作为复位示意（真实做法：屈膝下墙、重新上墙）；10 s 一轮（1 s 顶端、4 s 下放、0.6 s 底部、3.2 s 回顶、1.2 s 顶端），首尾帧相同',
  camera={'dir': [1, 0.12, 0.35], 'fit': ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder'], 'pad': 0.12, 'k': 1.0, 'at': 5.3},
  pen='handL:head,handR:head', T=10, frames=[0, 90, 159, 299], mat=True, cs=1.15, handsMode='support',
  labels=['top: chest-to-wall handstand, arms straight', 'lowering', 'bottom: head just above the mat', 'last frame = first frame'],
  cam='1,0.12,0.35', views='cam:1,0.12,0.35;front:0.02,0.1,1;side:1,0.05,0.02;top:0.3,1,0.3', related='t-wall-handstand-hold',
  pins=[{'bone': 'leftHand', 'hub': 'leftPalm', 'when': [[0, 10]], 'label': 'hand-L'}, {'bone': 'rightHand', 'hub': 'rightPalm', 'when': [[0, 10]], 'label': 'hand-R'}],
  deps=['drill-anim/specs/t-wall-handstand-hold.js', 'drill-anim/lib/ss-geo.mjs']),
 dict(id='h-db-bent-over-row', nameZh='双哑铃俯身划船', nameEn='Bent-Over Dumbbell Row',
  item='双哑铃俯身划船（双手各一只哑铃；12-04 b8 V5 肘夹 0.752 跳过，r14 重试）',
  plans='双脚与髋同宽，膝盖微屈，屈髋俯身到躯干约前倾 45°，背部平直，头颈与躯干成一线；双手各握一只哑铃，手臂在肩下自然伸直；(1) 把两只哑铃拉向下肋，肘部贴近身体向后走 (2) 顶端停 0.4 s (3) 下放到手臂伸直；躯干、髋、膝全程不动；一次 5 s，循环 2 次 10 s；身体与手臂路径同 qua/fitness-b8-hark @c0978b01，r14 打开 hub elbowTwist 补偿（CAL.ETW，h-band-bent-over-row 同法）；哑铃沿用 b5–b8 双手握铃做法',
  camera={'dir': [-0.85, 0.15, 0.5], 'fit': ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], 'pad': 0.14, 'k': 1.0, 'at': 2.0},
  pen='handL:head,handR:head', T=10, frames=[0, 39, 60, 99],
  labels=['start: hinged 45 deg, arms straight', 'pulling: elbows back along the body', 'top hold: dumbbells by the lower ribs', 'lowering'],
  cam='-0.85,0.15,0.5', views='cam:-0.85,0.15,0.5;front:0,0.1,1;side:-1,0.12,0.02;hand:-0.6,0.35,0.75:0,1,0:rightHand,0.17', related='h-db-row',
  spec='drill-anim/specs/h-db-bent-over-row-r2.js', deps=['drill-anim/specs/h-db-bent-over-row.js']),
 dict(id='h-db-squat-press', nameZh='哑铃深蹲推举', nameEn='Dumbbell Squat to Press',
  item='哑铃深蹲推举（两只轻哑铃；12-04 b7 架肩位 V5 肘夹 0.754 跳过，r14 重试）',
  plans='双脚约与肩同宽、脚尖略外开，双手各握一只哑铃架在肩前、掌心相对；(1) 下蹲到大腿约水平，脚跟踩实、膝对脚尖 (2) 站起到膝伸直 (3) 接着推举到手臂伸直、哑铃在肩正上方 (4) 放回肩前；不跳，头颈中立；一次 6 s，2 次 12 s；身体与手臂路径同 qua/fitness-b7-hark @2aa5343e 第 3 轮，r14 加 hub elbowTwist 补偿',
  camera={'dir': [-0.55, 0.12, 0.83], 'fit': ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], 'pad': 0.14, 'k': 1.0, 'at': 4.6},
  pen='handL:head,handR:head', T=12, frames=[0, 60, 105, 138],
  labels=['start: dumbbells racked, palms facing', 'bottom: thighs about parallel', 'standing, knees straight', 'pressed overhead'],
  cam='-0.55,0.12,0.83', views='cam:-0.55,0.12,0.83;front:0,0.1,1;side:-1,0.12,0.02;hand:-0.6,0.35,0.75:0,1,0:rightHand,0.17', related='h-squat'),
]
out = []
for a in A:
    out.append({'hands': {'left': a.get('handsMode', 'native'), 'right': a.get('handsMode', 'native')}, 'exerciseMat': a.get('mat', False), 'cameraScale': a.get('cs', 1.2), 'gap': a.get('gap', ''), 'pen': a['pen'], 'deps': D + a.get('deps', []),
      'id': a['id'], 'nameZh': a['nameZh'], 'nameEn': a['nameEn'], 'item': a['item'], 'plans': a['plans'], 'spec': a.get('spec', 'drill-anim/specs/%s.js' % a['id']),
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
