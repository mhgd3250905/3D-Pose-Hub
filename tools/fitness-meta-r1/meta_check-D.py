#!/usr/bin/env python3
"""Self-check of training semantics + cover frame + scenes for fitness-meta-r1 actions -> tools/fitness-meta-r1/meta-D.json (batch D copy of meta_check.py).

    python3 tools/fitness-meta-r1/meta_check.py --out /workspace/work/meta-r1-out --pulse <spec_pulse.json> --ids a,b,c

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
COVER_AT = {
 'h-chest-slide-isolation': (1.7, 'spec stillAt：胸口滑到左侧最远处停留（1.35–1.85 s）'),
 'h-chair-lateral-leg-swing': (1.5, '右腿往外甩到最高点（spec 1.5 s 外摆 38°）；stillAt 1.8 s 已在往回扫途中，未采用'),
 'h-half-kneeling-hip-rock': (2.4, 'spec stillAt：胯前送到最远、胯前拉开停留（2.0–3.25 s）'),
 'h-supine-toe-reach-crunch': (2.5, 'spec stillAt：肩胛骨卷离垫子、手够脚尖顶点停留（1.95–3.05 s）'),
 'h-plank-alternating-arm-reach': (1.5, 'spec stillAt：左手伸直到最远停留（1.15–1.9 s）'),
 'h-sumo-shoulder-twist': (1.75, 'spec stillAt：马步中左肩压到底、上背转到位停留（1.5–2.2 s）'),
 'h-bear-bird-dog': (1.5, 'spec stillAt：左手右腿伸直、膝盖悬空停留（1.15–1.9 s）'),
 'h-skater-squat': (2.5, 'spec stillAt：单腿蹲到最低停留（2.15–2.95 s）'),
 'h-bowler-squat': (2.5, 'spec stillAt：单腿蹲到最低、手够到站腿外侧停留（2.15–2.95 s）'),
 'h-chair-sissy-squat': (2.5, 'spec stillAt：膝盖前顶、身子后倒到最低停留（2.15–2.95 s）'),
 'h-typewriter-pushup': (2.2, 'spec stillAt：最低处平移到左手上方（左肘弯、右臂伸直，2.0–2.35 s）'),
}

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
    out = {'format': 'pose-hub-fitness-meta-r1@1', 'batch': 'fitness-meta-r1', 'owner': 'qua', 'batch_letter': 'D', 'actions': rows}
    (REPO / 'tools/fitness-meta-r1/meta-D.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    for r in rows: print(r['id'], r['definitionComplete'], r['missingRequiredFields'], r['coverFrame'], r['scenes'], r['voice']['clips'], r['voice']['status'], r['voice']['auditFailed'])

if __name__ == '__main__': main()
