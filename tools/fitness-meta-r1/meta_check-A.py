#!/usr/bin/env python3
"""Self-check of training semantics + cover frame + scenes for fitness-meta-r1 actions -> tools/fitness-meta-r1/meta-A.json (batch A copy of meta_check.py: own COVER_AT + output).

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
 'h-prone-scorpion': (3.0, 'spec stillAt：右腿翻到对面脚尖点垫的停留段（2.25–3.25 s）'),
 'h-squat-to-stand': (3.0, 'spec stillAt：抓着鞋尖蹲到底的停留段（2.5–3.5 s）'),
 'h-tall-kneeling-hip-hinge': (3.0, 'spec stillAt：跪立平背前倾到底的停留段（2.5–3.5 s）'),
 'h-side-lying-neck-lift': (3.5, 'spec stillAt：头抬到与身体一条线的停留段中点（2.5–4.5 s）'),
 'h-db-waiter-march': (2.0, 'spec stillAt：右手举铃、左膝抬到胯高的顶点（计时动作，取步态峰值）'),
 'h-side-plank-reach-through-straight': (2.8, 'spec stillAt：右手穿到胸口下方的停留段（2.25–3.25 s）'),
 'h-camel-pose': (4.5, 'spec stillAt：双手扶脚跟后仰的保持段中点（3.0–6.0 s）'),
 'h-cross-legged-sit-to-stand': (3.4, '交叉脚深蹲、手不碰地（KT SQUAT 3.4 s），最能看出「不扶手从地上起」；spec stillAt 3.0 是收脚到深蹲途中，站直帧 6.1 s 未采用'),
 'h-db-cuban-press': (5.25, '头顶伸直顶点（5.0–5.5 s 停留中点，与阿诺德推举样板同口径）；spec stillAt 3.0 是转臂途中；90/90 帧 3.6 s 备选'),
 'h-side-lying-oblique-v-up': (2.2, 'spec stillAt：上身和双腿抬成 V 的顶点停留'),
 'h-prone-reverse-snow-angel': (3.5, 'spec stillAt：双臂画到头顶 Y 的停留段（3.3–3.8 s）'),
 'h-db-upright-row': (2.0, 'spec stillAt：哑铃拉到胸口下方的停留段（1.9–2.4 s）'),
 'h-band-overhead-pull-apart': (2.2, 'spec stillAt：手到头高、带子在脑后的停留段（2.0–2.5 s）'),
 'h-band-bent-over-row': (2.0, 'spec stillAt：双手拉到肋旁的停留段（1.8–2.2 s）'),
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
    out = {'format': 'pose-hub-fitness-meta-r1@1', 'batch': 'fitness-meta-r1-A', 'owner': 'qua', 'actions': rows}
    (REPO / 'tools/fitness-meta-r1/meta-A.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    for r in rows: print(r['id'], r['definitionComplete'], r['missingRequiredFields'], r['coverFrame'], r['scenes'], r['voice']['clips'], r['voice']['status'], r['voice']['auditFailed'])

if __name__ == '__main__': main()
