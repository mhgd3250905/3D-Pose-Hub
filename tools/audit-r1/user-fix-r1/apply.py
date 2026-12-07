#!/usr/bin/env python3
"""user-fix-r1 (2026-12-05, mhgd 定夺): apply the user-view review fixes (tools/audit-r1/user-review/{qua,hark}.md)
to catalog/production/v3-text + catalog/ai-tags/actions. Text/metadata only; nothing that needs a re-render.

Run once from the repo root on top of the 50 reconstructed v3-text files (reconstruct.py). Idempotence is not a goal:
it asserts the pre-edit wording before every change, so a second run stops at the first assert.
"""
import hashlib, json, os, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
TXT = ROOT / 'catalog/production/v3-text'
TAGS = ROOT / 'catalog/ai-tags/actions'
T, G, LOG = {}, {}, {}


def t(i):
    if i not in T:
        T[i] = json.loads((TXT / f'{i}.json').read_text('utf-8'))
    return T[i]


def g(i):
    if i not in G:
        G[i] = json.loads((TAGS / f'{i}.json').read_text('utf-8'))
    return G[i]


def log(i, msg):
    LOG.setdefault(i, []).append(msg)


def S(zh, en):
    return {'zh': zh, 'en': en}


def cue(i, cid, zh=None, en=None, old_zh=None):
    c = next(c for c in t(i)['cues'] if c['id'] == cid)
    if old_zh is not None:
        assert old_zh in c['text']['zh'], (i, cid, c['text']['zh'])
    if zh is not None:
        c['text']['zh'] = zh
    if en is not None:
        c['text']['en'] = en


def caution(i, k, zh, en):
    cs = t(i)['cautions']
    if k == len(cs):
        cs.append(S(zh, en))
    else:
        cs[k] = S(zh, en)


def remap_from(i, mapping):
    """mapping old ref -> new ref (or None to drop) in voiceGuide `from` lists."""
    vg = t(i)['voiceGuide']
    for sec in ('set', 'reminders', 'steps'):
        for x in vg.get(sec, []):
            if isinstance(x, dict) and 'from' in x:
                x['from'] = [mapping.get(r, r) for r in x['from'] if mapping.get(r, r) is not None]


def two_plus_two(i, keep, moved_zh=None, moved_en=None, drop_cautions=()):
    """commonErrors -> the two kept (by old index); the remaining one becomes cautions[1] (or is dropped when moved_zh is None)."""
    a = t(i)
    errs = a['commonErrors']
    assert len(errs) == 3, (i, len(errs))
    rest = [k for k in range(3) if k not in keep][0]
    a['commonErrors'] = [errs[k] for k in keep]
    mp = {f'commonErrors[{old}]': f'commonErrors[{new}]' for new, old in enumerate(keep)}
    cs = a['cautions']
    for k in sorted(drop_cautions, reverse=True):
        del cs[k]
    if moved_zh is not None:
        assert len(cs) == 1, (i, len(cs))
        cs.append(S(moved_zh, moved_en))
        mp[f'commonErrors[{rest}]'] = 'cautions[1]'
    else:
        mp[f'commonErrors[{rest}]'] = None
    remap_from(i, mp)
    assert len(a['commonErrors']) == 2 and len(a['cautions']) == 2, (i, a['commonErrors'], a['cautions'])
    log(i, '卡片改 2 错误 + 2 注意：保留错误 ' + '、'.join(f'「{errs[k]["zh"]}」' for k in keep)
        + (f'；「{errs[rest]["zh"]}」改写进注意事项「{moved_zh}」' if moved_zh else f'；删「{errs[rest]["zh"]}」'))


def set_dose(i, **kw):
    a = t(i)
    old = dict(a['defaultDose'])
    a['defaultDose'].update(kw)
    log(i, f'defaultDose {old} → {a["defaultDose"]}')
    if 'restSeconds' in kw:
        rest_key(i, kw['restSeconds'])


def rest_key(i, sec):
    vg = t(i)['voiceGuide']
    for k, seq in vg.get('afterSet', {}).items():
        vg['afterSet'][k] = [f'sec.{sec}' if x.startswith('sec.') else x for x in seq]


def phases(i, **sec):
    tr = t(i)['training']
    for p in tr['phases']:
        if p['id'] in sec:
            p['seconds'] = sec[p['id']]
    one = round(sum(p['seconds'] for p in tr['phases']), 3)
    rep = one * (2 if tr.get('repUnit') == 'left+right' else 1)
    t(i)['voiceGuide']['repSeconds'] = round(rep, 3)
    log(i, f'training.phases {sec} → 一下 {rep} s（voiceGuide.repSeconds 同步）')
    return rep


def reminders(i, rows, last):
    """rows: list of dicts (afterRep, role, zh, en, from) ; last: afterRep of p.last_rep."""
    vg = t(i)['voiceGuide']
    vg['reminders'] = [dict(r) for r in rows] + [{'afterRep': last, 'key': 'p.last_rep'}]


def rename(i, zh=None, en=None):
    a = t(i)
    old = dict(a['name'])
    if zh: a['name']['zh'] = zh
    if en: a['name']['en'] = en
    log(i, f'改名 {old["zh"]} / {old["en"]} → {a["name"]["zh"]} / {a["name"]["en"]}')


def difficulty(i, d):
    a = t(i)
    log(i, f'难度 {a["tags"]["difficulty"]} → {d}')
    a['tags']['difficulty'] = d
    g(i)['difficulty'] = d


def tags_list(i, key, add=(), remove=()):
    lst = g(i).setdefault(key, [])
    for x in remove:
        if x in lst:
            lst.remove(x)
            log(i, f'ai-tags {key} 去掉 {x}')
    for x in add:
        if x not in lst:
            lst.append(x)
            log(i, f'ai-tags {key} 加 {x}')
    if key == 'alternatives' and t(i).get('alternative') in remove:
        log(i, f'text alternative {t(i)["alternative"]} → null（与进退阶重复）')
        t(i)['alternative'] = None


def add_equipment(i, code):
    a = t(i)
    if code not in a['tags']['equipment']:
        a['tags']['equipment'].append(code)
        log(i, f'器械加 {code}')
    req = g(i).setdefault('requiredEquipment', [])
    if code not in req:
        req.append(code)


def remove_equipment(i, code):
    a = t(i)
    if code in a['tags']['equipment']:
        a['tags']['equipment'].remove(code)
        log(i, f'器械去掉 {code}')
    for k in ('requiredEquipment', 'optionalEquipment'):
        if code in g(i).get(k, []):
            g(i)[k].remove(code)


# ======================= P1 =======================
# 1. t-hanging-leg-raise
difficulty('t-hanging-leg-raise', 3)
set_dose('t-hanging-leg-raise', reps=5)
two_plus_two('t-hanging-leg-raise', [0, 1], '挂在杠上先把肩往下压，别松垮地吊着',
             "Pull your shoulders down on the bar first; don't hang loose.")
reminders('t-hanging-leg-raise', [
    {'afterRep': 1, 'role': 'form', 'zh': '肩往下压，别整个人挂着', 'en': 'Shoulders pulled down, no dead hang', 'from': ['cue1', 'cautions[1]']},
    {'afterRep': 3, 'role': 'form', 'zh': '腿并拢伸直，身体别晃', 'en': 'Legs straight together, body stays still', 'from': ['cue2', 'commonErrors[0]']},
], 4)

# 2a. t-wall-leg-arc-swing: no fixed left/right
i = 't-wall-leg-arc-swing'
a = t(i)
a['purpose'] = S('面对墙双手扶墙，动作腿伸直从支撑腿前方、斜对着另一侧的上方画一个大弧，扫到动作腿这一侧的高处，唤醒大腿内侧和屁股外侧。',
                 'Hands on a wall, sweep the straight working leg in a big high arc from up in front of the standing leg out to its own side, to wake up the inner thighs and the sides of the hips.')
cue(i, 'cue1', '腿伸直、脚背绷直，从支撑腿前方画大弧到同一侧高处', None, '左前上方')
cue(i, 'cue3', '动作腿伸直，先抬到支撑腿前方、斜对着另一侧的上方，尽量接近胯的高度，再画一条大弧经过身前，扫到动作腿这一侧的高处，最后腿轻轻落到地上。',
    'Lift the straight working leg up across the front of the standing leg, toward hip height, sweep it in one big arc past the front of your body and up out to its own side, and set it down gently.', '右腿')
log(i, '去掉写死的左右：purpose、主提示、要领 3 改用「支撑腿 / 动作腿 / 同一侧 / 另一侧」（中英）')
two_plus_two(i, [0, 1], '腿从身前扫过时碰到墙，就往后退半步再做', 'If your foot clips the wall as it passes, step back half a step.')

# 2b. glute-max-A-straight-line
i = 'glute-max-A-straight-line'
rename(i, '热身单腿臀桥（顶到一条线）', 'Warm-Up Single-Leg Bridge')
t(i)['purpose'] = S('练前热身用：仰卧，一条腿屈膝踩地、另一条腿伸直抬起，用踩地那只脚把胯顶到肩、胯、膝一条直线，把屁股唤醒。',
                    'A pre-workout warm-up: on your back with one foot planted and the other leg straight up, drive the hips up until shoulders, hips and knee make one line to wake up your glutes.')
cue(i, 'cue2', '仰卧，支撑腿屈膝踩地、脚跟靠近屁股，动作腿伸直抬到和地面大约 45°，双手放在身体两侧。',
    'Lie on your back with one knee bent and that heel close to your bottom; raise the other leg straight to about 45°, arms by your sides.', '左腿')
cue(i, 'cue3', '踩地那只脚跟用力蹬地，把胯往上顶，顶到肩膀、胯、膝盖成一条直线，停 1 秒，再慢慢放回垫子。',
    'Press through the planted heel and drive the hips up until shoulders, hips and knee are in one line, pause for a second, then lower slowly.', '左脚跟')
log(i, '去掉写死的左右（要领 2、3 中英），purpose 写明练前热身')
a = t(i)
assert a['commonErrors'][1]['zh'] == '一侧胯往下掉'
a['commonErrors'] = [a['commonErrors'][0], a['commonErrors'][2]]
a['cautions'] = [S('腰发紧就顶低一点', "If your lower back tightens, don't lift as high."),
                 S('头和肩放在垫子上，别用脖子撑', 'Keep your head and shoulders on the mat; never push with your neck.')]
remap_from(i, {'commonErrors[1]': None, 'commonErrors[2]': 'commonErrors[1]'})
log(i, '卡片改 2+2：删错误「一侧胯往下掉」（要领 4 已写），注意事项拆成两条')

# 4. h-breaking-six-step-slow: 12 s per rep (~2 s a step); training tempo is not tied to the animation (STYLE §6)
i = 'h-breaking-six-step-slow'
phases(i, go=5.6, back=5.6, rest=0.8)
cue(i, 'cue3', '一只手让开让脚穿过去，继续同一个方向走完一圈回到俯撑，六步算 1 次。',
    'Lift a hand to let the foot pass and keep circling the same way back to the push-up position. Six steps make 1 rep.', '原路')
log(i, '要领 3：六步是同方向绕一圈回到俯撑，不是原路退回（qua P2）')

# 5. h-bridge-march: voice beat = the action phases 4.0 s (rhythm.execution go/hold/back 0.6 + rest 0.2 per side)
phases('h-bridge-march', go=0.6, hold=0.6, back=0.6, rest=0.2)

# 6. h-jumping-jack
set_dose('h-jumping-jack', sets=3, reps=20, restSeconds=30)
reminders('h-jumping-jack', [], 19)

# 7. h-chair-tspine
i = 'h-chair-tspine'
caution(i, 0, '肩膀前面夹着疼就把两手放宽点，胸口少沉点', "If your shoulders pinch, set your hands wider and don't sink as low.")
caution(i, 1, '椅子顶住墙，两手压上去别让它往前滑', 'Brace the chair against a wall so it stays put when you press on it.')
log(i, '注意事项按要领改成两手平放椅面，删掉手肘搭椅的说法')

# ======================= 共性 9：2 错误 + 2 注意 =======================
TWO = {
    't-pushup-plus': ([0, 1], '从头到脚跟保持一条线，别靠拱背塌背去凑动作', "Keep head to heels in one line; don't round or arch your back to fake the move."),
    't-kneeling-scap-pushup': ([0, 2], '肩膀别往耳朵耸，头和背保持一条线', 'Keep your shoulders away from your ears and your head in line with your back.'),
    't-straddle-planche': ([0, 1], '肩膀前倾不够，重量会落回脚上，先把前倾练够再分腿', 'Without enough shoulder lean your weight falls back to your feet; build the lean first.'),
    't-pbar-support-swing': ([0, 1], '双杠要稳，摆到快收不住就停下，脚放下来', 'Use solid bars; if a swing gets away from you, stop and put your feet down.'),
    't-seated-shoulder-ext-slide': ([0, 2], '一点点往前滑，别一下冲出去', "Slide forward smoothly; don't lunge."),
    't-self-resisted-wrist-flexion': ([0, 1], '放回去也用上面的手控制，别让手一下掉下去', "Control the way back with the top hand too; don't let the hand drop."),
    't-self-resisted-wrist-extension': ([0, 1], '放回去时压着的手也别松，让手背一点点落下', 'Keep pressing on the way back so the hand comes down gradually.'),
    't-seated-forearm-rotation': ([0, 1], '每次翻到掌心朝上或朝下的尽头再往回翻', 'Turn all the way to palm up or palm down each time before turning back.'),
    't-chair-support-hold': ([0, 1], '身体别前后晃，人一晃椅子就跟着动', "Don't swing; the chairs move when you do."),
    't-tuck-lsit-hold': ([0, 2], '肩膀往下压，别耸到耳朵边', 'Press your shoulders down, away from your ears.'),
    't-wall-handstand-hold': ([0, 1], '肩膀往上顶开，头留在两臂中间', 'Push tall through your shoulders and keep your head between your arms.'),
    't-wall-handstand-shift': ([0, 1], '肚子和屁股绷住，腰别往墙那边塌', "Brace your belly and glutes so your back doesn't arch toward the wall."),
    't-elevated-pike-hold': ([0, 2], '肩膀往上顶、把地推开，别缩着脖子', "Push the floor away and lift through your shoulders; don't sink into your neck."),
    't-pike-hold': ([0, 2], '手把地推开，耳朵夹在两臂中间，别缩脖子', "Push the floor away with your ears between your arms; don't sink into your neck."),
    't-kneeling-wrist-flexor-stretch': ([0, 1], '往后坐一点点加，别一下坐太深', "Sit back a little at a time; don't drop too deep at once."),
    't-step-jack-arm-circles': ([0, 1], '肩膀放松往下，别耸到耳朵边', 'Keep your shoulders relaxed and down, away from your ears.'),
    't-neck-wrist-finger-wakeup': ([0, 1], '绕头时肩膀放松往下沉', 'Let your shoulders stay relaxed and low while your head circles.'),
    't-standing-wrist-flexor-stretch': ([0, 1], '拉的那侧肩膀放松，别跟着耸', 'Keep the shoulder on the stretching side relaxed, not shrugged.'),
    't-side-lying-straight-leg-abduction': ([0, 1], '腿稳稳地抬、稳稳地放，别甩上去', "Lift and lower the leg smoothly; don't swing it up."),
    't-kneeling-wrist-pushup': ([0, 2], '手指根部一直贴住垫子，别只用指尖顶', "Keep the base of your fingers on the mat; don't balance on your fingertips."),
    't-forearm-side-plank': ([0, 1], '肩膀离耳朵远一点，头和身体一条线', 'Keep your shoulder away from your ear and your head in line with your body.'),
    't-straight-arm-side-plank-switch': ([0, 1], '侧桥时肩膀要在撑地的手正上方', 'In the side plank, stack your shoulder right over the support hand.'),
    't-prone-t-w': ([0, 2], '下巴微收，眼睛看垫子，别仰着脖子', "Tuck your chin a little and look at the mat; don't crane your neck."),
    't-floor-tuck-hold': ([0, 2], '肩往下压，脖子拉长', 'Shoulders pressed down, neck long.'),
    't-supine-straddle-open-close': ([0, 2], '两条腿一样快、一样宽地打开', 'Open both legs at the same speed and width.'),
    't-standing-clasp-chest-opener': ([0, 1], '肋骨收住，腰别往后拱', "Keep your ribs down; don't arch your lower back."),
    't-quadruped-wrist-shift': ([0, 1], '移重心别着急，手腕有点拉就停在那儿', 'Shift gradually and stop where your wrists feel a stretch.'),
    't-quadruped-wrist-circle': ([0, 1], '先画小圈，手腕热了再画大', 'Start with small circles and go bigger once your wrists warm up.'),
    't-quadruped-backhand-press': ([0, 2], '手臂一直伸直，靠身体重量往下压', 'Keep your arms straight and let your body weight do the pressing.'),
    't-9090-back-knee-lift': ([0, 1], '膝盖稳稳地抬、稳稳地放，别一下甩上去', "Lift and set the knee down steadily; don't flick it up."),
    't-9090-hip-switch-planted': ([0, 1], '翻过去坐稳了再往回翻', 'Settle on each side before you switch back.'),
    't-quadruped-straight-leg-raise': ([0, 1], '两边胯骨朝下，别往抬腿那侧翻开', "Keep both hip bones facing the floor; don't roll open toward the lifting leg."),
    't-standing-straddle-hands-floor': ([0, 1], '别憋着气硬撑，喘着气让身体一点点沉', "Don't hold your breath and force it; breathe and let your body settle."),
    't-high-plank-back-kick': ([0, 1], '抬的腿膝盖伸直，腿一弯就抬低一点', 'Keep the lifting knee straight; lift lower once it starts to bend.'),
    't-prone-straight-leg-raise': ([0, 1], '两边胯骨贴住垫子，别往一侧翻', "Keep both hip bones on the mat; don't roll to one side."),
    't-planche-lean': ([0, 2], '屁股微微收，别塌腰也别撅屁股', "Tuck your tailbone a little; don't sag or pike."),
    't-planche-lean-hold': ([0, 1], '臀部和腿夹紧，别塌腰也别撅屁股', "Squeeze your glutes and legs; don't sag or pike."),
    't-pseudo-planche-pushup': ([0, 2], '肚子和屁股绷住，身体像块板', 'Brace your belly and glutes so your body stays like a board.'),
    't-pseudo-planche-pushup-v2': ([0, 1], '手肘贴着身体往后弯，别往两边张', 'Bend your elbows back along your body, not out to the sides.'),
    't-reverse-plank-hold': ([0, 1], '手肘伸直，别弯着撑', "Keep your elbows straight; don't prop up on bent arms."),
    't-reverse-plank-hold-fingers-out': ([0, 1], '两条手臂伸直撑住，手肘别弯', 'Keep both arms straight; no bent elbows.'),
    't-wide-side-squat-shift': ([0, 2], '胸口抬起来，上身别往前塌', "Keep your chest up; don't let your upper body fold forward."),
    't-standing-neck-side-stretch': ([0, 1], '脸朝正前方，别转头也别低头', "Keep your face forward; don't turn or drop your head."),
    't-straddle-active-lift': ([0, 1], '腿别往里转，膝盖脚尖一直朝天', "Don't roll the leg in; knees and toes keep pointing up."),
}
for i, (keep, zh, en) in TWO.items():
    two_plus_two(i, keep, zh, en)
# t-frog-stand 3+3: drop the third error (covered by the reworded caution) and the breath caution
i = 't-frog-stand'
caution(i, 1, '脚尖离不了地，就先踮着脚把重量往手上送，别硬把脚抬起来',
        "If your toes won't lift yet, stay on tiptoe and shift weight to your hands rather than yanking your feet up.")
two_plus_two(i, [0, 1], None, None, drop_cautions=(2,))
log(i, '注意事项 2 并入「重心没到手上别硬抬脚」，删「别憋气」')
# t-kneeling-fist-plank 3+2, h-frog-rock 3+2: drop the third error
two_plus_two('t-kneeling-fist-plank', [0, 1], None)
two_plus_two('h-frog-rock', [0, 1], None)

# ======================= P2 (qua.md) =======================
cue('erectors-B', 'cue3', '下巴微收，贴着球慢慢放下。', 'Tuck your chin and lower slowly over the ball.', '一条线就停')
log('erectors-B', '要领 3 不再重复主提示，改讲放下')
set_dose('forearms-B', sets=2, restSeconds=30)
for i in ('g-cable-hip-abduction', 'g-cable-hip-extension'):
    cue(i, 'cue2', '一只手扶住器械立柱，支撑脚踩实。', 'Hold the machine frame with one hand, standing foot planted.', '椅子')
    remove_equipment(i, 'chair')
    log(i, '健身房绳索动作：扶器械立柱，不再要求椅子')
caution('g-cable-hip-abduction', 1, '先用最轻的重量，绑带在脚踝上扣牢', 'Start with the lightest weight and fasten the strap snugly around your ankle.')
caution('g-cable-hip-extension', 1, '先用最轻的重量，开始前拽一下绑带确认扣牢', "Start with the lightest weight and tug the strap to check it's fastened.")
rename('h-9090-liftoff', '90/90 后腿小腿抬起', '90/90 Back-Shin Lift-Off')
g('h-band-overhead-pull-apart')['substitutes'] = [s for s in g('h-band-overhead-pull-apart')['substitutes'] if s.get('for') != 'band']
log('h-band-overhead-pull-apart', 'ai-tags substitutes 删毛巾代弹力带（没有弹性练不到）')
tags_list('h-chair-seated-heel-dig', 'alternatives', add=['h-chair-seated-toe-raise'], remove=['o-chair-knee-extension'])
tags_list('h-db-farmer-walk', 'progressions', remove=['h-suitcase-hold'])
tags_list('h-db-farmer-walk', 'alternatives', add=['h-suitcase-hold'], remove=['h-bilateral-farmer-hold-native'])
caution('h-db-front-raise', 0, '抬到肩膀高就停，越高越容易耸肩', 'Stop at shoulder height; going higher invites shrugging.')
log('h-db-front-raise', '注意事项 1 换掉通用模板句')
cue('h-db-hammer-curl', 'cue3', '放下来慢一点，到手臂快伸直。', 'Lower slowly until your arms are nearly straight.', '数两秒')
caution('h-db-hammer-curl', 0, '手腕别往里外歪，握不稳就换轻的', 'Keep your wrists straight; go lighter if your grip wobbles.')
log('h-db-hammer-curl', '要领 3 与节奏一致（不写数两秒）；注意事项 1 换掉通用模板句')
caution('h-db-kickback', 0, '大臂抬到跟背平就够，伸直时手肘别锁死', "Keep the upper arm level with your back; don't snap the elbow straight.")
log('h-db-kickback', '注意事项 1 换掉通用模板句')
tags_list('h-db-standing-alternating-front-raise', 'alternatives', remove=['h-db-front-raise'])
t('h-db-standing-alternating-front-raise')['purpose'] = S('练肩膀前面，一次只抬一只手，双手抬着站不稳的人先练这个',
                                                         'Builds the front of your shoulders one arm at a time; start here if raising both arms makes you wobble.')
log('h-db-standing-alternating-front-raise', 'purpose 写清与双手前平举的区别')
cue('h-db-windmill', 'cue2', '两脚比肩宽，脚尖都转向空手那一侧，举铃手在肩膀正上方，手臂一直伸直、竖着朝天。',
    'Feet wider than your shoulders, toes turned toward your free hand, the dumbbell stacked over your shoulder with the arm straight up.', '竖着朝天')
cue('h-db-windmill', 'cue3', '空手沿空手那侧的腿内侧往下滑，举铃那侧的腿伸直。',
    'Your free hand slides down the inside of the leg on the free-hand side; the leg on the dumbbell side stays straight.', '前腿')
log('h-db-windmill', '要领补起始站姿，「前腿」改「空手那侧的腿」')
reminders('h-doorway-bar-foot-assisted-full-pull-up', [
    {'afterRep': 2, 'role': 'form', 'zh': '脚只帮一点，用背把下巴拉过杠', 'en': 'Feet help a little; pull with your back', 'from': ['cue1', 'commonErrors[0]']}], 4)
log('h-doorway-bar-foot-assisted-full-pull-up', '语音加一句要领（第 2 下后）')
reminders('h-doorway-bar-full-chin-up', [
    {'afterRep': 2, 'role': 'form', 'zh': '身体别摆，从手臂伸直开始拉', 'en': 'No swinging; start from straight arms', 'from': ['cue2', 'commonErrors[0]']}], 4)
log('h-doorway-bar-full-chin-up', '语音加一句要领（第 2 下后）')
phases('h-hamstring-bridge-walkout', go=3.3, hold=0.5, back=3.2, rest=1.0)
cue('h-knee-hug', 'cue3', '两膝分开一点抱，胯和屁股放松，别把尾骨抬起来。', 'Let your knees part a little; keep your tailbone heavy on the mat.', '后脑勺')
log('h-knee-hug', '要领 3 不再重复要领 2')
cue('h-knee-wall-dorsiflexion-native', 'cue2', '面对墙，一只脚在前，脚尖离墙约一拳；膝盖对着第二、三个脚趾往前走，能碰到墙就往后挪一点。',
    'Face the wall, one foot forward, toes about a fist away; drive the knee over your second and third toes, and slide back once you can touch.', '第二、三个脚趾')
log('h-knee-wall-dorsiflexion-native', '要领补起始站位')
i = 'h-prone-hand-behind-back-lift-off'
set_dose(i, restSeconds=20)
reminders(i, [{'afterRep': 3, 'role': 'form', 'zh': '胸口贴垫，肩别往前扣', 'en': 'Chest on the mat, shoulder not rolling forward', 'from': ['cue1', 'commonErrors[1]']}], 6)
tags_list('h-quadruped-alternating-arm-reach', 'regressions', remove=['h-tabletop'])
difficulty('h-quadruped-palm-lift', 1)
i = 'h-seated-band-ankle-eversion'
set_dose(i, restSeconds=30)
difficulty(i, 1)
rename(i, '坐椅弹力带脚底外翻', 'Seated Band Sole Turn-Out')
reminders(i, [{'afterRep': 3, 'role': 'form', 'zh': '膝盖不动，只翻脚底', 'en': 'Knee still, sole turns out', 'from': ['cue1', 'commonErrors[0]']}], 9)
i = 'h-seated-band-hip-external-rotation'
set_dose(i, restSeconds=30)
rename(i, '坐椅弹力带小腿向里摆', 'Seated Band Shin Swing-In')
reminders(i, [{'afterRep': 3, 'role': 'form', 'zh': '只摆小腿，膝盖不动', 'en': 'Shin swings, knee stays', 'from': ['cue1', 'commonErrors[0]']}], 9)

# ======================= P2 (hark.md) =======================
rename('t-straddle-active-lift', '分腿坐手放身侧抬腿', 'Straddle Leg Lift, Hands at Sides')
rename('t-seated-straddle-lift-1leg', '分腿坐手撑腿边抬腿', 'Straddle Leg Lift, Hands by Leg')
log('t-seated-straddle-lift-1leg', '与 t-straddle-active-lift 改名区分（手放身侧停两秒 vs 手撑在抬的腿两边、每次转向），休息同为 45 s')
rename('t-planche-lean', '俄挺前倾入门', 'Beginner Planche Lean')
rename('t-planche-lean-hold', '前倾支撑（手指朝外）', 'Planche Lean Hold (Fingers Out)')
set_dose('t-planche-lean', restSeconds=60)
set_dose('t-planche-lean-hold', restSeconds=60)
rename('t-pseudo-planche-pushup', '伪俄挺俯卧撑（指尖偏后）', 'Pseudo Planche Push-Up (Fingers Angled Back)')
cue('t-pseudo-planche-pushup', 'cue2', '手放在腰两侧，指尖朝外再稍微偏向脚；手腕不舒服就换指尖朝外的版本。',
    'Hands by your waist, fingertips turned out and angled slightly toward your feet; if your wrists complain, use the fingers-out version.', '指尖朝外')
log('t-pseudo-planche-pushup', '要领 2 按动画写清指尖朝外偏后（约 100°），与 v2（约 60°）区分')
rename('h-tabletop-fingers-out', '桌面式后撑抬髋（手腕友好版）', 'Reverse Tabletop Bridge (Wrist-Friendly)')
t('h-tabletop-fingers-out')['reviewStatus'] = 'ai-reviewed-r3-needs-user-review'
tags_list('h-tabletop', 'alternatives', add=['h-tabletop-fingers-out'])
tags_list('h-tabletop-fingers-out', 'alternatives', add=['h-tabletop'])
rename('t-reverse-plank-hold-fingers-out', '直腿后撑静态（手腕友好版）', 'Reverse Plank Hold (Wrist-Friendly)')
t('t-reverse-plank-hold-fingers-out')['reviewStatus'] = 'ai-reviewed-r3-needs-user-review'
rename('t-wide-side-squat-shift', '宽距侧蹲（一腿伸直）左右移', 'Straight-Leg Side Squat Shift')
set_dose('t-wide-side-squat-shift', sets=2, reps=6)
vg = t('t-wide-side-squat-shift')['voiceGuide']
vg['reminders'][-1]['afterRep'] = 5
cue('n-squat-shift', 'cue3', '两手在胸前合十，两膝都弯着、屁股一直低着，弯得多的那边膝盖对着脚尖。',
    'Palms together at your chest, both knees bent and hips staying low; the deeper knee tracks over your toes.', '合十')
log('n-squat-shift', '要领 3 写明两膝都弯、屁股不起，和宽距侧蹲（一腿伸直）区分')
rename('t-standing-scalene-stretch', '手按锁骨歪头拉前侧颈', 'Collarbone-Hold Front Neck Stretch')
i = 'n-thomas-test'
rename(i, '仰卧单膝抱胸', 'Supine Single Knee-to-Chest')
t(i)['purpose'] = S('仰卧抱住一边膝盖，轻轻拉开另一侧胯前面', 'Hug one knee on your back to gently stretch the front of the other hip.')
cue(i, 'cue2', '伸直那条腿放松，让它自然贴向地面。', 'Let the straight leg relax and settle toward the floor.', '离开了就是')
cue(i, 'cue4', '肩膀和后脑勺放松贴地，别耸着肩去抱。', "Keep your shoulders and head relaxed on the floor; don't shrug to hug.", '记住')
log(i, '要领 2、4 删掉检测说明，改成练习提示')
rename('t-flare-side-hold', '直臂侧撑抬腿定格')
cue('h-step-jack', 'cue3', '收脚放下手，换另一只脚往旁边迈；左右各迈一次记 1 下。',
    'Step in as your arms come down, then step out with the other foot; one step to each side makes one.', '下一次')
t('h-step-jack')['cues'] = [c for c in t('h-step-jack')['cues'] if c['id'] != 'cue4']
log('h-step-jack', '计数说法统一到要领 3，删掉重复的要领 4')
cue('n-leg-circles', 'cue3', '画一圈算 1 下，前 2 下顺时针、后 2 下逆时针，胯一要转就停。',
    'One circle counts as one: two clockwise, then two counterclockwise. Stop before your hips roll.', '交叉')
log('n-leg-circles', '要领 3 删掉含义不清的「交叉」')
cue('t-seated-straddle-ext', 'cue1', '两脚离地，屈膝把脚收到身前，再伸直向两边分开',
    'Feet up: tuck your knees in, then straighten your legs wide', '收回来')
log('t-seated-straddle-ext', '主提示改清动作路线')
phases('n-passive-middle-split', hold=4.0)
log('n-passive-middle-split', '保持 2 → 4 s（一下 8 s，保持再长会超出一下 8 s 上限；改计时模式要重定语音，本轮不做）')
i = 'h-wall-single-leg-tibialis-long-hold'
set_dose(i, reps=6)
phases(i, hold=5.0)
cue(i, 'cue3', '勾到最高停五秒，再一点点放下，别拍地。', 'Hold the toes up for five seconds, then lower them without slapping.', '停两秒')
vg = t(i)['voiceGuide']
vg['reminders'][1]['afterRep'] = 4
vg['reminders'][-1]['afterRep'] = 5
tags_list(i, 'alternatives', remove=['h-tib-raise'])
phases('h-standing-arm-extension-stretch', hold=5.0)
i = 'h-standing-wrist-extensor-stretch'
phases(i, hold=5.0)
t(i)['commonErrors'] = [S('肩膀跟着耸起来', 'Shoulder creeping up toward your ear.'),
                        S('手腕弯到刺疼还往下弯', 'Bending the wrist into sharp pain and still pushing.')]
log(i, '常见错误写具体')
set_dose('n-seated-straddle-active-fold', restSeconds=30)
# h-suitcase-march: timed hold -> counted alternate march per hand
i = 'h-suitcase-march'
a = t(i)
a['defaultDose'] = {'mode': 'reps', 'sets': 2, 'reps': 10, 'restSeconds': 30}
a['training'] = {'kind': 'rep_alternate', 'leadSeconds': 1,
                 'phases': [{'id': 'go', 'seconds': 1.0}, {'id': 'hold', 'seconds': 0.5}, {'id': 'back', 'seconds': 1.0}],
                 'perSide': 'each-side-separately', 'repUnit': 'left+right', 'source': 'real-tempo r3'}
cue(i, 'cue3', '膝盖不用抬太高，先把重心挪到站着那条腿再抬；左右各抬一次记 1 下。',
    'Knee only a little high. Shift onto your standing leg first, then lift; one lift each side counts as one.', '膝盖不用')
cue(i, 'cue4', '一只手提着做完所有组，再换另一只手做一样的组数和次数。',
    'Finish all sets with the weight in one hand, then match the sets and reps with the other hand.', '走满时间')
old = a['voiceGuide']
a['voiceGuide'] = {
    'format': old['format'], 'status': old['status'], 'mode': 'reps', 'speechRate': old['speechRate'],
    'sharedVocabulary': old['sharedVocabulary'], 'repSeconds': 5.0, 'repUnit': 'left+right', 'phaseCues': 'none',
    'count': {'key': 'n.{rep}', 'at': 'rep-end'},
    'reminders': [
        {'afterRep': 2, 'role': 'form', 'zh': '两边胯一样高，抬腿时不往下掉', 'en': 'Hips level, no dropping on the lift', 'from': ['cue1', 'commonErrors[1]']},
        {'afterRep': 5, 'role': 'form', 'zh': '身子别往哑铃那边歪', 'en': "Don't lean toward the weight", 'from': ['commonErrors[0]', 'cue2']},
        {'afterRep': 9, 'key': 'p.last_rep'}],
    'before': ['p.right_first'],
    'afterSet': {'moreSets': ['p.rest', 'sec.30'], 'allDone': ['p.nice'], 'sideDone': ['p.switch_left']},
    'sides': {'order': ['right', 'left'], 'perSide': 'each-side-separately', 'note': '一侧全部组做完再换边'},
}
log(i, '计时 3×30 s → 每手 2 组 × 10 次（左右各抬一次记 1 下，rep_alternate 一下 5.0 s），休息 30 s；语音改报数 + 两句要领（沿用原句）')
for i, c, zh, en in (
        ('hip-flexors-B', 'cue3', '弹力带两头分别套在两只脚背上（或一头踩在支撑脚下），抬完把脚放回原来的位置。',
         'Loop the band over both feet (or pin one end under the standing foot); after each lift, put the foot back on its spot.'),
        ('quadriceps-B', 'cue2', '弹力带一头固定在身前膝盖高度的结实处，另一头套在膝盖后面，膝盖微弯开始。',
         'Anchor the band to something solid at knee height in front of you, loop it behind your knee, and start with a slight bend.'),
        ('t-spanish-squat', 'cue2', '粗弹力带一头固定在身前膝盖高度的结实处，套在两膝后面，往后退到绷紧。',
         "Anchor a heavy band to something solid at knee height in front, loop it behind both knees and step back until it's tight.")):
    cue(i, c, zh, en)
    log(i, f'{c} 写清弹力带怎么套 / 固定在哪')
# band actions that need a fixed anchor (text already says where): add door-anchor equipment (h-band-pallof stays untouched)
for i in ('quadriceps-B', 'rotator-cuff-B', 't-spanish-squat', 'h-band-chest-fly', 'h-band-face-pull', 'h-band-hip-extension',
          'h-band-shoulder-ir', 'h-band-standing-abduction', 'h-band-standing-adduction', 'h-band-stepout',
          'h-band-straight-leg-raise', 'h-band-triceps-pressdown', 'lats-B', 'obliques-B'):
    add_equipment(i, 'door-anchor')
for i, d in (('h-staggered-pushup', 2), ('t-prone-y-raise', 1), ('triceps-B', 2), ('s-frog', 2)):
    difficulty(i, d)
tags_list('t-straddle-planche', 'regressions', add=['t-tuck-planche', 't-planche-lean'])
tags_list('t-tuck-planche', 'regressions', add=['t-planche-lean'])
tags_list('hip-abductors-B', 'regressions', remove=['hip-abductors-C'])
for i, x in (('h-straight-leg-table-inverted-row', 'h-self-resisted-row'), ('h-supine-active-straight-leg-raise', 'h-supine-active-hamstring-stretch'),
             ('h-supine-overhead-arm-raise', 'h-wall-angel'), ('h-supine-straddle-upper-back-shift', 't-supine-straddle-open-close'),
             ('h-supine-toe-reach-crunch', 'h-crunch'), ('h-tall-kneeling-overhead-reach', 'h-half-kneeling-overhead-reach'),
             ('h-wall-half-kneeling-thoracic-sweep', 'h-open-book'), ('t-hollow-flutter-kick', 'abs-A'), ('t-hollow-rock', 'abs-A')):
    tags_list(i, 'alternatives', remove=[x])
tags_list('h-supine-band-march', 'regressions', add=['h-supine-toe-tap'], remove=['o-supported-march'])
tags_list('h-supine-band-march', 'alternatives', remove=['o-supported-march'])


# ======================= write =======================
def sha_lf(p):
    return hashlib.sha256(Path(p).read_bytes().replace(b'\r\n', b'\n')).hexdigest()


for i, a in T.items():
    if i in LOG:
        a.setdefault('review', {})['userFixR1'] = {'source': 'tools/audit-r1/user-review/{qua,hark}.md（mhgd 定夺 2026-12-05）',
                                                   'changes': LOG[i]}
    (TXT / f'{i}.json').write_text(json.dumps(a, ensure_ascii=False, indent=1) + '\n', 'utf-8')
for i in set(T) | set(G):
    tg = g(i)
    tg['source']['text'] = f'catalog/production/v3-text/{i}.json'
    tg['source']['textSha256Lf'] = sha_lf(TXT / f'{i}.json')
    (TAGS / f'{i}.json').write_text(json.dumps(tg, ensure_ascii=False, indent=2) + '\n', 'utf-8')
out = ROOT / 'tools/audit-r1/user-fix-r1/changes.json'
out.write_text(json.dumps(LOG, ensure_ascii=False, indent=1) + '\n', 'utf-8')
print(len(T), 'texts', len(G), 'tags', sum(len(v) for v in LOG.values()), 'changes')
