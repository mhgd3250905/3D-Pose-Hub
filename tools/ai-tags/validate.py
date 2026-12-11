#!/usr/bin/env python3
"""Validate the case-sensitive action IDs, metadata and pinned text sources.

Use --strict to require full coverage and --json for machine-readable results.
The check is local and uses only the Python standard library.
"""
import argparse, glob, hashlib, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TAGS = os.path.join(ROOT, 'catalog', 'ai-tags')
TEXT = os.path.join(ROOT, 'catalog', 'production', 'v3-text')
RELEASE = os.path.join(TAGS, 'release-text')
PUBLISHED = os.path.join(TAGS, 'published-r2-v46.json')
CANDIDATE_FAMILIES = (
    'pushup-library-r1', 'full-body-gaps-r1', 'home-essentials-r2', 'home-essentials-r3',
    'full-body-gaps-r2', 'full-body-gaps-r2-batch2', 'full-body-gaps-r2-batch3',
    'full-body-gaps-r2-batch4', 'flare-drills-r1', 'flare-drills-r2',
    'extra-neck-roller-r1', 'extra-straddle-r1', 'extra-bboy-r1', 'full-body-gaps-r3',
    'full-body-gaps-r3-anti',
    # fitness-meta-r1 (103 actions)
    'fitness-b1', 'fitness-b2', 'fitness-b3', 'fitness-b4', 'fitness-b4-anti', 'fitness-b4-hark',
    'fitness-b5', 'fitness-b5-anti', 'fitness-b5-hark', 'fitness-b6', 'fitness-b6-anti',
    'fitness-b6-hark', 'fitness-b7', 'fitness-b7-hark', 'fitness-b8', 'fitness-b8-anti',
    'fitness-b8-hark', 'fitness-b9-anti', 'fitness-b9-hark', 'fitness-b10', 'fitness-b10-anti',
    'fitness-b10-hark', 'fitness-b11-anti', 'fitness-b11-hark', 'fitness-b12', 'fitness-b13',
    'fitness-b14', 'fitness-b15', 'fitness-b16', 'fitness-b17', 'fitness-b18',
    # fitness-r14 (qua line, branch qua/fitness-r14)
    'fitness-r14-qua',
    # fitness-r14 (Hark batch 1, 2026-12-06)
    'fitness-r14',
    # fitness-r14
    'fitness-r14-anti',
    'fitness-r14-r14j',
    'fitness-r14-walldb',
    'fitness-r14-wallslide',
    'fitness-r14-wallsplit',
    'fitness-r14-chairhf',
    # fitness-yao
    'fitness-yao',
    # fitness-yao-sk (Hark hark-sk, 刀刻特Yao 投稿第 213–424 条, 2026-12-07)
    'fitness-yao-sk',
    # wrist-db-r1 (手腕单头哑铃 4 项)
    'wrist-db-r1',
    'office-glute-squeezes',
)
CAUTION_WORDS = {'knee': ['膝'], 'lumbar': ['腰', '下背'], 'shoulder': ['肩'], 'wrist': ['手腕', '腕'], 'neck': ['脖子', '颈'], 'ankle': ['脚踝', '踝'], 'hip': ['髋']}
ORDER = {'none': 0, 'low': 1, 'moderate': 2}


def load(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def sha_lf(p):
    with open(p, 'rb') as f:
        return hashlib.sha256(f.read().replace(b'\r\n', b'\n')).hexdigest()


def library_sources(errs):
    local = {os.path.basename(p)[:-5]: p for p in glob.glob(os.path.join(TEXT, '*.json'))}
    supplemental = {os.path.basename(p)[:-5]: p for p in glob.glob(os.path.join(RELEASE, '*.json'))}
    manifest = load(PUBLISHED)
    published = set(manifest['actionIds'])
    if len(published) != len(manifest['actionIds']):
        errs.append('duplicate IDs in the published catalog snapshot')
    showcase = set(manifest['showcaseOnlyIds'])
    if showcase - published or showcase & local.keys():
        errs.append('showcase-only IDs must come from the published supplemental source')
    if set(supplemental) != published - local.keys() or set(supplemental) != set(manifest['supplementalTextIds']):
        errs.append('supplemental text must match published IDs without a local definition')
    candidates = set()
    reviewed_families = {}
    for family in CANDIDATE_FAMILIES:
        root = os.path.join(ROOT, 'catalog', 'production', family)
        family_record = load(os.path.join(root, 'family.json'))
        groups = family_record['groups']
        new_ids = [i for group in groups for i in group['newIds']]
        reused_ids = [i for group in groups for i in group.get('reusedIds', [])]
        family_ids = new_ids + reused_ids
        recipes = {os.path.basename(p)[:-5] for p in glob.glob(os.path.join(root, 'recipes', '*.json'))}
        if set(family_ids) != recipes or len(family_ids) != len(recipes) or set(new_ids) & candidates:
            errs.append(f'{family}: duplicate or mismatched family and recipe IDs')
        if set(reused_ids) - candidates:
            errs.append(f'{family}: reused IDs must already belong to an earlier candidate family')
        candidates.update(new_ids)
        if family_record.get('reviewed') is True:
            reviewed_families.update((action_id, family) for action_id in new_ids)
    if candidates - published != local.keys() - published:
        errs.append('local-only text IDs must match the registered production candidate families')
    paths = {**local, **supplemental}
    for action_id, path in paths.items():
        definition = load(path)
        if definition.get('id') != action_id or not all((definition.get('name') or {}).get(k) for k in ('zh', 'en')):
            errs.append(f'{action_id}: mismatched definition ID or missing bilingual name')
        if action_id in showcase:
            if definition.get('training') or definition.get('defaultDose') or definition.get('trainingDefinitionComplete') is not False:
                errs.append(f'{action_id}: showcase entries cannot supply training or a default dose')
        elif not all((definition.get('purpose') or {}).get(k) for k in ('zh', 'en')) or not definition.get('cues') or not definition.get('defaultDose') or not definition.get('training'):
            errs.append(f'{action_id}: training entry missing description, cues, dose or rhythm')
    return paths, published, showcase, reviewed_families


def enums(voc):
    D = voc['dimensions']
    E = {}
    for k, d in D.items():
        if 'values' in d and d.get('type') in ('single', 'multi'):
            E[k] = set(d['values'])
    E['equipment'] = set(D['equipment']['values'])
    E['muscles'] = set(D['muscles']['values'])
    E['joint'] = set(D['joints']['jointValues'])
    E['jointAction'] = set(D['joints']['actionValues'])
    E['jointStressLevel'] = set(D['jointStress']['values'])
    E['jointStressKeys'] = list(D['jointStress']['keys'])
    E['population'] = set(D['populationNotes']['populations'])
    E['popFlag'] = set(D['populationNotes']['flags'])
    E['popReason'] = set(D['populationNotes']['reasons'])
    return E


def schema_sync(voc, schema, errs):
    """The schema's enums are generated from the vocabulary; they must not drift."""
    E = enums(voc)
    P = schema.get('properties', {})
    pairs = {'scenes': P['scenes']['items']['enum'], 'trainingType': P['trainingType']['items']['enum'],
             'movementPattern': P['movementPattern']['items']['enum'], 'goals': P['goals']['items']['enum'],
             'equipment': P['requiredEquipment']['items']['enum'], 'muscles': P['primaryMuscles']['items']['enum'],
             'prerequisites': P['prerequisites']['items']['enum'], 'laterality': P['laterality']['enum'],
             'joint': P['joints']['items']['properties']['joint']['enum']}
    for k, lst in pairs.items():
        if set(lst) != E[k]:
            errs.append(f'schema: {k} enum differs from vocabulary ({sorted(set(lst) ^ E[k])})')
    if P['jointStress']['required'] != E['jointStressKeys']:
        errs.append('schema: jointStress keys differ from vocabulary')


def check_file(path, voc, schema, E, sources, showcase, errs, warns):
    fid = os.path.basename(path)[:-5]
    try:
        t = load(path)
    except Exception as ex:
        errs.append(f'{fid}: invalid JSON ({ex})'); return None
    e = lambda m: errs.append(f'{fid}: {m}')
    w = lambda m: warns.append(f'{fid}: {m}')
    P = schema['properties']
    for k in schema['required']:
        if k not in t:
            e(f'missing required field {k}')
    for k in t:
        if k not in P:
            e(f'unknown field {k}')
    if t.get('format') != 'pose-hub-ai-tags@1': e('format must be pose-hub-ai-tags@1')
    if t.get('id') != fid: e(f'id {t.get("id")!r} != filename')
    if fid not in sources: e('ID is not in the published catalog or local design sources')
    if (t.get('catalogUse') == 'showcase-only') != (fid in showcase): e('catalogUse must match the published showcase list')
    if t.get('vocabularyVersion') != voc['version']: w(f'vocabularyVersion {t.get("vocabularyVersion")} != {voc["version"]}')

    def one(field, key=None):
        if field in t and t[field] not in E[key or field]: e(f'{field}={t[field]!r} not in vocabulary')

    def many(field, key=None, min1=False):
        if field not in t: return
        v = t[field]
        if not isinstance(v, list): e(f'{field} must be a list'); return
        if min1 and not v: e(f'{field} must not be empty')
        if len(set(map(str, v))) != len(v): e(f'{field} has duplicates')
        for x in v:
            if x not in E[key or field]: e(f'{field}: {x!r} not in vocabulary')

    many('scenes', min1=True); one('space'); one('impact'); one('sweat'); one('intensity'); one('laterality'); one('confidence')
    if 'floorRequired' in t and not isinstance(t['floorRequired'], bool): e('floorRequired must be boolean')
    many('requiredEquipment', 'equipment'); many('optionalEquipment', 'equipment')
    many('trainingType', min1=True); many('movementPattern'); many('contraction', min1=True); many('plane', min1=True); many('bodyRegion', min1=True)
    for f in ('primaryMuscles', 'secondaryMuscles', 'stabilizers', 'stretchedMuscles'): many(f, 'muscles')
    many('prerequisites'); many('sessionRole', min1=True); many('goals', min1=True)
    d = t.get('difficulty')
    if not (isinstance(d, int) and not isinstance(d, bool) and 1 <= d <= 5): e('difficulty must be integer 1-5')
    for s in t.get('substitutes', []) or []:
        if s.get('for') not in E['equipment']: e(f'substitutes.for {s.get("for")!r} not in vocabulary')
        elif s['for'] not in t.get('requiredEquipment', []): w(f'substitutes.for {s["for"]} is not in requiredEquipment')
        for u in s.get('use', []):
            if u not in E['equipment']: e(f'substitutes.use {u!r} not in vocabulary')
        if s.get('loadNote') not in (None, 'lighter', 'similar', 'heavier'): e('substitutes.loadNote invalid')
    for j in t.get('joints', []) or []:
        if j.get('joint') not in E['joint']: e(f'joints.joint {j.get("joint")!r} not in vocabulary')
        if not j.get('actions'): e(f'joints.{j.get("joint")} has no actions')
        for a in j.get('actions', []):
            if a not in E['jointAction']: e(f'joints action {a!r} not in vocabulary')
    jst = t.get('jointStress', {}) or {}
    for k in E['jointStressKeys']:
        if k not in jst: e(f'jointStress.{k} missing')
        elif jst[k] not in E['jointStressLevel']: e(f'jointStress.{k}={jst[k]!r} not in vocabulary')
    for k in jst:
        if k not in E['jointStressKeys']: e(f'jointStress.{k} unknown key')
    for p in t.get('populationNotes', []) or []:
        if p.get('population') not in E['population']: e(f'populationNotes population {p.get("population")!r} not in vocabulary')
        if p.get('flag') not in E['popFlag']: e(f'populationNotes flag {p.get("flag")!r} not in vocabulary')
        for r in p.get('reasons', []):
            if r not in E['popReason']: e(f'populationNotes reason {r!r} not in vocabulary')
    for f in ('alternatives', 'regressions', 'progressions'):
        for x in t.get(f, []) or []:
            if x not in sources or x in showcase: e(f'{f}: {x!r} is not a training action ID')
            if x == fid: e(f'{f}: references itself')
    s = t.get('aiSummary') or {}
    if not (isinstance(s, dict) and s.get('zh') and s.get('en')): e('aiSummary needs zh and en')
    elif len(s['zh']) > 60: w(f'aiSummary.zh is {len(s["zh"])} chars (>60)')

    # cross rules
    tt = set(t.get('trainingType', []))
    if tt & {'static-stretch', 'dynamic-stretch'} and not t.get('stretchedMuscles'): e('stretch trainingType requires stretchedMuscles')
    if not t.get('primaryMuscles') and not t.get('stretchedMuscles'): e('primaryMuscles empty and no stretchedMuscles')
    layers = [set(t.get(k, [])) for k in ('primaryMuscles', 'secondaryMuscles', 'stabilizers')]
    if (layers[0] & layers[1]) or (layers[0] & layers[2]) or (layers[1] & layers[2]): w('a muscle appears in more than one of primary/secondary/stabilizers')
    if set(t.get('requiredEquipment', [])) & set(t.get('optionalEquipment', [])): e('equipment both required and optional')
    sc = set(t.get('scenes', []))
    if 'office' in sc and t.get('floorRequired'): w('office scene but floorRequired=true')
    if sc & {'office', 'hotel'} and t.get('impact') == 'high': w('office/hotel scene with high impact')
    if 'office' in sc and t.get('sweat') in ('moderate', 'high'): w('office scene but sweat >= moderate')
    gym_only = {k for k, v in voc['dimensions']['equipment']['values'].items() if v['defaultScenes'] == ['gym']}
    if sc - {'gym'} and set(t.get('requiredEquipment', [])) & gym_only and not t.get('substitutes'): w('non-gym scene but requires gym-only equipment without substitutes')

    tp = sources.get(fid)
    if tp:
        definition = load(tp)
        src = t.get('source') or {}
        if src.get('text') != os.path.relpath(tp, ROOT).replace(os.sep, '/'):
            e('source.text is not the canonical definition for this ID')
        if src.get('textSha256Lf') != sha_lf(tp):
            e('source text fingerprint changed; review affected tags before updating it')
        lat = t.get('laterality')
        training = definition.get('training') or {}
        kind = training.get('kind')
        alternates = kind == 'rep_alternate' or training.get('perSide') == 'alternate'
        # A timed moving drill can alternate with unilateral=false. That flag describes per-side dosage.
        if definition.get('unilateral') is True and lat == 'bilateral':
            w('definition is unilateral but the label is bilateral')
        if alternates and lat != 'alternating':
            w('training alternates but laterality is not alternating')
        cautions = definition.get('cautions') or []
        zh = cautions.get('zh', []) if isinstance(cautions, dict) else [c.get('zh', '') if isinstance(c, dict) else c for c in cautions]
        # Check the trigger, not the suggested easier form after it.
        # Notes may explain that a caution is about discomfort without loading the joint.
        triggers = [re.split(r'就|时|可以|请|[；。]', line, maxsplit=1)[0] for line in zh]
        symptoms = ('疼', '痛', '不舒服', '不适', '酸', '发紧', '夹')
        for k, words in CAUTION_WORDS.items():
            flagged = any(any(word in line for word in words) and any(symptom in line for symptom in symptoms)
                          for line in triggers)
            justified = any(note.get('field') == f'jointStress.{k}' and note.get('chosen') == 'none' and note.get('reason')
                            for note in t.get('notes') or [])
            if flagged and ORDER.get(jst.get(k), 0) == 0 and not justified:
                w(f'definition mentions discomfort at {k} but jointStress.{k}=none')
        difficulty = (definition.get('tags') or {}).get('difficulty')
        if difficulty and isinstance(d, int) and abs(d - difficulty) >= 2 and not t.get('notes'):
            w(f'difficulty {d} differs from definition {difficulty} by >=2 without notes')
    return t


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--strict', action='store_true', help='missing tag files are errors')
    ap.add_argument('--json', action='store_true')
    a = ap.parse_args()
    errs, warns = [], []
    voc = load(os.path.join(TAGS, 'vocabulary.json'))
    schema = load(os.path.join(TAGS, 'ai-tags.schema.json'))
    schema_sync(voc, schema, errs)
    E = enums(voc)
    sources, published, showcase, _ = library_sources(errs)
    ids = set(sources)
    files = sorted(glob.glob(os.path.join(TAGS, 'actions', '*.json')))
    tagged = set()
    for p in files:
        if check_file(p, voc, schema, E, sources, showcase, errs, warns) is not None:
            tagged.add(os.path.basename(p)[:-5])
    missing = sorted(ids - tagged)
    if a.strict and missing:
        errs.append(f'{len(missing)} library actions have no tag file')
    res = {'total': len(ids), 'published': len(published), 'showcaseOnly': len(showcase), 'designCandidates': len(ids - published), 'tagged': len(tagged & ids), 'missing': len(missing), 'errors': errs, 'warnings': warns}
    if a.json:
        print(json.dumps(res, ensure_ascii=False, indent=2))
    else:
        print(f'library actions: {len(ids)}  tagged: {len(tagged & ids)}  missing: {len(missing)}' + ('' if a.strict else '  (use --strict to require full coverage)'))
        for x in errs: print('ERROR', x)
        for x in warns: print('WARN ', x)
        print('OK' if not errs else f'{len(errs)} error(s)')
    sys.exit(1 if errs else 0)


if __name__ == '__main__':
    main()
