#!/usr/bin/env python3
"""fitness-r14 (qua, 2026-12-06): writes catalog/production/v3-text/<id>.json for the r14 qua actions that passed the sandbox self-check.
   STYLE.md r3 + §8 (voice-no-tempo-r1) + §9; audit-r1 / user-fix-r1 rules (difficulty <= 3, primary cue <= 24 zh chars no full stop,
   2 common errors + 2 cautions, unilateral text never fixes left/right, doseRange = reps [d//2, d+d//2] / seconds [d//2, 2d] with sets
   and rest kept as single points).   python3 tools/fitness-r14-qua/write_text.py <id> [<id> ...]"""
import json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BANNED = ['医疗', '疗效', '防伤', '康复', '缓解', '治疗', '开髋']
c = lambda i, zh, en, p=False: {'id': 'cue%d' % i, 'primary': p, 'text': {'zh': zh, 'en': en}}
zhen = lambda z, e: {'zh': z, 'en': e}


def dose_range(d):
    r = {'sets': [d['sets'], d['sets']], 'restSeconds': [d['restSeconds'], d['restSeconds']]}
    if d['mode'] == 'reps':
        n = d['reps']; r['reps'] = [max(1, n // 2), n + n // 2]
    else:
        n = d['seconds']; r['seconds'] = [max(1, n // 2), 2 * n]
    return r


T = {}
T['h-triangle-stretch'] = dict(
    name=zhen('站姿三角式拉伸', 'Standing Triangle Stretch'),
    purpose=zhen('拉开大腿后侧、大腿内侧和侧腰，顺带开胯', 'Stretches the back and inside of your thighs and the side of your waist, and opens up your hips.'),
    cues=[c(1, '上身往前脚那边侧倒，手轻轻搭在小腿上', 'Tip sideways over your front leg and rest your hand on your shin', True),
          c(2, '两脚分开约一条腿长，前脚尖转向正侧面，后脚尖稍微往里扣；两条腿都伸直。', 'Step your feet about a leg length apart, turn the front toes straight out to the side and the back toes in a little; keep both legs straight.'),
          c(3, '另一只手伸直指向天花板，两条胳膊连成一条竖线，胸口朝前；一侧做完再换另一侧。', 'Reach the other arm straight up so both arms make one vertical line, chest facing forward. Finish one side before switching.')],
    errors=[zhen('为了手够得低，把前腿膝盖弯了', 'Bending the front knee to reach lower.'),
            zhen('胸口往地上转，上身往前栽', 'Rolling your chest toward the floor and folding forward.')],
    cautions=[zhen('大腿后面拉得太紧时，手搭高一点，放在大腿上也行', 'If the back of your thigh pulls too hard, rest your hand higher, even on your thigh.'),
              zhen('站不稳时，后脚跟贴着墙根站', 'If you wobble, set your back heel against the wall.')],
    tags={'category': 'stretch', 'activeMuscles': ['hamstrings', 'obliques'], 'synergistMuscles': ['adductors'], 'equipment': [], 'position': 'standing', 'difficulty': 2},
    unilateral=True, startingSide='right',
    dose={'mode': 'time', 'sets': 2, 'seconds': 30, 'restSeconds': 15},
    phases={'start': zhen('张开双臂', 'Arms wide'), 'peak': zhen('侧倒够小腿', 'Tip to the shin'), 'end': zhen('两臂连一线', 'Arms in one line')},
    training={'kind': 'hold', 'leadSeconds': 1, 'perSide': 'each-side-separately', 'source': 'timer'},
    voice={'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'hold',
           'speechRate': {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}, 'sharedVocabulary': 'catalog/voice-v2/script.json#common',
           'set': [{'at': 0, 'key': 'p.go'},
                   {'at': 4, 'role': 'posture', 'zh': '前腿膝盖伸直，手只是轻轻搭着', 'en': 'Front knee straight, hand just resting on the shin', 'from': ['cue1', 'commonErrors[0]']},
                   {'at': 13, 'role': 'halfway', 'zh': '胸口朝前，上面的手往天花板够', 'en': 'Chest faces forward, top hand reaches for the ceiling', 'from': ['cue3', 'commonErrors[1]']},
                   {'at': 21, 'role': 'safety', 'zh': '腿后面太紧，手就搭高一点', 'en': 'Leg too tight? Rest your hand higher', 'from': ['cautions[0]']},
                   {'at': 27, 'key': 'n.3'}, {'at': 28, 'key': 'n.2'}, {'at': 29, 'key': 'n.1'}],
           'afterSet': {'moreSetsSameSide': ['p.rest', 'sec.15'], 'sideDone': ['p.release', 'p.switch_left'], 'allDone': ['p.release', 'p.nice']},
           'sides': {'order': ['right', 'left'], 'perSide': 'each-side-separately'}},
    changes=['fitness-r14（qua，2026-12-06）新动作，mhgd 派单：宽站、前腿直膝、体侧倾手落小腿、另一臂指天',
             '静态拉伸按 STYLE §5 每侧 2 组 × 30 秒，休 15 秒；站着原地换脚，不写 sideSwitchSeconds',
             '演示右侧（startingSide right），文字不写死左右；hold 计时，voiceGuide 3 句要领 + 倒数'])

ORDER = ['format', 'id', 'reviewStatus', 'sources', 'name', 'purpose', 'cues', 'commonErrors', 'cautions', 'tags', 'unilateral', 'startingSide',
         'defaultDose', 'doseRange', 'phases', 'training', 'review', 'voiceGuide']
for i in sys.argv[1:]:
    a = T[i]
    d = {'format': 'pose-hub-action-text@1', 'id': i, 'reviewStatus': 'ai-reviewed-r3-needs-user-review', 'sources': ['drill-anim/specs/%s.js' % i],
         'name': a['name'], 'purpose': a['purpose'], 'cues': a['cues'], 'commonErrors': a['errors'], 'cautions': a['cautions'], 'tags': a['tags'],
         'unilateral': a['unilateral'], **({'startingSide': a['startingSide']} if a['unilateral'] else {}),
         'defaultDose': a['dose'], 'doseRange': dose_range(a['dose']), 'phases': a['phases'], 'training': a['training'],
         'review': {'fitness-r14': {'changes': a['changes'], 'flags': a.get('flags', []), 'by': 'qua 2026-12-06'}}, 'voiceGuide': a['voice']}
    d = {k: d[k] for k in ORDER if k in d}
    s = json.dumps(d, ensure_ascii=False, indent=1) + '\n'
    bad = [w for w in BANNED if w in s]
    if bad: sys.exit('banned word in %s: %s' % (i, bad))
    open(os.path.join(ROOT, 'catalog/production/v3-text/%s.json' % i), 'w', encoding='utf-8', newline='\n').write(s)
    print('wrote', i)
