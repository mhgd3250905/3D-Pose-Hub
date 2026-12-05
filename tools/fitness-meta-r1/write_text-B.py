#!/usr/bin/env python3
"""fitness-meta-r1 batch B (qua line, 11 actions): rewrite catalog/production/v3-text/<id>.json to STYLE r3 + §8 + §9 with real-tempo training."""
import json
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]
TD = REPO / 'catalog/production/v3-text'
C = lambda i, zh, en, p=False: {'id': f'cue{i}', 'primary': p, 'text': {'zh': zh, 'en': en}}
B = lambda zh, en: {'zh': zh, 'en': en}
R = lambda n, role, zh, en, frm: {'afterRep': n, 'role': role, 'zh': zh, 'en': en, 'from': frm}
COMMON = '（qua 批次 B，2026-12-05）：草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写'

A = {}
A['h-supine-band-march'] = dict(
 name=B('仰卧套脚弹力带交替提膝', 'Supine Mini-Band March'),
 purpose=B('练肚子和大腿根前面，躺着腰贴地就能练', 'Trains your abs and the front of your hips with your back flat on the floor.'),
 cues=[C(1, '腰贴住地，一条腿把膝盖往胸口提', 'Keep your back on the floor and lift one knee toward your chest', True),
       C(2, '弹力带套在两只脚的脚心，另一只脚踩实地，别被带子拽起来。', 'Band round both arches; the other foot stays planted, don\'t let the band lift it.'),
       C(3, '右腿先提，左右各提一回才记 1 次。', 'Right knee goes first; one lift on each side counts as one.')],
 commonErrors=[B('提膝时腰拱起来，腰下面能塞进一只手', 'Back arching off the floor as the knee comes up.'),
               B('膝盖甩上去，带子一松脚又砸回地上', 'Swinging the knee up and letting the foot slap back down.')],
 cautions=[B('腰发酸时膝盖提低一点，或先不套带子练', 'If your lower back gets achy, lift the knee lower or try it without the band.')],
 tags=dict(category='strength', activeMuscles=['abs', 'hip-flexors'], synergistMuscles=['obliques'], equipment=['mini-band', 'mat'], position='supine', difficulty=2),
 unilateral=True, startingSide='right', defaultDose=dict(mode='reps', sets=3, reps=10, restSeconds=45),
 phases=dict(start=B('腰贴住地', 'Back flat'), peak=B('膝盖提起', 'Knee up'), end=B('脚踩回地', 'Foot down')),
 kind='rep_alternate', ph=[1.0, 0.5, 1.0], perSide='alternate',
 rem=[R(2, 'form', '腰一直贴着地，别拱起来', 'Keep your lower back on the floor', ['commonErrors[0]']),
      R(5, 'halfway', '踩地那只脚别被带子拽起来', 'Planted foot stays down against the band', ['cue2'])],
 changes=['左右轮流提膝：unilateral true、startingSide right（spec 0.3–3.3 s 右膝先提）、rep_alternate、repUnit left+right，剂量每侧 10 次',
          '节奏按真实带练：一侧一下 2.5 s（提膝 1.0 / 顶点 0.5 / 放下 1.0），不照动画 4 s；一左一右计 1 次 = 5.0 s',
          '草稿 rep_hold 改 rep_alternate（动画就是左右轮流）；协同肌去掉 glute-max'],
 flags=[], cover=(1.8, 'spec stillAt：右膝提到最高（spec 1.5–2.1 s 顶点停留中点）'))

A['h-db-side-bend'] = dict(
 name=B('单手哑铃站姿侧屈', 'Standing One-Dumbbell Side Bend'),
 purpose=B('练腰两侧，身子往旁边弯得下去、也拉得回来', 'Works the sides of your waist so you can bend sideways and pull yourself back up.'),
 cues=[C(1, '胯不动，上身往哑铃那边弯，靠另一侧腰拉回来', 'Hips still, bend toward the dumbbell and pull up with the other side of your waist', True),
       C(2, '哑铃贴着大腿外侧往下滑，弯到另一侧腰有点拉就够。', 'Slide the dumbbell down the outside of your thigh until the other side feels a stretch.'),
       C(3, '像夹在两块玻璃中间弯，别往前趴、别往后仰。', 'Bend like you\'re between two panes of glass: no leaning forward or back.')],
 commonErrors=[B('弯的时候胯往另一边顶出去', 'Pushing the hips out the other way as you bend.'),
               B('身子往前趴，或者顺势扭过去', 'Leaning forward or twisting as you go down.')],
 cautions=[B('腰侧弯着发紧时弯小一点，换轻一点的哑铃', 'If your side feels pinched, bend less and use a lighter dumbbell.')],
 tags=dict(category='strength', activeMuscles=['obliques'], synergistMuscles=['core', 'forearms'], equipment=['dumbbell'], position='standing', difficulty=1),
 unilateral=True, startingSide='right', defaultDose=dict(mode='reps', sets=3, reps=12, restSeconds=45),
 phases=dict(start=B('往侧边弯', 'Bend sideways'), peak=B('腰侧拉开', 'Feel the side'), end=B('拉回站直', 'Stand tall')),
 kind='rep_updown', ph=[1.5, 0.5, 1.5], perSide='each-side-separately',
 rem=[R(2, 'form', '胯别跟着往外顶', 'Keep your hips in place', ['commonErrors[0]']),
      R(6, 'halfway', '别往前趴，也别扭身子', 'No leaning forward or twisting', ['cue3', 'commonErrors[1]'])],
 changes=['单侧分开做：右手拿哑铃先做完每侧 12 次再换左手（spec 哑铃在右手）；站着换手不加 sideSwitchSeconds',
          '节奏按真实带练：一下 3.5 s（侧弯 1.5 / 停 0.5 / 拉回 1.5），不照动画 5 s；顶点 <0.8 s 用 rep_updown',
          '难度 2 → 1（轻哑铃站姿侧弯入门可做）；去掉草稿「低头歪头」一条，cues 4 → 3'],
 flags=['难度由草稿 2 改 1（入门就能做），如需保留 2 请定'], cover=(2.2, 'spec stillAt：弯到最低、哑铃滑到大腿外侧（spec 2.0–2.4 s 停留中点）'))

A['h-towel-overhead-side-bend'] = dict(
 name=B('毛巾过头侧屈', 'Towel Overhead Side Bend'),
 purpose=B('拉开身体两侧，从腋下到腰侧都松一松', 'Stretches the sides of your body from your armpits down to your waist.'),
 cues=[C(1, '毛巾拉直举过头，胯不动，上身往一边弯', 'Towel tight overhead, hips still, bend your upper body to one side', True),
       C(2, '两只手一直往外拽毛巾，手臂贴着耳朵跟着一起弯。', 'Keep pulling the towel apart and let your arms travel with your ears.'),
       C(3, '先弯右边再弯左边，两边都弯过才数 1 次。', 'Bend right, then left; it\'s one rep once you\'ve done both sides.')],
 commonErrors=[B('胯往旁边滑，弯的其实是腿不是腰', 'Hips sliding sideways so the bend comes from your legs.'),
               B('毛巾松了，手臂掉到脸前面', 'Towel going slack and arms drifting in front of your face.')],
 cautions=[B('肩膀举不上去时两手握宽一点，别硬往上举', 'If your shoulders won\'t go overhead, grip the towel wider instead of forcing it.')],
 tags=dict(category='mobility', activeMuscles=['obliques'], synergistMuscles=['lats'], equipment=['towel'], position='standing', difficulty=1),
 unilateral=True, startingSide='right', defaultDose=dict(mode='reps', sets=2, reps=8, restSeconds=30),
 phases=dict(start=B('举巾侧弯', 'Bend over'), peak=B('停在侧边', 'Feel the stretch'), end=B('回到站直', 'Stand tall')),
 kind='rep_alternate', ph=[1.0, 1.0, 1.0], perSide='alternate',
 rem=[R(2, 'form', '毛巾一直拽直，别让它松下来', 'Keep pulling the towel tight', ['cue2', 'commonErrors[1]']),
      R(5, 'halfway', '胯别往旁边滑，弯在腰上', 'Hips stay put, bend at the waist', ['commonErrors[0]'])],
 changes=['左右轮流：startingSide right（spec 前半段右弯）、rep_alternate、repUnit left+right，剂量每侧 8 次、2 组、休 30 秒（活动类）',
          '节奏按真实带练：一侧一下 3.0 s（侧弯 1.0 / 停 1.0 / 回正 1.0），不照动画 4.25 s 的 2 秒停留；一左一右 = 6.0 s',
          '草稿 kind rep_hold + perSide alternate 改 rep_alternate；协同肌去掉 core'],
 flags=[], cover=(2.0, 'spec stillAt：右弯停留中段（spec 1.15–3.15 s 停留）'))

A['h-db-horse-stance-lateral-raise'] = dict(
 name=B('马步双哑铃侧平举', 'Horse Stance Dumbbell Lateral Raise'),
 purpose=B('练肩膀两侧，同时蹲住马步练大腿', 'Builds the sides of your shoulders while the horse stance works your thighs.'),
 cues=[C(1, '马步蹲住别起，两臂往两边抬到肩膀高', 'Stay low in the stance and raise both arms out to shoulder height', True),
       C(2, '手肘微微弯着，抬到和肩一样平就停，别往上耸肩。', 'Elbows slightly bent; stop level with your shoulders, no shrugging.'),
       C(3, '膝盖往外撑着对准脚尖，屁股像坐在一张矮凳上。', 'Push your knees out over your toes, like sitting on a low stool.')],
 commonErrors=[B('举到最高时肩膀耸到耳朵边', 'Shoulders creeping up to your ears at the top.'),
               B('举着举着人站起来了，马步越蹲越高', 'Slowly standing up out of the stance as the set goes on.')],
 cautions=[B('膝盖不舒服就蹲高一点，哑铃换轻的', 'If your knees complain, stand a bit higher and use lighter dumbbells.')],
 tags=dict(category='strength', activeMuscles=['deltoids'], synergistMuscles=['quadriceps', 'adductors', 'glutes'], equipment=['dumbbell'], position='standing', difficulty=2),
 unilateral=False, defaultDose=dict(mode='reps', sets=3, reps=10, restSeconds=45),
 phases=dict(start=B('两臂侧抬', 'Raise out'), peak=B('抬到肩平', 'Shoulder height'), end=B('手臂放下', 'Lower down')),
 kind='rep_updown', ph=[1.2, 0.5, 1.8],
 rem=[R(2, 'form', '肩膀别往耳朵边耸', 'Keep shoulders away from ears', ['commonErrors[0]']),
      R(6, 'halfway', '屁股一直坐在矮凳高度', 'Stay sitting on that low stool', ['cue3', 'commonErrors[1]'])],
 changes=['节奏按真实带练：一下 3.5 s（侧抬 1.2 / 停 0.5 / 放下 1.8），不照动画 4 s；草稿 kind rep（非法值）改 rep_updown',
          '协同肌加 glutes（马步蹲住）；cues 4 → 3，去掉「腰部或肩膀不舒服就停下」套话'],
 flags=[], cover=(1.8, 'spec stillAt：两臂平举到肩高（spec 1.6–2.1 s 顶点停留）'))

A['h-db-standing-alternating-front-raise'] = dict(
 name=B('站姿哑铃交替前平举', 'Standing Alternating Dumbbell Front Raise'),
 purpose=B('练肩膀前面，一次只抬一边，更容易站稳不晃', 'Builds the front of your shoulders, one arm at a time so it\'s easier to stay still.'),
 cues=[C(1, '手臂伸直往前抬到肩膀高，身子别往后仰', 'Raise a straight arm forward to shoulder height without leaning back', True),
       C(2, '掌心朝下，抬到和肩一样平就够，别举过头。', 'Palm down; stop level with your shoulder, not overhead.'),
       C(3, '右手先抬，左右手都抬过一回算 1 次。', 'Right arm first; it\'s one rep once each arm has had a go.')],
 commonErrors=[B('靠身子往后一仰把哑铃甩上去', 'Leaning back to swing the dumbbell up.'),
               B('抬手那边的肩膀跟着往上耸', 'Shrugging the shoulder on the lifting side.')],
 cautions=[B('肩膀前面疼就抬低一点，抬到胸口高也行', 'If the front of your shoulder hurts, only lift to chest height.')],
 tags=dict(category='strength', activeMuscles=['deltoids'], synergistMuscles=['serratus', 'core'], equipment=['dumbbell'], position='standing', difficulty=1),
 unilateral=True, startingSide='right', defaultDose=dict(mode='reps', sets=3, reps=10, restSeconds=45),
 phases=dict(start=B('手臂前抬', 'Raise forward'), peak=B('和肩一样平', 'Level with shoulder'), end=B('放回腿前', 'Back to thigh')),
 kind='rep_alternate', ph=[1.2, 0.4, 1.6], perSide='alternate',
 rem=[R(2, 'form', '身子站直，别往后仰着借力', 'Stand tall, no leaning to lift', ['commonErrors[0]']),
      R(5, 'halfway', '抬到和肩一样平就够了', 'Shoulder height is high enough', ['cue2'])],
 changes=['左右轮流：startingSide right、rep_alternate、repUnit left+right，剂量每侧 10 次',
          '节奏按真实带练：一侧一下 3.2 s（前抬 1.2 / 停 0.4 / 放下 1.6），不照动画 4 s；一左一右 = 6.4 s',
          '协同肌 chest 改 serratus/core（前平举主要靠肩前束，胸只是辅助）'],
 flags=[], cover=(1.8, 'spec stillAt：右臂平举到肩高（spec 1.6–2.1 s 顶点停留）'))

A['h-horse-stance-twist-reach'] = dict(
 name=B('马步前平举转体', 'Horse Stance Twist Reach'),
 purpose=B('练腰两侧转身的力量，同时蹲马步练大腿', 'Trains your waist to turn while the horse stance works your thighs.'),
 cues=[C(1, '膝盖和胯朝前不动，只转胸口带着手臂走', 'Knees and hips face forward; turn only your chest and arms', True),
       C(2, '两臂伸直平举在胸前，像捧着一个大箱子，转的时候别掉下来。', 'Arms straight out in front like holding a big box; don\'t let them drop as you turn.'),
       C(3, '先转右再转左，两边都转到才算 1 次。', 'Turn right, then left; both directions together make one rep.')],
 commonErrors=[B('转身时膝盖也跟着往里倒', 'Knees caving in as you turn.'),
               B('手臂越转越低，箱子快掉了', 'Arms sinking lower with every turn.')],
 cautions=[B('腰拧着不舒服就转小一点，胸口朝斜前方就够', 'If your back feels twisted, turn less; chest facing a front corner is plenty.')],
 tags=dict(category='strength', activeMuscles=['obliques', 'quadriceps'], synergistMuscles=['adductors', 'deltoids', 'glutes'], equipment=[], position='standing', difficulty=2),
 unilateral=True, startingSide='right', defaultDose=dict(mode='reps', sets=3, reps=8, restSeconds=45),
 phases=dict(start=B('胸口转开', 'Turn'), peak=B('转到侧边', 'Turned'), end=B('转回正面', 'Face front')),
 kind='rep_alternate', ph=[1.2, 0.6, 1.2], perSide='alternate',
 rem=[R(2, 'form', '膝盖朝前，别跟着胸口转', 'Knees face forward, only the chest turns', ['cue1', 'commonErrors[0]']),
      R(5, 'halfway', '手臂一直平举，别越转越低', 'Keep your arms level as you turn', ['commonErrors[1]'])],
 changes=['左右轮流：startingSide right（spec 前半段右转）、rep_alternate、repUnit left+right，剂量每侧 8 次',
          '节奏按真实带练：一侧一下 3.0 s（转 1.2 / 停 0.6 / 转回 1.2），不照动画 5.33 s；一左一右 = 6.0 s',
          '协同肌加 glutes；去掉草稿「转得太快」一条（节奏不进文案）'],
 flags=[], cover=(2.5, 'spec stillAt：右转到位、胸口朝右（spec 1.9–2.9 s 停留中段）'))

A['h-split-stance-overhead-reach'] = dict(
 name=B('分腿站双臂上举', 'Split Stance Overhead Reach'),
 purpose=B('练手臂往上举的范围，举过头时腰也不往前顶', 'Opens up your overhead reach and teaches you to lift your arms without arching your back.'),
 cues=[C(1, '前后分腿站好，两臂伸直举过头，肋骨往下收', 'Stand in a split stance, reach both arms overhead, ribs down', True),
       C(2, '前脚整个踩实，后脚跟抬起；两脚左右留一拳宽，别踩成一条线。', 'Front foot flat, back heel up; keep your feet a fist apart side to side, not on one line.'),
       C(3, '左脚在前先做完一侧，再换右脚在前。', 'Left foot forward for the first side, then switch to the right foot forward.')],
 commonErrors=[B('手一举过头，肚子就往前挺、腰往后折', 'Belly pushing forward and back arching as the arms go up.'),
               B('举手时肩膀跟着耸到耳朵边', 'Shoulders shrugging up to your ears as you reach.')],
 cautions=[B('肩膀卡着举不直时，举到能举的高度就停', 'If your shoulders feel blocked, stop where your arms go comfortably.')],
 tags=dict(category='mobility', activeMuscles=['deltoids', 'core'], synergistMuscles=['upper-back', 'glutes'], equipment=[], position='standing', difficulty=1),
 unilateral=True, startingSide='left', defaultDose=dict(mode='reps', sets=2, reps=8, restSeconds=30),
 phases=dict(start=B('两臂上举', 'Reach up'), peak=B('举过头顶', 'Overhead'), end=B('手臂放下', 'Arms down')),
 kind='rep_hold', ph=[1.2, 1.0, 1.3], perSide='each-side-separately',
 rem=[R(2, 'form', '肋骨往下收，别挺肚子', 'Ribs down, belly stays in', ['cue1', 'commonErrors[0]']),
      R(5, 'halfway', '肩膀往下沉，别挤着耳朵', 'Arms up, shoulders stay low', ['commonErrors[1]'])],
 changes=['单侧分开做：左脚在前（spec 前半段 A 姿势）先做完每侧 8 次再换右脚在前；站着踏步换脚不加 sideSwitchSeconds',
          '节奏按真实带练：一下 3.5 s（上举 1.2 / 头顶停 1.0 / 放下 1.3），不照动画 5.33 s；顶点 ≥0.8 s 用 rep_hold；草稿 kind rep（非法值）改掉',
          '剂量 3×10 → 2×每侧 8、休 30 秒（活动类）'],
 flags=['动画每举一次就踏步换一次前脚；真实带练按一侧做完再换（each-side-separately），换脚步骤只当演示。若要照动画每下换脚，需改 rep_alternate',
        'startingSide 指在前的那只脚（left）'],
 cover=(2.0, '双臂举过头顶停留中点（spec 1.5–2.5 s）；spec stillAt 1.5 s 是刚到顶，未采用'))

A['h-tall-kneeling-overhead-reach'] = dict(
 name=B('跪立双臂上举', 'Tall-Kneeling Overhead Reach'),
 purpose=B('跪着把腿和屁股锁住，专练举手过头时腰不往前顶', 'Kneeling takes your legs out of it so you practise reaching overhead without arching your back.'),
 cues=[C(1, '跪直夹紧屁股，两臂伸直举过头顶', 'Kneel tall, squeeze your butt and reach both arms overhead', True),
       C(2, '先平举到肩高，再接着往上举，手臂贴到耳朵边。', 'Raise to shoulder height first, then on up beside your ears.'),
       C(3, '从膝盖到头顶一条直线，屁股别往脚跟坐。', 'Knees to head in one line; don\'t sit back toward your heels.')],
 commonErrors=[B('手举高了，肋骨跟着往前翻、腰塌下去', 'Ribs flaring and lower back sagging as the arms go up.'),
               B('屁股往后坐，人跪不直', 'Hips drifting back so you\'re not kneeling tall.')],
 cautions=[B('膝盖跪着疼就多垫一层垫子或叠条毛巾', 'If your knees hurt, put a folded towel or extra mat under them.')],
 tags=dict(category='mobility', activeMuscles=['deltoids', 'core'], synergistMuscles=['glutes', 'upper-back'], equipment=['mat'], position='kneeling', difficulty=1),
 unilateral=False, defaultDose=dict(mode='reps', sets=2, reps=10, restSeconds=30),
 phases=dict(start=B('向前平举', 'Raise forward'), peak=B('举过头顶', 'Overhead'), end=B('两臂放下', 'Arms down')),
 kind='rep_hold', ph=[1.5, 1.0, 1.5],
 rem=[R(2, 'form', '屁股夹紧，人别往后坐', 'Squeeze your butt, stay kneeling tall', ['cue3', 'commonErrors[1]']),
      R(5, 'halfway', '肋骨别往前翻，腰别塌', 'Ribs down, no sagging lower back', ['commonErrors[0]'])],
 changes=['节奏按真实带练：一下 4.0 s（平举再上举 1.5 / 头顶停 1.0 / 放下 1.5），不照动画 5 s；顶点 ≥0.8 s 用 rep_hold；草稿 kind rep（非法值）改掉',
          '剂量 3×10 → 2×10、休 30 秒（活动类）；cues 4 → 3'],
 flags=[], cover=(2.9, 'spec stillAt：双臂举过头顶停留中点（spec 2.4–3.4 s）'))

A['h-half-kneeling-overhead-reach'] = dict(
 name=B('半跪双臂上举', 'Half-Kneeling Overhead Reach'),
 purpose=B('半跪着拉长胯前面，同时练举手过头腰不往前顶', 'Half kneeling stretches the front of your hip while you practise reaching overhead without arching.'),
 cues=[C(1, '跪着那条腿的屁股夹紧，两臂伸直举过头', 'Squeeze the butt on the kneeling side and reach both arms overhead', True),
       C(2, '前脚整个踩地、前膝弯成直角；后膝、小腿和脚背贴垫子。', 'Front foot flat with the knee at a right angle; back knee, shin and foot on the mat.'),
       C(3, '右脚在前先做完一侧，再换左脚在前。', 'Right foot forward for the first side, then switch to the left foot forward.')],
 commonErrors=[B('举手时腰往前顶，胯前面反倒没拉到', 'Arching your back as you reach, so the front of the hip never stretches.'),
               B('上身往前倾，或者往一边歪', 'Leaning forward or tipping to one side.')],
 cautions=[B('跪着的膝盖疼就垫条毛巾；晃的话两脚左右再分开点', 'Pad the kneeling knee with a towel; widen your feet side to side if you wobble.')],
 tags=dict(category='mobility', activeMuscles=['deltoids', 'core'], synergistMuscles=['glutes', 'hip-flexors'], equipment=['mat'], position='half-kneeling', difficulty=1),
 unilateral=True, startingSide='right', defaultDose=dict(mode='reps', sets=2, reps=8, restSeconds=30),
 phases=dict(start=B('两臂上举', 'Reach up'), peak=B('举到头顶', 'Arms overhead'), end=B('手臂放下', 'Arms down')),
 kind='rep_hold', ph=[1.5, 1.0, 1.5], perSide='each-side-separately', switch=10,
 rem=[R(2, 'form', '跪着那边的屁股一直夹紧', 'Keep the kneeling-side butt squeezed', ['cue1']),
      R(5, 'halfway', '上身立直，别往前倾', 'Stay tall, no leaning forward', ['commonErrors[1]'])],
 changes=['单侧分开做：右脚在前（spec 前半段左膝跪地、右脚在前）先做完每侧 8 次再换；换跪姿方向加 sideSwitchSeconds 10',
          '节奏按真实带练：一下 4.0 s（上举 1.5 / 头顶停 1.0 / 放下 1.5），不照动画 5.33 s；顶点 ≥0.8 s 用 rep_hold；草稿 kind rep（非法值）改掉',
          '体位 kneeling → half-kneeling；协同肌 upper-back 换 hip-flexors（半跪拉胯前）；文案去掉「骨盆后倾」'],
 flags=['动画每举一次就经跪直换一次前腿；真实带练按一侧做完再换（each-side-separately + sideSwitchSeconds 10），换腿步骤只当演示',
        'startingSide 指在前的那只脚（right，即左膝跪地）；草稿 source 写「left knee down first」与此一致'],
 cover=(2.0, 'spec stillAt：双臂举过头顶停留中点（spec 1.5–2.5 s）'))

A['h-reverse-tabletop-hip-lift'] = dict(
 name=B('反向桌面抬髋', 'Reverse Tabletop Hip Lift'),
 purpose=B('练屁股和大腿后面，手臂撑着还能把肩膀往后打开', 'Works your butt and hamstrings while your straight arms open the front of your shoulders.'),
 cues=[C(1, '手脚压住垫子，屁股往上顶到和肩、膝一样平', 'Press through hands and feet and lift your hips level with shoulders and knees', True),
       C(2, '手指朝着脚，手臂一直伸直，小腿竖在膝盖正下方。', 'Fingers toward your feet, arms straight, shins upright under your knees.'),
       C(3, '顶上去时肚子平得能放一碗水，整个人像张桌子。', 'At the top your belly is flat enough to balance a bowl of water, like a tabletop.')],
 commonErrors=[B('屁股没顶平就往下落', 'Dropping before the hips get level.'),
               B('肩膀缩到耳朵边，脖子往前探', 'Shoulders hunched to your ears, head poking forward.')],
 cautions=[B('手腕撑着疼就把手指转向身体两侧', 'If your wrists hurt, turn your fingers out to the sides.')],
 tags=dict(category='strength', activeMuscles=['glute-max', 'hamstrings'], synergistMuscles=['triceps', 'deltoids'], equipment=['mat'], position='seated', difficulty=2),
 unilateral=False, defaultDose=dict(mode='reps', sets=3, reps=10, restSeconds=45),
 phases=dict(start=B('推地顶髋', 'Lift hips'), peak=B('身体平直', 'Flat as a table'), end=B('坐回垫上', 'Sit down')),
 kind='rep_hold', ph=[1.2, 1.0, 1.5],
 rem=[R(2, 'form', '屁股顶到和膝一样平', 'Hips level with your knees', ['cue1', 'commonErrors[0]']),
      R(6, 'halfway', '肩膀离开耳朵，脖子别探', 'Shoulders down, head not poking', ['commonErrors[1]'])],
 changes=['用修正版 spec（qua/fitness-b12-hark @6b7c43eb，8.5 s / 255 帧）',
          '节奏按真实带练：一下 3.7 s（顶起 1.2 / 顶点停 1.0 / 坐回 1.5），不照动画 4.25 s；顶点 ≥0.8 s 用 rep_hold；草稿 kind rep（非法值）改掉',
          '去掉草稿「手脚在垫上滑动」一条和「做不舒服就停下」套话；cues 4 → 3'],
 flags=['main 已有 h-tabletop「桌面式后撑抬髋」（手和脚后跟推地把屁股抬到膝高，3×10），动作与本条很接近，名字不重但可能算同一动作，请开哥定是否两条都留'],
 cover=(2.0, 'spec stillAt：顶到桌面位、肩髋膝一线（spec 1.725–2.525 s 顶点停留）'))

A['h-pistol-box-squat'] = dict(
 name=B('单腿坐椅站起', 'Single-Leg Box Squat to Chair'),
 purpose=B('练单腿蹲起的力量，椅子帮你定深度、也能接住你', 'Builds one-leg squat strength, with a chair that shows you how low to go and catches you.'),
 cues=[C(1, '单腿站，屁股往后找椅子，碰到就站起来', 'On one leg, reach your hips back to the chair, touch, and stand up', True),
       C(2, '另一条腿伸在前面别落地，支撑腿膝盖对着脚尖。', 'Keep the other leg out in front off the floor; standing knee tracks over your toes.'),
       C(3, '屁股轻轻点到椅面就起，别整个坐实了再起。', 'Just tap the seat and rise; don\'t settle all the way down first.')],
 commonErrors=[B('最后一段撑不住，一屁股砸在椅子上', 'Losing it near the bottom and dropping onto the chair.'),
               B('起身时前面那只脚落地帮忙蹬', 'Putting the free foot down to push off.')],
 cautions=[B('单腿站不起来就换高一点的椅子，或垫个靠垫', 'If you can\'t stand up on one leg, use a higher chair or add a cushion.'),
           B('椅子靠墙放稳，别让它往后滑', 'Set the chair against a wall so it can\'t slide back.')],
 tags=dict(category='strength', activeMuscles=['quadriceps', 'glute-max'], synergistMuscles=['hip-abductors', 'adductors', 'calves'], equipment=['chair'], position='standing', difficulty=3),
 unilateral=True, startingSide='right', defaultDose=dict(mode='reps', sets=3, reps=5, restSeconds=60),
 phases=dict(start=B('屁股找椅', 'Sit back'), peak=B('轻点椅面', 'Tap the seat'), end=B('单腿站起', 'Stand up')),
 kind='rep_updown', ph=[2.5, 0.5, 1.5], perSide='each-side-separately',
 rem=[R(1, 'form', '前面那只脚一直悬着别落地', 'Free foot stays off the floor', ['cue2', 'commonErrors[1]']),
      R(3, 'halfway', '屁股点到椅面就走，别坐实', 'Tap the seat, don\'t settle in', ['cue3'])],
 changes=['Codex 动作（origin/qua/fitness-b3，spec h-pistol-box-squat-r2.js），文字按 STYLE r3 + §8 + §9 重写，补 voiceGuide',
          '节奏按真实带练：一下 4.5 s（下蹲找椅 2.5 / 轻点 0.5 / 站起 1.5），不照动画 5 s 里椅面停 1 s；轻点 <0.8 s 用 rep_updown',
          '剂量 2×5 → 3×每侧 5、休 60 秒；单侧分开做、站着换腿不加 sideSwitchSeconds；hip-abductors 由主动肌移到协同'],
 flags=['命名待开哥定：Codex 做的动作，id h-pistol-box-squat，暂用「单腿坐椅站起 / Single-Leg Box Squat to Chair」，与全库不重名',
        'sources 只列 r2 spec（recipe 指向 h-pistol-box-squat-r2.js；旧 h-pistol-box-squat.js 不在本分支）'],
 cover=(3.5, '单腿蹲到底、屁股点到椅面的停留中点（spec 3–4 s）；spec stillAt 3.0 s 是刚到底'))


def build(aid, a):
    old = json.loads((TD / f'{aid}.json').read_text('utf-8'))
    spec = json.loads(next(REPO.glob(f'catalog/production/*/recipes/{aid}.json')).read_text('utf-8'))['spec']
    phases = [{'id': i, 'seconds': s} for i, s in zip(('go', 'hold', 'back'), a['ph']) if s > 0]
    tr = {'kind': a['kind'], 'leadSeconds': 1, 'phases': phases}
    if a.get('perSide'): tr['perSide'] = a['perSide']
    if a['kind'] == 'rep_alternate': tr['repUnit'] = 'left+right'
    if a.get('switch'): tr['sideSwitchSeconds'] = a['switch']
    tr['source'] = 'real-tempo r3'
    one = round(sum(a['ph']) * (2 if a['kind'] == 'rep_alternate' else 1), 2)
    d = a['defaultDose']; N = d['reps']
    vg = {'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'reps',
          'speechRate': {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}, 'sharedVocabulary': 'catalog/voice-v2/script.json#common',
          'repSeconds': one}
    if a['kind'] == 'rep_alternate': vg['repUnit'] = 'left+right'
    vg.update({'phaseCues': 'none', 'count': {'key': 'n.{rep}', 'at': 'rep-end'}, 'reminders': a['rem'] + [{'afterRep': N - 1, 'key': 'p.last_rep'}]})
    if a.get('unilateral'):
        vg['before'] = ['p.right_first'] if a['startingSide'] == 'right' else []
    after = {'moreSets': ['p.rest', f"sec.{d['restSeconds']}"]}
    if a.get('perSide') == 'each-side-separately':
        after['sideDone'] = ['p.switch_left' if a['startingSide'] == 'right' else 'p.switch_right']
    after['allDone'] = ['p.nice']; vg['afterSet'] = after
    review = old.get('review') or {}
    review['r3'] = {'changes': [f'fitness-meta-r1{COMMON}'] + a['changes'], 'flags': a['flags'] + [f"difficulty {a['tags']['difficulty']} 只写在 v3-text 与 ai-tags（同值），未登记 candidates/index"]}
    t = {'format': 'pose-hub-action-text@1', 'id': aid, 'reviewStatus': 'ai-reviewed-r3-needs-user-review', 'sources': [spec],
         'name': a['name'], 'purpose': a['purpose'], 'cues': a['cues'], 'commonErrors': a['commonErrors'], 'cautions': a['cautions'],
         'tags': a['tags'], 'unilateral': a['unilateral']}
    if a['unilateral']: t['startingSide'] = a['startingSide']
    if 'alternative' in old: t['alternative'] = old['alternative']
    t.update({'defaultDose': d, 'phases': a['phases'], 'training': tr, 'review': review, 'voiceGuide': vg})
    (TD / f'{aid}.json').write_text(json.dumps(t, ensure_ascii=False, indent=1) + '\n', 'utf-8')


if __name__ == '__main__':
    for aid, a in A.items(): build(aid, a)
    print(','.join(A))
