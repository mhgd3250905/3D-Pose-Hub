#!/usr/bin/env python3
"""fitness-r14 (qua, 2026-12-06): copy of tools/fitness-meta-r1/meta_check.py; COVER_AT holds the r14 qua actions, output tools/fitness-r14-qua/meta.json
(merged per id with the rows already there, so the actions can be checked one at a time).
Self-check of training semantics + cover frame + scenes for fitness-meta-r1 actions -> tools/fitness-meta-r1/meta.json.

    python3 tools/fitness-r14-qua/meta_check.py --out /workspace/work/meta-r1-out --pulse <spec_pulse.json> --ids a,b,c

definitionComplete mirrors what tools/app-pack/build_r2_v41.py action_and_drill() (reused by build_r2_v43) reads and
require()s from v3-text + ai-tags: one primary cue, category/position/muscles/equipment/difficulty, defaultDose, cautions,
training, phases, commonErrors, voiceGuide, startingSide when unilateral, ai-tags scenes non-empty after the canonical
scene filter, text.py clean. Muscle/category/position codes are checked against the codes already used by published
r3 texts (the release taxonomy is not in the repo). coverFrame: see README.
"""
import argparse, glob, hashlib, json, sys
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / 'tools/action-package-v3'))
import text as T  # noqa: E402
SCENES = {'home', 'office', 'gym', 'outdoor', 'hotel'}   # catalog/ai-tags/vocabulary.json dimensions.scenes
# cover = representative peak frame (seconds into the loop); judged per action from the spec timeline, see README
COVER_AT = {'h-bear-to-squat': (3.1, 'spec stillAt：第 1 次深蹲底部停 1 s 段中点（2.6–3.6 s），脚跟落地踩成全脚掌、屁股坐到底、双臂向前伸，最能说明「熊式往后坐到深蹲」的落点；熊式起点见 keyFrames 0.25，后坐手仍按垫见 1.5'),
            'h-pigeon-back-leg-lift': (2.3, 'spec stillAt：第 1 次抬起停留中点（1.3–3.3 s），鸽子式双手扶砖、后脚背贴垫、伸直的后腿膝盖和大腿离垫约 4 cm，最能说明「后腿主动抬起」；后膝贴垫的起始位见 keyFrames 0.15'),
            'h-kang-squat': (2.6, 'spec stillAt：第 1 次深蹲底部停留段（2.5–2.8 s），屁股沉到底、大腿约水平、上身前倾约 45°、双臂前伸，最能说明「康式深蹲」的落点；铰链位见 keyFrames 1.4，下沉中段（上身角度保持）见拼图 f60'),
            'h-db-floor-fly-to-press': (2.0, 'spec stillAt：第 1 次飞鸟底部触垫停留段（1.9–2.2 s），双臂微屈向两侧张开、大臂轻触垫子、掌心朝上，最能说明「飞鸟」那一半；胸口两侧推举底部见 keyFrames 3.2，推起段见 4.8'),
            'h-lunge-to-half-split-flow': (3.5, 'spec stillAt：半劈叉位停留中点（2.5–4.5 s），胯坐在后膝正上方、前腿伸直勾脚尖、双手扶砖，最能说明「往返到半劈叉」；低弓步位见 keyFrames 0.5'),
            'h-db-reverse-lunge-press': (4.75, 'spec stillAt：第 1 次推顶停留中点（4.25–5.25 s），两脚并拢站直、右臂伸直把哑铃推过头顶，最能说明「接单臂推举」；后撤弓步底部见 keyFrames 1.85'),
            'h-db-pullover-crunch': (2.7, 'spec stillAt：第 1 次卷起停留中点（2.25–3.25 s），上背卷起、肩胛离垫，双臂伸直托着哑铃送向膝盖方向，最能说明「上拉接卷腹」；头顶上方起始位见 keyFrames 0，哑铃在胸口正上方见 1.45'),
            'h-band-d2-raise': (1.7, 'spec stillAt：第 1 次顶端停留中点（1.5–1.9 s），右臂伸直拉到右肩外上方约 45°、弹力带从左脚下斜拉过身前，最能说明「斜上拉」；起始胯前握带见 keyFrames 0.2'),
            'h-revolved-half-moon': (2.0, 'spec stillAt：8 s 静止保持（每帧同一姿势），右腿支撑伸直、上身前折、左腿抬到胯高伸直、胸口转向右、左手伸直扶在支撑脚前方竖放的砖上、右臂指天'),
            'h-quadruped-rainbow': (1.05, 'spec stillAt：第 1 次画出段弧顶（1.05 s），右腿伸直在髋高、已向外画到一半，最能说明「画彩虹」；身后正中点地见 keyFrames 0.1，外侧点地见 2.0'),
            'h-revolved-side-angle': (2.0, 'spec stillAt：8 s 静止保持（每帧同一姿势），右腿在前屈膝、左腿伸直后脚跟抬起、躯干转向右、左手伸直扶在右脚外侧的砖上、右臂指天'),
            'h-wild-thing': (4.5, 'spec stillAt：翻转停留中点（3.0–6.0 s），左手撑地直臂、右脚落在左脚后外侧、胸口朝上髋上推、右臂经头顶前伸的单手撑弓形，最能说明「翻转犬式」；下犬 / 三腿下犬见 keyFrames 0.2 / 1.5'),
            'h-pilates-double-leg-stretch': (1.6, 'spec stillAt：第 1 次伸展停留中点（1.4–1.8 s），头肩卷起、双臂伸向头后斜上方、双腿向前斜上约 45° 伸直，最能说明「双腿伸展」；团身扶小腿见 keyFrames 0.2'),
            'h-supine-band-leg-press': (1.75, 'spec stillAt：第 1 次蹬直停留中点（1.6–1.9 s），工作腿伸直在斜上方约 45°、弹力带拉紧、双手在胸前不动，最能说明「蹬腿」；起始 90/90 见 keyFrames 0.2'),
            'h-revolved-chair': (2.0, 'spec stillAt：8 s 静止保持（每帧同一姿势），双膝并拢坐低、躯干转向右、左手扶右大腿外侧、右臂指天'),
            'h-wide-leg-fold-twist': (2.0, 'spec stillAt：8 s 静止保持（每帧同一姿势），宽距直腿前屈、右手扶砖、左臂指天、胸口转向上方手'),
            'h-three-legged-dog': (2.5, 'spec stillAt：第 1 次抬腿停留中点（1.5–3.5 s），下犬式里右腿伸直抬到后上方、双手和左脚撑垫，最能说明「三腿下犬」；双脚着地的下犬见 keyFrames 0.2'),
            'h-flexed-arm-hang': (1.5, 'spec stillAt：保持段中点（0–3.0 s），下巴过杠、屈臂挂住不动，最能说明「屈臂悬垂」；慢放与直臂悬垂见 keyFrames 4.3 / 5.8'),
            'h-db-curl-to-press': (2.45, 'spec stillAt：第 1 次头顶锁肘停留中点（2.3–2.6 s），双臂伸直哑铃在肩正上方，最能说明「推过头顶」；弯举到肩前见 keyFrames 1.27'),
            'h-side-plank-crunch': (1.45, 'spec stillAt：第 1 次肘膝靠近停留中点（1.3–1.6 s），上侧膝前提、手肘往下收，最能说明「肘膝收」；起始伸展见 keyFrames 0.15'),
            'h-sphinx-pushup': (1.8, 'spec stillAt：第 1 次顶端停留中点（1.6–2.0 s），双肘伸直、前臂离垫、手掌原位，最能说明「撑起」；底部前臂平板见 keyFrames 0.2'),
            'h-frog-jump': (1.12, 'spec stillAt：第 1 次腾空最高点附近（0.85–1.40 s），空中身体伸直、双臂过头，最能说明「向上跳起」；底部手点地见 keyFrames 0.2'),
            'h-triangle-stretch': (5.0, 'spec stillAt：保持段中点（3.0–7.0 s），前手搭小腿、上臂指天、两腿伸直'),
            'h-wall-hspu-negative': (5.3, 'spec stillAt：底部停留中点（5.0–5.6 s），肘 88°、头离垫约 6 mm，最能说明「屈臂下放」'),
            'h-tuck-jump': (1.14, 'spec stillAt：第 1 跳腾空最高点（0.88–1.40 s 中点），大腿过水平、双手前伸到膝盖上方，最能说明「抱膝跳」'),
            'h-butt-kicks': (0.7, 'spec stillAt：右腿摆动最高点（每对 1.0 s 中的 0.70 s），左脚着地、右脚跟踢向屁股、手臂一前一后'),
            'h-high-knees': (0.65, 'spec stillAt：右膝抬到最高（每对 1.0 s 中的 0.65 s），大腿约水平、左脚着地、手臂一前一后'),
            'h-db-renegade-row': (1.5, 'spec stillAt：右侧划船顶端停留中点（1.3–1.7 s），哑铃拉到肋旁、肘贴身向后、另一手撑在哑铃上伸直'),
            'h-db-single-arm-snatch': (2.35, 'spec stillAt：第 1 次头顶锁肘停留中点（2.1–2.6 s），手臂伸直、哑铃在肩正上方，最能说明「抓举」'),
            'h-db-tate-press': (1.85, 'spec stillAt：第 1 次底部轻碰停留中点（1.7–2.0 s），肘向外张、哑铃内侧一头碰到下胸口，最能说明「泰特推举」'),
            'h-db-z-press': (1.6, 'spec stillAt：第 1 次头顶锁肘停留中点（1.5–1.7 s），坐地直腿、手臂伸直、哑铃在肩正上方，最能说明「坐地推举」'),
            'h-db-side-lying-lateral-raise': (1.6, 'spec stillAt：第 1 次顶端停留段（1.5–1.9 s），侧卧、上侧手臂伸直举到约垂直地面、下侧手臂当枕头，最能说明「侧卧侧平举」'),
            'h-db-half-kneeling-press': (1.6, 'spec stillAt：第 1 次头顶锁肘停留段（1.5–1.9 s），半跪、右手臂伸直、哑铃在肩正上方，最能说明「半跪单臂推举」'),
            'h-db-hang-clean': (2.4, 'spec stillAt：第 1 次架铃站直停留段（2.35–2.6 s），肘朝前下、哑铃接在肩前、膝伸直，最能说明「悬垂翻」接铃'),
            'h-db-overhead-squat': (2.15, 'spec stillAt：第 1 次底部停留中点（2.0–2.3 s），大腿约水平、手臂伸直锁在头顶、胸口挺着，最能说明「过头深蹲」'),
            'h-db-squat-press': (4.6, 'spec stillAt：推到头顶伸直、膝伸直（4.5–4.8 s 顶点停留中点）')}

def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()

def known_codes():
    m, c, p = set(), set(), set()
    for f in glob.glob(str(REPO / 'catalog/production/v3-text/*.json')):
        try: d = json.loads(Path(f).read_text('utf-8'))
        except Exception: continue
        if d.get('reviewStatus') != 'ai-reviewed-r3-needs-user-review' or not d.get('tags'): continue
        t = d['tags']; m |= set(t.get('activeMuscles', []) + t.get('synergistMuscles', [])); c.add(t.get('category')); p.add(t.get('position'))
    return m, c, p

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', type=Path, required=True); ap.add_argument('--pulse', required=True); ap.add_argument('--ids', required=True)
    a = ap.parse_args(); pulse = json.loads(Path(a.pulse).read_text())
    mus, cats, poss = known_codes(); rows = []
    for aid in a.ids.split(','):
        tp = REPO / f'catalog/production/v3-text/{aid}.json'; t = json.loads(tp.read_text('utf-8'))
        ai = json.loads((REPO / f'catalog/ai-tags/actions/{aid}.json').read_text('utf-8'))
        errs = T.validate(t, aid); miss = []
        need = lambda ok, name: ok or miss.append(name)
        tags = t.get('tags') or {}
        need(not errs, 'text.py:' + ';'.join(errs))
        need(sum(1 for c in t.get('cues', []) if c.get('primary')) == 1, 'cues.primary')
        for k in ('name', 'purpose', 'cues', 'commonErrors', 'cautions', 'defaultDose', 'training', 'phases', 'voiceGuide', 'reviewStatus'): need(bool(t.get(k)), k)
        need(tags.get('category') in cats, 'tags.category'); need(tags.get('position') in poss, 'tags.position')
        need(bool(tags.get('activeMuscles')) and set(tags['activeMuscles']) <= mus, 'tags.activeMuscles')
        need(set(tags.get('synergistMuscles', [])) <= mus and 'synergistMuscles' in tags, 'tags.synergistMuscles')
        need(isinstance(tags.get('equipment'), list), 'tags.equipment'); need(tags.get('difficulty') in (1, 2, 3), 'tags.difficulty')
        if t.get('unilateral'): need(t.get('startingSide') in ('left', 'right'), 'startingSide')
        scenes = [s for s in ai.get('scenes', []) if s in SCENES]; need(bool(scenes), 'aiTags.scenes')
        need(ai.get('difficulty') == tags.get('difficulty'), 'aiTags.difficulty==tags.difficulty')
        need(ai['source']['textSha256Lf'] == hashlib.sha256(tp.read_bytes().replace(b'\r\n', b'\n')).hexdigest(), 'aiTags.source.textSha256Lf')
        spec = json.loads(Path(glob.glob(str(REPO / f'catalog/production/*/recipes/{aid}.json'))[0]).read_text())['spec']
        fps = pulse[spec]['fps']; frames = len(pulse[spec]['frames']) - 1
        at, why = COVER_AT[aid]; cover = min(frames - 1, max(0, int(at * fps + 0.5)))   # JS Math.round, as render.mjs
        pk = a.out / 'packages' / aid; vm = json.loads((pk / 'voice-manifest.json').read_text()); gm = json.loads((pk / 'voice-guide-manifest.json').read_text())
        tr = t['training']; one = round(sum(p['seconds'] for p in tr.get('phases', [])), 2)
        rows.append({'id': aid, 'definitionComplete': not miss, 'missingRequiredFields': miss,
            'dose': t['defaultDose'], 'trainingKind': tr['kind'], 'perSide': tr.get('perSide'), 'repUnit': tr.get('repUnit'),
            'oneSideRepSeconds': one or None, 'repSeconds': t['voiceGuide'].get('repSeconds'), 'startingSide': t.get('startingSide'),
            'difficulty': tags['difficulty'], 'coverFrame': cover, 'coverSeconds': at, 'coverReason': why, 'frames': frames, 'fps': fps,
            'scenes': scenes, 'scenesSource': 'ai-tags-canonical-scene-intersection (build_r2_v41 口径)',
            'text': {'path': str(tp.relative_to(REPO)), 'sha256': sha(tp)},
            'voice': {'root': str(a.out), 'definitionSha256': sha(pk / 'definition.json'),
                      'voiceManifestSha256': sha(pk / 'voice-manifest.json'), 'voiceGuideManifestSha256': sha(pk / 'voice-guide-manifest.json'),
                      'baseClips': vm['summary']['clips'], 'guideClips': gm['summary']['clips'], 'clips': vm['summary']['clips'] + gm['summary']['clips'],
                      'status': [vm['status'], gm['status']], 'auditFailed': vm['summary']['auditFailed'] + gm['summary']['auditFailed'],
                      'scheduleEarly': len(vm['summary']['scheduleEarly']), 'manualListening': 'pending'}})
    mp = REPO / 'tools/fitness-r14-qua/meta.json'
    old = json.loads(mp.read_text('utf-8'))['actions'] if mp.exists() else []
    new = {r['id'] for r in rows}; rows = [r for r in old if r['id'] not in new] + rows
    out = {'format': 'pose-hub-fitness-meta-r1@1', 'batch': 'fitness-r14', 'owner': 'qua', 'actions': rows}
    mp.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    for r in rows: print(r['id'], r['definitionComplete'], r['missingRequiredFields'], r['coverFrame'], r['scenes'], r['voice']['clips'], r['voice']['status'], r['voice']['auditFailed'])

if __name__ == '__main__': main()
