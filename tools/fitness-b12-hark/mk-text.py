#!/usr/bin/env python3
"""fitness-b12-hark: writes catalog/production/v3-text/<id>.json text drafts (reviewStatus draft) for the passing b12 actions.
   python3 tools/fitness-b12-hark/mk-text.py <id> [<id> ...]"""
import json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BANNED = ['医疗', '疗效', '防伤', '康复', '缓解']
c = lambda i, zh, en, p=False: {'id': 'cue%d' % i, 'primary': p, 'text': {'zh': zh, 'en': en}}
T = {
 'h-reverse-tabletop-hip-lift': dict(name=('反向桌面抬髋', 'Reverse Tabletop Hip Lift'),
  purpose=('坐在垫上，手脚撑地把髋抬到与肩、膝一线，练臀部、大腿后侧和肩臂后侧', 'Sit on the mat and press through your hands and feet to lift the hips in line with the shoulders and knees, working the glutes, hamstrings and the backs of the shoulders and arms.'),
  cues=[('坐在垫上，屈膝、双脚平放，双手放在臀部后方，手指朝脚', 'Sit on the mat with knees bent and feet flat, hands on the mat behind your hips with fingers pointing toward your feet'),
        ('手臂伸直，手掌和脚掌压住垫子', 'Keep your arms straight and press your palms and feet into the mat'),
        ('夹紧臀部把髋抬起，直到肩、髋、膝成一条线，停一下', 'Squeeze your glutes and lift your hips until shoulders, hips and knees form one line, then pause'),
        ('慢慢坐回，手脚位置不动', 'Lower slowly back to sitting without moving your hands or feet')],
  errors=[('髋没抬到位就放下', 'Lowering before the hips reach the line'), ('耸肩、肩膀往耳朵靠', 'Shrugging the shoulders toward the ears'), ('手或脚在垫上滑动', 'Letting the hands or feet slide on the mat')],
  caution=('手腕或肩膀不舒服时，可以把手指转向身体两侧或减小抬髋高度；做不舒服就停下。', 'If your wrists or shoulders feel uncomfortable, turn your fingers out to the sides or lift the hips less, and stop if it does not feel right.'),
  tags=dict(category='strength', activeMuscles=['glute-max', 'hamstrings'], synergistMuscles=['deltoids', 'triceps'], equipment=['mat'], position='seated', difficulty=2),
  unilateral=False, phases=(('坐姿', 'Sitting'), ('桌面', 'Tabletop'), ('坐回', 'Lower')),
  training=dict(kind='rep', leadSeconds=0.525, phases=[{'id': 'go', 'seconds': 1.2}, {'id': 'hold', 'seconds': 0.8}, {'id': 'back', 'seconds': 1.2}, {'id': 'rest', 'seconds': 1.05}],
    source='spec h-reverse-tabletop-hip-lift (4.25 s per rep: sit 0.525 s, up 1.2 s, hold 0.8 s, down 1.2 s, sit 0.525 s; 2 reps per 8.5 s / 255-frame loop)')),
}
for i in sys.argv[1:]:
    a = T[i]
    d = {'format': 'pose-hub-action-text@1', 'id': i, 'reviewStatus': 'draft-ai-needs-user-review', 'sources': ['drill-anim/specs/%s.js' % i],
         'name': {'zh': a['name'][0], 'en': a['name'][1]}, 'purpose': {'zh': a['purpose'][0], 'en': a['purpose'][1]},
         'cues': [c(k + 1, z, e, k == 0) for k, (z, e) in enumerate(a['cues'])],
         'commonErrors': [{'zh': z, 'en': e} for z, e in a['errors']], 'cautions': [{'zh': a['caution'][0], 'en': a['caution'][1]}],
         'tags': a['tags'], 'unilateral': a['unilateral'], **({'startingSide': 'right'} if a['unilateral'] else {}),
         'defaultDose': {'mode': 'reps', 'sets': 3, 'reps': 10, 'restSeconds': 45},
         'phases': {k: {'zh': z, 'en': e} for k, (z, e) in zip(['start', 'peak', 'end'], a['phases'])}, 'training': a['training']}
    s = json.dumps(d, ensure_ascii=False, indent=1)
    bad = [w for w in BANNED if w in s]
    if bad: sys.exit('banned word in %s: %s' % (i, bad))
    open(os.path.join(ROOT, 'catalog/production/v3-text/%s.json' % i), 'w', encoding='utf-8', newline='\n').write(s)
    print('wrote', i)
