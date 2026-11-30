"""Select each catalog action and the actual archived V5 baseline setup."""

import argparse
from pathlib import Path
import json

SIDES = {'left', 'right'}
MODEL = 'tools/v5/runtime/model/coach-v3r3-wristfix.glb'


def read(path):
    return json.loads(path.read_bytes())


def hand_sides(info):
    if not info:
        return set()
    if isinstance(info,str) and info in SIDES:
        return {info}
    if isinstance(info,dict):
        return hand_sides(info.get('sides') or info.get('side')) or SIDES
    if isinstance(info,list) and all(isinstance(x,str) and x in SIDES for x in info):
        return set(info)
    return SIDES


def assemble(sources, layer_checks):
    root = sources.parent
    index = read(sources)
    if index.get('failures'):
        raise ValueError('Some catalog sources are unavailable')
    tasks = []
    for row in index['sources']:
        id = row['id']
        full = row['full']
        track = full['track']
        job = dict(id=id, source=(root/track['path']).as_posix(), sourceSha256=track['sha256'],
                   compareLayers=id in layer_checks, patch=None, floorY=0, specialHands=[], sourceLimitations=[])
        if id == 'breaking-airflare':
            if not full['lockFlags']:
                raise ValueError('AF track lacks real lock flags')
        else:
            baseline = full['baseline']
            approved_sha = baseline['rendererSha256'].get(MODEL)
            setup = baseline['actualSetup']
            if baseline['modelPath'] != MODEL or not approved_sha:
                raise ValueError(f'Unexpected approved model for {id}')
            job['approvedModelSha256'] = approved_sha
            job['floorY'] = setup['matTop'] if setup.get('matTop') and 0 < setup['matTop'] < .05 else 0
            crotch = baseline['crotchFix'] or {}
            if 'patch' in crotch:
                job['patch'] = dict(path=crotch['patch'], sha256=crotch['patchSha256'])
            special = set()
            for feature in ('grip','grip2','hubGraspHands'):
                special.update(hand_sides(setup.get(feature)))
            if full['sceneControlFrameCounts'].get('v5r2Hands',0):
                special.update(SIDES)
            job['specialHands'] = sorted(special)
        tasks.append(job)
    actual = {j['id'] for j in tasks}
    if not layer_checks <= actual:
        raise ValueError('Missing requested layer comparison: ' + str(layer_checks - actual))
    return tasks


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--sources', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--layer-comparison', nargs='*', default=[])
    args = parser.parse_args()
    tasks = assemble(args.sources, set(args.layer_comparison))
    if len(tasks) != 300 or len({j['id'] for j in tasks}) != 300:
        raise ValueError('Expected all 300 actions')
    with args.out.open('x',encoding='utf-8',newline='\n') as f:
        json.dump(tasks,f,ensure_ascii=False,indent=2)
        f.write('\n')
    print(f'{len(tasks)} actions, {sum(bool(j["specialHands"]) for j in tasks)} alternate hand receipts')


if __name__ == '__main__':
    main()
