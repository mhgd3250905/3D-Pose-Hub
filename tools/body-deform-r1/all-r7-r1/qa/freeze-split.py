"""Freeze tune/validation membership using only r2-v39 source metadata."""

import argparse
from collections import Counter, defaultdict
from hashlib import sha256
import json
from pathlib import Path
import re

CATALOG_SHA = '9623cbfb7a639c65654f340b1011c88ae73670c234859f4247ac5cf6a77715be'
SOURCE_SHA = '734ec3db2bbd2f75379c29e777b16964c5167b59dd72f0bc3110e20e01ff1be2'
SEED = f'posehub all-r7-r1 tune/holdout v1 {CATALOG_SHA}'
AF = 'breaking-airflare'
HOLDOUT_COUNT = 120

STRESS = {
    't-quadruped-backhand-press': 'Flare pilot with deliberate back-of-hand support',
    't-seated-straddle-lifts': 'Flare pilot and legacy trousers stress',
    't-high-plank-back-kick': 'Flare pilot with diagonal arm and leg support',
    'h-wall-straddle': 'HipLab pilot, extreme bilateral hip abduction',
    'h-sumo-pry': 'HipLab pilot and prior r6 trousers difference',
    's-pigeon': 'HipLab pilot and prior r6 asymmetric trousers difference',
    'forearms-A': 'historical r6 hand-ground crossing case',
    'h-dd-shoulder': 'historical r6 hand-ground crossing case',
    'h-kneeling-instep-stretch': 'historical r6 hand-ground crossing case',
    'h-tabletop': 'historical r6 hand-ground crossing case and fingers-out sibling',
    't-kneeling-wrist-flexor-stretch': 'historical r6 hand-ground crossing case',
    't-pseudo-planche-pushup': 'historical r6 hand-ground crossing case and v2 sibling',
    'h-squat': 'gym trousers comparison',
    'h-db-rdl': 'gym trousers comparison',
    'erectors-B': 'archived explicit legacy crotch patch off',
    'n-seated-squeeze': 'archived legacy r2s-squeeze weight exception',
    't-seated-straddle-lift-1leg': 'archived legacy r2s-straddle1 weight exception',
}
VARIANT_SUFFIX = re.compile(r'(?:-fingers-out|-native(?:-r[0-9]+)?|-straight-line|-v[0-9]+|-[A-C])$')


def load_pinned(path, expected):
    data = path.read_bytes()
    actual = sha256(data).hexdigest()
    if actual != expected:
        raise ValueError(f'{path.name} fingerprint mismatch ({actual})')
    return json.loads(data)


def digest(text):
    return sha256(text.encode('utf-8')).hexdigest()


def family(action):
    name = str(action.get('family') or action['id'])
    while cleaned := VARIANT_SUFFIX.sub('', name):
        if cleaned == name:
            break
        name = cleaned
    return name


def features(action, source):
    baseline = source.get('baseline') or {}
    setup = baseline.get('actualSetup') or {}
    patch = baseline.get('crotchFix') or {}
    hands = baseline.get('hands') or {}
    controls = source.get('sceneControlFrameCounts') or {}
    ordinary = 'AF' if action['id'] == AF else 'V5'
    result = {f'catalog-category:{action.get("category")}', f'rig:{ordinary}',
              f'legacy-crotch:{Path(patch.get("patch", "off")).stem}', f'difficulty:{action.get("level")}'}
    for mode in set(hands.values()):
        result.add('recipe-hand:'+mode)
    replacements = ['grip','grip2','hubGraspHands']
    result.update('visible-hand:'+key for key in replacements if setup.get(key))
    if controls.get('v5r2Hands'):
        result.add('visible-hand:archived-fingers')
    if any(key.startswith('visible-hand:') for key in result):
        result.add('visible-hand:alternate')
    else:
        result.add('visible-hand:stock')
    return result


def split(catalog, sources):
    actions = {a['id']: a for a in catalog['actions']}
    index = {item['id']:item['full'] for item in sources['sources']}
    if len(actions) != 300 or set(actions) != set(index) or not ({AF} | STRESS.keys()) <= actions.keys():
        raise ValueError('Incorrect split input identities or missing stress cases')
    groups = defaultdict(list)
    labels = {name:features(action,index[name]) for name,action in actions.items()}
    for name, action in actions.items():
        groups[family(action)].append(name)
    anchored_tune = {family(actions[name]) for name in STRESS}
    hold = {family(actions[AF])}
    if hold & anchored_tune:
        raise ValueError('AF reference was assigned to tuning')
    cumulative = Counter(feature for key in hold for name in groups[key] for feature in labels[name])
    total = Counter(feature for label in labels.values() for feature in label)
    adds = {key: Counter(feature for name in members for feature in labels[name]) for key,members in groups.items()}
    pool = set(groups) - anchored_tune - hold
    required = HOLDOUT_COUNT - sum(len(groups[key]) for key in hold)
    while required:
        feasible = [key for key in pool if len(groups[key]) <= required]
        if not feasible:
            raise ValueError('Could not fill target without separating motion families')
        def score(key):
            gain = 0
            for feature,count in sorted(adds[key].items()):
                if feature == 'rig:AF':
                    continue
                before = total[feature]*HOLDOUT_COUNT/len(actions) - cumulative[feature]
                gain += (before**2-(before-count)**2)/max(1,total[feature])
            return (-gain/len(groups[key]), digest(SEED+'|'+key))
        selected = min(feasible, key=score)
        pool.remove(selected)
        hold.add(selected)
        cumulative.update(adds[selected])
        required -= len(groups[selected])
    train_names, check_names, details = [], [], []
    for key,members in sorted(groups.items()):
        own = 'holdout' if key in hold else 'tune'
        forced = [i for i in members if i in STRESS]
        (check_names if key in hold else train_names).extend(members)
        for id in sorted(members):
            full = index[id]
            row = dict(id=id,group=key,subset=own,sourceSha256=full['track']['sha256'],frames=full['frames'],
                       factors=sorted(labels[id]))
            if id == AF:
                row['reason']='AF compatibility anchor; use frozen r6-r2 reference, no r7 tuning'
            elif id in STRESS:
                row['reason']=STRESS[id]
            elif forced:
                row['reason']='same group as forced tuning case: '+', '.join(sorted(forced))
            details.append(row)
    return dict(format='posehub.r7-validation-split/1', catalogSha256=CATALOG_SHA,sourceIndexSha256=SOURCE_SHA,
                seed=SEED, method='grouped deterministic allocation by catalog category, difficulty, archived hand modes and crotch configuration',
                protocol='Historical r6 results may identify prescribed tuning stress cases. Freeze R7 model, runtime, recipes and measurement policy before opening its holdout results. No candidate data is read by this splitter.',
                tune=sorted(train_names),holdout=sorted(check_names),actions=sorted(details,key=lambda x:x['id']),
                strata={feature:dict(total=count,holdout=cumulative[feature],tune=count-cumulative[feature])
                        for feature,count in sorted(total.items())})


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--catalog',type=Path,required=True)
    p.add_argument('--source-index',type=Path,required=True)
    p.add_argument('--out',type=Path,required=True)
    a = p.parse_args()
    report = split(load_pinned(a.catalog,CATALOG_SHA),load_pinned(a.source_index,SOURCE_SHA))
    data = (json.dumps(report,ensure_ascii=False,indent=2)+'\n').encode('utf-8')
    with a.out.open('xb') as f:
        f.write(data)
    print(json.dumps(dict(tune=len(report['tune']),holdout=len(report['holdout']),sha256=sha256(data).hexdigest())))


if __name__ == '__main__':
    main()
