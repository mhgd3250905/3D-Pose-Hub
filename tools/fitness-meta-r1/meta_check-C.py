#!/usr/bin/env python3
"""Self-check of training semantics + cover frame + scenes for fitness-meta-r1 actions -> tools/fitness-meta-r1/meta-C.json (batch C copy of meta_check.py; only COVER_AT and output path differ).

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
 'h-toy-soldier-kick': (1.35, 'spec stillAt：右腿踢到最高、脚尖碰到伸出的左手（1.3–1.4 s 顶点）'),
 'h-shin-box-get-up': (2.9, 'spec stillAt：跪直顶胯停留中点（2.4–3.4 s）'),
 'h-db-floor-pullover': (4.0, 'spec stillAt：哑铃到头后最远处停留中点（3.5–4.5 s）'),
 'h-standing-knee-to-elbow': (2.4, 'spec stillAt：左膝抬起、右肘碰膝停留（2.2–2.7 s）'),
 'h-gate-pose': (5.0, 'spec stillAt：侧弯到最远的停留中点（3.5–6.5 s）'),
 'h-duck-walk': (2.5, 'spec stillAt：全蹲中第三步迈脚离地（2–3 s 这一步的中点）'),
 'h-shoulder-cars': (3.8, 'spec stillAt：手臂过头顶、掌心翻向外（往前画圈的顶部）'),
 'h-deep-squat-heel-raise': (3.4, 'spec stillAt：全蹲踮脚到顶的停留中点（2.4–4.4 s）'),
 'h-carioca-walk': (3.0, 'spec stillAt：右腿从后面交叉的步中（2.4–3.4 s），两腿交叉最明显'),
 'h-pilates-saw': (2.25, 'spec stillAt：转身前够、右手到左脚小脚趾外侧的顶点'),
 'h-forearm-plank-rock': (2.5, 'spec stillAt：身体挪过手肘的停留中点（2–3 s）'),
 'h-forearm-plank-hip-twist': (1.5, 'spec stillAt：胯转向右侧到最低（1.5 s）'),
 'h-forearm-plank-knee-tap': (1.4, 'spec stillAt：右膝点到垫子（1.2–1.7 s 停留）'),
 'h-bridge-knee-open': (2.6, 'spec stillAt：臀桥顶住、双膝第一次打开到最大'),
 'h-supine-toe-tap': (1.8, 'spec stillAt：右脚点到垫子的停留（1.7–2.1 s）'),
 'h-standing-trunk-rotation': (2.5, 'spec stillAt：胸口带手转到右侧最远的停留中点（2–3 s）'),
 'h-step-touch': (1.4, '左脚并到右脚旁脚尖点地（第 2 拍末，1.4 s）；spec stillAt 0.7 s 是右脚迈出途中，未采用'),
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
    out = {'format': 'pose-hub-fitness-meta-r1@1', 'batch': 'fitness-meta-r1', 'owner': 'qua', 'batchLetter': 'C', 'actions': rows}
    (REPO / 'tools/fitness-meta-r1/meta-C.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    for r in rows: print(r['id'], r['definitionComplete'], r['missingRequiredFields'], r['coverFrame'], r['scenes'], r['voice']['clips'], r['voice']['status'], r['voice']['auditFailed'])

if __name__ == '__main__': main()
