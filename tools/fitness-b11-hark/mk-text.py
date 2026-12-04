#!/usr/bin/env python3
"""fitness-b11-hark: writes catalog/production/v3-text/<id>.json text drafts (reviewStatus draft) for the passing b11 actions.
   python3 tools/fitness-b11-hark/mk-text.py <id> [<id> ...]"""
import json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BANNED = ['医疗', '疗效', '防伤', '康复', '缓解']
c = lambda i, zh, en, p=False: {'id': 'cue%d' % i, 'primary': p, 'text': {'zh': zh, 'en': en}}
T = {
 'h-db-horse-stance-lateral-raise': dict(name=('马步双哑铃侧平举', 'Horse Stance Dumbbell Lateral Raise'),
  purpose=('蹲住马步不动，双手哑铃向两侧平举到肩高，练肩膀中束，同时练大腿前侧和内侧', 'Hold a wide horse stance and raise two dumbbells out to the sides to shoulder height to work the side shoulders along with the front and inner thighs.'),
  cues=[('双脚宽站开胯，膝盖对着脚尖蹲住，上身挺直', 'Stand wide with the hips open, bend your knees over your toes and keep your upper body tall'),
        ('双手各握一只哑铃，垂在身体两侧稍前方', 'Hold a dumbbell in each hand, hanging at your sides slightly in front of you'),
        ('手臂伸直，向两侧举到与肩同高，停一下', 'With straight arms, raise the dumbbells out to the sides to shoulder height and pause'),
        ('慢慢放下，马步一直蹲住不起身', 'Lower slowly and keep holding the stance the whole time')],
  errors=[('膝盖往里扣', 'Letting the knees cave in'), ('举过肩膀或耸肩', 'Raising above the shoulders or shrugging'), ('借上身晃动把哑铃甩起来', 'Swinging the upper body to throw the dumbbells up')],
  caution=('选轻一点的哑铃，蹲的深度按自己能保持的来；膝盖、腰部或肩膀不舒服就站高一点或停下。', 'Use light dumbbells and squat only as low as you can hold. Stand a little higher or stop if your knees, lower back or shoulders feel uncomfortable.'),
  tags=dict(category='strength', activeMuscles=['deltoids'], synergistMuscles=['quadriceps', 'adductors'], equipment=['dumbbell'], position='standing', difficulty=2),
  unilateral=False, phases=(('垂臂', 'Arms down'), ('平举', 'Arms level'), ('放下', 'Lower')),
  training=dict(kind='rep', leadSeconds=0.4, phases=[{'id': 'go', 'seconds': 1.2}, {'id': 'hold', 'seconds': 0.5}, {'id': 'back', 'seconds': 1.4}, {'id': 'rest', 'seconds': 0.9}],
    source='spec h-db-horse-stance-lateral-raise (4 s per rep: still 0.4 s, up 1.2 s, hold 0.5 s, down 1.4 s, still 0.5 s; 2 reps per loop)')),
 'h-db-standing-alternating-front-raise': dict(name=('站姿哑铃交替前平举', 'Standing Alternating Dumbbell Front Raise'),
  purpose=('站直，左右手轮流把哑铃向前平举到肩高，练肩膀前束', 'Stand tall and raise one dumbbell at a time straight in front to shoulder height to work the front shoulders.'),
  cues=[('站直，双脚与髋同宽，哑铃放在大腿前，掌心朝后', 'Stand tall, feet hip-width, dumbbells in front of your thighs with palms facing back'),
        ('右臂伸直向前举到与肩同高，停一下', 'Raise your right arm straight forward to shoulder height and pause'),
        ('慢慢放回大腿前，再换左臂', 'Lower it slowly back to your thigh, then switch to the left arm'),
        ('躯干不晃，不借身体后仰发力', 'Keep your trunk still and do not lean back to lift')],
  errors=[('身体后仰或晃动', 'Leaning back or swaying'), ('举过肩膀或耸肩', 'Raising above the shoulders or shrugging'), ('放下太快', 'Dropping the arm too fast')],
  caution=('选轻一点的哑铃，肩膀不舒服就减小幅度或停下。', 'Use light dumbbells. Make the lift smaller or stop if your shoulders feel uncomfortable.'),
  tags=dict(category='strength', activeMuscles=['deltoids'], synergistMuscles=['chest'], equipment=['dumbbell'], position='standing', difficulty=1),
  unilateral=True, phases=(('垂臂', 'Arms down'), ('前平举', 'Arm level'), ('放下', 'Lower')),
  training=dict(kind='rep_alternate', leadSeconds=0.4, phases=[{'id': 'go', 'seconds': 1.2}, {'id': 'hold', 'seconds': 0.5}, {'id': 'back', 'seconds': 1.4}, {'id': 'rest', 'seconds': 0.9}],
    source='spec h-db-standing-alternating-front-raise (4 s per side: still 0.4 s, up 1.2 s, hold 0.5 s, down 1.4 s, still 0.5 s; right then left)', perSide='alternate')),
 'h-horse-stance-twist-reach': dict(name=('马步前平举转体', 'Horse Stance Twist Reach'),
  purpose=('蹲住马步，双臂前平举，胸口左右转动，练腰侧和大腿', 'Hold a wide horse stance with both arms straight in front and turn the chest side to side to work the sides of the waist and the thighs.'),
  cues=[('双脚宽站开胯，膝盖对着脚尖蹲住，上身挺直', 'Stand wide with the hips open, bend your knees over your toes and keep your upper body tall'),
        ('双臂伸直前平举到肩高，掌心相对', 'Raise both arms straight in front to shoulder height, palms facing each other'),
        ('胸口带着手臂向右转，骨盆和膝盖不动，停一下', 'Turn your chest and arms to the right while your pelvis and knees stay still, and pause'),
        ('转回正中，再向左转', 'Turn back to the centre, then to the left')],
  errors=[('骨盆或膝盖跟着转', 'Letting the pelvis or knees turn'), ('手臂掉下来', 'Letting the arms drop'), ('转得太快', 'Turning too fast')],
  caution=('转体幅度按自己舒服的来，腰部或膝盖不舒服就减小幅度或站高一点。', 'Turn only as far as is comfortable. Turn less or stand a little higher if your lower back or knees feel uncomfortable.'),
  tags=dict(category='strength', activeMuscles=['obliques', 'quadriceps'], synergistMuscles=['adductors', 'deltoids'], equipment=[], position='standing', difficulty=2),
  unilateral=True, phases=(('正中', 'Centre'), ('转体', 'Turn'), ('回正', 'Back to centre')),
  training=dict(kind='rep_alternate', leadSeconds=0.4, phases=[{'id': 'go', 'seconds': 1.5}, {'id': 'hold', 'seconds': 1.0}, {'id': 'back', 'seconds': 1.5}, {'id': 'rest', 'seconds': 0.933}],
    source='spec h-horse-stance-twist-reach (5.333 s per side: still 0.4 s, turn 1.5 s, hold 1.0 s, back 1.5 s, still 0.933 s; right then left)', perSide='alternate')),
 'h-split-stance-overhead-reach': dict(name=('分腿站双臂上举', 'Split Stance Overhead Reach'),
  purpose=('前后分腿站稳，双臂伸直举过头顶，练肩膀和核心稳定，左右腿轮流在前', 'Hold a split stance and raise both straight arms overhead to work the shoulders and core control, switching the front leg.'),
  cues=[('前后分腿站，前脚全脚掌踩地，后脚跟抬起', 'Stand in a split stance, front foot flat and back heel lifted'),
        ('双臂伸直从前方举过头顶，停一下', 'Raise both straight arms forward and up overhead and pause'),
        ('肋骨收住，腰不往前塌', 'Keep your ribs down and do not arch your lower back'),
        ('放下手臂，踏步换腿再做', 'Lower your arms, step to switch legs and repeat')],
  errors=[('举手时腰往前塌、肚子往前顶', 'Arching the lower back and pushing the belly forward'), ('耸肩', 'Shrugging'), ('后脚跟落地或身体晃动', 'Dropping the back heel or wobbling')],
  caution=('手臂举到自己舒服的高度就好，肩膀不舒服就减小幅度；站不稳时把两脚左右距离放宽一点。', 'Raise your arms only as high as is comfortable and make the lift smaller if your shoulders feel uncomfortable. Widen your stance a little if you feel unsteady.'),
  tags=dict(category='mobility', activeMuscles=['deltoids', 'core'], synergistMuscles=['glutes', 'upper-back'], equipment=[], position='standing', difficulty=1),
  unilateral=True, phases=(('垂臂', 'Arms down'), ('上举', 'Arms overhead'), ('放下', 'Lower')),
  training=dict(kind='rep', leadSeconds=0.3, phases=[{'id': 'go', 'seconds': 1.2}, {'id': 'hold', 'seconds': 1.0}, {'id': 'back', 'seconds': 1.2}, {'id': 'rest', 'seconds': 1.633}],
    source='spec h-split-stance-overhead-reach (5.333 s per side: still 0.3 s, up 1.2 s, hold 1.0 s, down 1.2 s, still 0.1 s, switch step 1.3 s, still 0.233 s; left leg front, then right)', perSide='alternate')),
 'h-tall-kneeling-overhead-reach': dict(name=('跪立双臂上举', 'Tall-Kneeling Overhead Reach'),
  purpose=('在垫子上跪直，夹紧臀部，双臂伸直举过头顶，练肩膀和核心稳定', 'Kneel tall on a mat with the glutes squeezed and raise both straight arms overhead to work the shoulders and core control.'),
  cues=[('跪在垫子上，双膝与髋同宽，小腿和脚背贴垫', 'Kneel on the mat with knees hip-width apart, shins and the tops of your feet flat on the mat'),
        ('夹紧臀部，骨盆摆正，上身挺直', 'Squeeze your glutes, keep your pelvis level and your upper body tall'),
        ('双臂伸直向前举到肩高，再继续举过头顶，停一下', 'Raise both straight arms forward to shoulder height, then on up overhead, and pause'),
        ('肋骨收住，腰不往前塌，慢慢放下', 'Keep your ribs down, do not arch your lower back, and lower slowly')],
  errors=[('举手时腰往前塌、肚子往前顶', 'Arching the lower back and pushing the belly forward'), ('屁股往后坐向脚跟', 'Sitting the hips back toward the heels'), ('耸肩', 'Shrugging')],
  caution=('膝盖下面垫软一点的垫子；手臂举到自己舒服的高度就好，膝盖或肩膀不舒服就停下。', 'Use a soft mat under your knees. Raise your arms only as high as is comfortable and stop if your knees or shoulders feel uncomfortable.'),
  tags=dict(category='mobility', activeMuscles=['deltoids', 'core'], synergistMuscles=['glutes', 'upper-back'], equipment=['mat'], position='kneeling', difficulty=1),
  unilateral=False, phases=(('垂臂', 'Arms down'), ('上举', 'Arms overhead'), ('放下', 'Lower')),
  training=dict(kind='rep', leadSeconds=0.3, phases=[{'id': 'go', 'seconds': 2.1}, {'id': 'hold', 'seconds': 1.0}, {'id': 'back', 'seconds': 1.4}, {'id': 'rest', 'seconds': 0.5}],
    source='spec h-tall-kneeling-overhead-reach (5 s per rep: still 0.3 s, forward to level 1.0 s, pause 0.3 s, up overhead 0.8 s, hold 1.0 s, down 1.4 s, still 0.2 s; 2 reps per loop)')),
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
