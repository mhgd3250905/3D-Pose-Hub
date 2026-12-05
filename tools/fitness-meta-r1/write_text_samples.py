#!/usr/bin/env python3
"""One-off writer for the three fitness-meta-r1 sample texts (kept for the audit trail; the JSON files are the source)."""
import json
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]
TD = REPO / 'catalog/production/v3-text'
B = lambda zh, en: {'zh': zh, 'en': en}
C = lambda i, p, zh, en: {'id': f'cue{i}', 'primary': p, 'text': B(zh, en)}
SR = {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}
SV = 'catalog/voice-v2/script.json#common'
RS = 'ai-reviewed-r3-needs-user-review'

def write(d):
    (TD / f"{d['id']}.json").write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', 'utf-8')

write({
 'format': 'pose-hub-action-text@1', 'id': 'h-reverse-lunge-knee-drive', 'reviewStatus': RS,
 'sources': ['drill-anim/specs/h-reverse-lunge-knee-drive.js'],
 'name': B('后撤弓步接提膝', 'Reverse Lunge to Knee Drive'),
 'purpose': B('练大腿前面和屁股，蹲完还能单腿站得住', 'Builds your thighs and butt, then teaches you to stand tall on one leg.'),
 'cues': [
  C(1, True, '前脚跟踩实站起来，后腿顺势把膝盖抬到胯高', 'Push through your front heel to stand and drive the back knee up to hip height'),
  C(2, False, '往后退一大步，后膝停在离地一拳的地方，别砸地。', 'Take a big step back and stop your back knee a fist above the floor.'),
  C(3, False, '提膝时站着的那条腿完全伸直，整个脚掌贴地，别踮脚蹦。', 'At the top, the standing leg is fully straight and the whole foot stays down. No hopping.'),
  C(4, False, '右腿先往后退，左右两条腿都做完一遍记 1 次。', 'Right leg goes back first; once both legs have had a turn, that counts as one.'),
 ],
 'commonErrors': [
  B('提膝时支撑腿还弯着，或者脚跟踮起来', 'Standing leg still bent at the top, or the heel popping up.'),
  B('蹲下去时前膝往里倒，前脚跟离地', 'Front knee caving in and front heel lifting at the bottom.'),
 ],
 'cautions': [
  B('单腿站着晃得厉害时，后撤步迈小一点，或一只手扶椅背', 'If you wobble on one leg, take a shorter step back or hold a chair back.'),
  B('膝盖前面发紧时蹲浅一点，后膝不用贴近地面', "If the front of your knee feels tight, don't sink as low."),
 ],
 'tags': {'category': 'strength', 'activeMuscles': ['quadriceps', 'glutes'], 'synergistMuscles': ['hip-flexors', 'core', 'calves'],
          'equipment': [], 'position': 'standing', 'difficulty': 2},
 'unilateral': True, 'startingSide': 'right',
 'defaultDose': {'mode': 'reps', 'sets': 3, 'reps': 8, 'restSeconds': 60},
 'phases': {'start': B('往后撤步', 'Step back'), 'peak': B('站直提膝', 'Drive the knee'), 'end': B('落脚站好', 'Step down')},
 'training': {'kind': 'rep_alternate', 'leadSeconds': 1,
              'phases': [{'id': 'go', 'seconds': 2.2}, {'id': 'hold', 'seconds': 0.6}, {'id': 'back', 'seconds': 0.8}],
              'perSide': 'alternate', 'repUnit': 'left+right', 'source': 'real-tempo r3'},
 'review': {'r3': {
   'changes': [
    'fitness-meta-r1 样板（qua，2026-12-05）：Anti 草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写（名称保留）',
    '单侧轮流：unilateral true、startingSide right（spec 0–4 s 右腿后撤并提膝）、rep_alternate、repUnit left+right、剂量每侧 8 次',
    '节奏按真实带练：一侧一下 3.6 s（后撤蹲下再站起提膝 2.2 / 提膝顶点 0.6 / 落脚 0.8），不照动画 4 s；一左一右计 1 次 = 7.2 s',
    '肌群改用库内常用码 quadriceps/glutes/core；器械去掉 mat（站姿不需要垫子）；tags.scenes 移到 ai-tags',
    'voiceGuide 2 句要领 + p.last_rep，phaseCues none，before p.right_first',
   ],
   'flags': [
    'repSeconds 7.2（左右各一下算 1 次）；若批量口径要求「每次 3–4 s」指计数的一次而非一侧，需改成 perSide each-side-separately',
    'difficulty 2 只写在 v3-text 与 ai-tags（同值），未登记 candidates/index',
   ]}},
 'voiceGuide': {'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'reps', 'speechRate': SR, 'sharedVocabulary': SV,
  'repSeconds': 7.2, 'repUnit': 'left+right', 'phaseCues': 'none', 'count': {'key': 'n.{rep}', 'at': 'rep-end'},
  'reminders': [
   {'afterRep': 2, 'role': 'form', 'zh': '后膝停在离地一拳高，别砸地', 'en': 'Back knee stops a fist above the floor', 'from': ['cue2']},
   {'afterRep': 5, 'role': 'halfway', 'zh': '提膝那一刻，支撑腿伸直、脚掌贴地', 'en': 'Standing leg straight, whole foot on the floor', 'from': ['cue3', 'commonErrors[0]']},
   {'afterRep': 7, 'key': 'p.last_rep'}],
  'before': ['p.right_first'],
  'afterSet': {'moreSets': ['p.rest', 'sec.60'], 'allDone': ['p.nice']}},
})

write({
 'format': 'pose-hub-action-text@1', 'id': 'h-db-farmer-walk', 'reviewStatus': RS,
 'sources': ['drill-anim/specs/h-db-farmer-walk.js'],
 'name': B('双哑铃农夫行走', 'Dumbbell Farmer Walk (in Place)'),
 'purpose': B('练握力和上背，拎着重东西也能站得直、走得稳', 'Builds grip and upper back so you stay tall carrying something heavy.'),
 'cues': [
  C(1, True, '肩膀往后往下放，两只哑铃垂在身体两侧别晃', 'Shoulders back and down, dumbbells hanging still at your sides'),
  C(2, False, '原地小步走，每只脚抬起一拳高，踩回原来的位置。', 'March in place with short steps, each foot about a fist high, landing on the same spot.'),
  C(3, False, '上身像头顶有根绳往上拎，别往哪边歪。', "Stand tall like a string pulls your head up; don't lean to either side."),
 ],
 'commonErrors': [
  B('走起来身子左右晃，哑铃跟着甩', 'Rocking side to side so the dumbbells swing.'),
  B('身子往后靠，腰往后折', 'Leaning back and bending at the waist.'),
 ],
 'cautions': [
  B('手快握不住时先把哑铃放到地上，换轻一点的再走', 'If your grip gives out, set the dumbbells on the floor and go lighter.'),
  B('腰发酸时换轻哑铃，每组少走几秒', 'If your lower back gets sore, use lighter dumbbells and shorten each set.'),
 ],
 'tags': {'category': 'strength', 'activeMuscles': ['forearms', 'upper-back'], 'synergistMuscles': ['core', 'glutes', 'calves'],
          'equipment': ['dumbbell'], 'position': 'standing', 'difficulty': 2},
 'unilateral': False,
 'defaultDose': {'mode': 'time', 'sets': 3, 'seconds': 30, 'restSeconds': 60},
 'phases': {'start': B('拎起哑铃', 'Pick them up'), 'peak': B('原地小步走', 'March in place'), 'end': B('放下哑铃', 'Set them down')},
 'training': {'kind': 'hold', 'leadSeconds': 1, 'source': 'timer'},
 'review': {'r3': {
   'changes': [
    'fitness-meta-r1 计时样板（qua，2026-12-05）：替代 h-forearm-plank-rock。前臂平板前后摆真实做法是一前一后算 1 次的动态动作，按次数更合理（同批 h-forearm-plank-hip-twist 也是左右轮流计次），不适合当计时样板；农夫行走真实就是拎着走够时间，明显计时',
    '草稿文字按 STYLE r3 + §8 + §9 重写：去「下沉」「骨盆」「核心」「10 cm」等书面词，改教练口吻',
    '剂量 3 组 × 30 秒，休息 60 秒；training hold（App 计时）',
    'voiceGuide hold：4 s 姿势、13 s 过半、21 s 注意，最后 3 秒倒数',
   ],
   'flags': [
    '原地走是为固定机位闭环做的演示，真实农夫走多为向前走；文案写「原地小步走」以对齐动画，是否改成「向前走、到头转身」请定',
    'h-forearm-plank-rock 留到批量：按次数（rep_hold，一前一后约 3.5 s）',
   ]}},
 'voiceGuide': {'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'hold', 'speechRate': SR, 'sharedVocabulary': SV,
  'set': [
   {'at': 0, 'key': 'p.go'},
   {'at': 4, 'role': 'posture', 'zh': '肩膀往后放，哑铃垂在两侧别甩', 'en': 'Shoulders back, dumbbells hanging still at your sides', 'from': ['cue1', 'commonErrors[0]']},
   {'at': 13, 'role': 'halfway', 'zh': '头顶像有根绳拎着，上身别往哪边歪', 'en': 'Stand tall like a string lifts your head', 'from': ['cue3']},
   {'at': 21, 'role': 'safety', 'zh': '身子别往后靠，腰不往后折', 'en': "Don't lean back or bend at the waist", 'from': ['commonErrors[1]']},
   {'at': 27, 'key': 'n.3'}, {'at': 28, 'key': 'n.2'}, {'at': 29, 'key': 'n.1'}],
  'afterSet': {'moreSets': ['p.release', 'p.rest', 'sec.60'], 'allDone': ['p.release', 'p.nice']}},
})

write({
 'format': 'pose-hub-action-text@1', 'id': 'h-db-arnold-press', 'reviewStatus': RS,
 'sources': ['drill-anim/specs/h-db-arnold-press.js'],
 'name': B('站姿双哑铃阿诺德推举', 'Standing Dumbbell Arnold Press'),
 'purpose': B('练肩膀前面和侧面，推的时候转手腕，整个肩膀都练到', 'Builds the front and sides of your shoulders; turning the wrists as you press works the whole shoulder.'),
 'cues': [
  C(1, True, '往上推的同时转手腕，到头顶时掌心朝前', 'Turn your wrists as you press, palms facing forward overhead'),
  C(2, False, '哑铃从下巴前起，掌心朝着自己，手肘在胸前。', 'Start with the dumbbells in front of your chin, palms toward you, elbows in front of your chest.'),
  C(3, False, '推到胳膊伸直、哑铃在头顶，下放时原路把掌心转回来。', 'Press until your arms are straight overhead, and turn the palms back as you lower the same way.'),
 ],
 'commonErrors': [
  B('推的时候腰往后仰，肋骨往外顶', 'Arching your lower back and flaring your ribs as you press.'),
  B('先推直再转手腕，两件事分开做', 'Pressing first and turning after, instead of together.'),
  B('耸肩，肩膀快碰到耳朵', 'Shrugging your shoulders toward your ears.'),
 ],
 'cautions': [
  B('肩膀推到上面卡着疼时，只推到头两侧就行，不用伸直', 'If your shoulder pinches near the top, stop at head height instead of straightening.'),
  B('先用轻哑铃，推的时候腰往后仰就再减重', 'Start light, and go lighter if your back starts to arch as you press.'),
 ],
 'tags': {'category': 'strength', 'activeMuscles': ['deltoids'], 'synergistMuscles': ['triceps', 'upper-back', 'core'],
          'equipment': ['dumbbell'], 'position': 'standing', 'difficulty': 2},
 'unilateral': False,
 'defaultDose': {'mode': 'reps', 'sets': 3, 'reps': 10, 'restSeconds': 60},
 'phases': {'start': B('转腕上推', 'Turn and press'), 'peak': B('推到头顶', 'Reach overhead'), 'end': B('原路放下', 'Lower the same way')},
 'training': {'kind': 'rep_updown', 'leadSeconds': 1,
              'phases': [{'id': 'go', 'seconds': 1.5}, {'id': 'hold', 'seconds': 0.5}, {'id': 'back', 'seconds': 2.0}],
              'source': 'real-tempo r3'},
 'review': {'r3': {
   'changes': [
    'fitness-meta-r1 带器械样板（qua，2026-12-05）：草稿按 STYLE r3 + §8 + §9 改教练口吻；cues 4 条并为 3 条（发包只取前 3）',
    '节奏按真实带练：一下 4.0 s（转腕上推 1.5 / 顶点 0.5 / 慢放 2.0），不照动画 5 s；顶点 <0.8 s 用 rep_updown；剂量 3 组 × 10 次，休息 60 秒',
    '肌群：deltoids 主动，triceps/upper-back/core 协同（草稿 trapezius 不在库内常用码，改 upper-back）',
    '去掉草稿里的「腹部收紧」空话和「肩膀不舒服就停下」套话，改具体退法（只推到头两侧）',
   ],
   'flags': [
    'coverFrame 取头顶伸直的顶点帧 84（2.8 s），未用 spec stillAt 1.6 s（转腕途中）；若想要封面突出「转腕」特征可改回 48',
   ]}},
 'voiceGuide': {'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'reps', 'speechRate': SR, 'sharedVocabulary': SV,
  'repSeconds': 4.0, 'phaseCues': 'none', 'count': {'key': 'n.{rep}', 'at': 'rep-end'},
  'reminders': [
   {'afterRep': 2, 'role': 'form', 'zh': '边推边转手腕，别分两段', 'en': 'Turn while you press, not after', 'from': ['cue1', 'commonErrors[1]']},
   {'afterRep': 5, 'role': 'halfway', 'zh': '腰别往后仰，肋骨收住', 'en': 'Ribs down, no arching your back', 'from': ['commonErrors[0]']},
   {'afterRep': 9, 'key': 'p.last_rep'}],
  'afterSet': {'moreSets': ['p.rest', 'sec.60'], 'allDone': ['p.nice']}},
})
