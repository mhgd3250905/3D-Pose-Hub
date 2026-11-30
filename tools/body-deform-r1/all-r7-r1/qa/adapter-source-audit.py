"""Verify source receipts for V5's visible grip and finger variants before R7 replay."""

import argparse
from collections import Counter
from functools import lru_cache
from hashlib import sha256
import json
from pathlib import Path, PurePosixPath
import subprocess

SOURCE_SHA = '734ec3db2bbd2f75379c29e777b16964c5167b59dd72f0bc3110e20e01ff1be2'
SPLIT_SHA = 'e4dbff58acd84ba8c5e86f6c7aa9a17055763c7b0e5b95dd799fc2cf24cda85e'
MODEL_PATH = 'tools/v5/runtime/model/coach-v3r3-wristfix.glb'
MODES = ('grip','grip2','hubGraspHands')


def hash_bytes(data):
    return sha256(data).hexdigest()


def bound_file(root, rel):
    path = PurePosixPath(rel)
    if path.is_absolute() or '..' in path.parts or ':' in rel or '\\' in rel:
        raise ValueError('Unsafe frozen source path: '+rel)
    result = (root/rel).resolve()
    if not result.is_relative_to(root.resolve()):
        raise ValueError('Frozen source is outside its root: '+rel)
    return result


def pinned(root, record):
    p = bound_file(root,record['path'])
    data = p.read_bytes()
    if len(data)!=record['bytes'] or hash_bytes(data)!=record['sha256']:
        raise ValueError('File receipt differs: '+record['path'])
    return json.loads(data)


@lru_cache(maxsize=None)
def pinned_git(repo, commit, file, expected):
    data = subprocess.check_output(['git','show',f'{commit}:{file}'],cwd=repo,stderr=subprocess.PIPE)
    if hash_bytes(data)==expected:
        ref = 'git-blob'
    elif file.endswith(('.js','.mjs','.json')) and hash_bytes(data.replace(b'\r\n',b'\n'))==expected:
        ref = 'git-blob-lf'
    elif file.endswith(('.js','.mjs','.json')) and hash_bytes(data.replace(b'\r\n',b'\n').replace(b'\n',b'\r\n'))==expected:
        ref = 'git-blob-crlf'
    else:
        raise ValueError('Git source differs from render fingerprint: '+file)
    return dict(path=file,sha256=expected,readback=ref)


def classify(controls, frames, id):
    counts = Counter()
    if controls is None:
        return counts
    if controls['id']!=id or controls['count']!=frames or len(controls['frames'])!=frames:
        raise ValueError('Incorrect controls cursor/identity')
    for n,row in enumerate(controls['frames']):
        if row['frame']!=n:
            raise ValueError('Incorrect controls frame index')
        for side,v in row.get('v5r2Hands',{}).items():
            if side not in ('left','right') or len(v)!=19 or any(not isinstance(x,(int,float)) for x in v):
                raise ValueError('Unexpected archived finger channel')
            counts[side]+=1
    return counts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo',type=Path,required=True)
    parser.add_argument('--archive',type=Path,required=True)
    parser.add_argument('--sources',type=Path,required=True)
    parser.add_argument('--split',type=Path,required=True)
    parser.add_argument('--out',type=Path,required=True)
    args = parser.parse_args()
    sources_bytes, split_bytes = args.sources.read_bytes(), args.split.read_bytes()
    if hash_bytes(sources_bytes)!=SOURCE_SHA or hash_bytes(split_bytes)!=SPLIT_SHA:
        raise ValueError('Unexpected catalog or split identity')
    values = json.loads(sources_bytes)
    split = {a['id']:a['subset'] for a in json.loads(split_bytes)['actions']}
    result = []
    for a in values['sources']:
        id, full = a['id'], a['full']
        baseline = full.get('baseline') or {}
        expected = baseline.get('actualSetup') or {}
        modes = {key:expected[key] for key in MODES if expected.get(key)}
        frequency = (full.get('sceneControlFrameCounts') or {}).get('v5r2Hands',0)
        if not (modes or frequency):
            continue
        row = dict(id=id, subset=split[id], frames=full['frames'], fps=full['fps'],
                   sourcePoseSha256=full['track']['sha256'], approvedModes=modes,
                   archive=full['archive'], renderCommit=full['renderCommit'], failures=[])
        try:
            files = {name:pinned(args.archive,meta) for name,meta in full['archive'].items()}
            layer, archive, recipe = (files[key] for key in ('layerManifest','poseArchive','recipe'))
            if layer['actionId']!=id or archive['actionId']!=id or recipe['id']!=id:
                raise ValueError('Archived action identities differ')
            if archive['fps']!=full['fps'] or len(archive['frames'])!=full['frames']+1:
                raise ValueError('Incorrect approved master frame order/count')
            setup = layer['v5']['setup']
            if any(setup.get(k)!=expected.get(k) for k in MODES):
                raise ValueError('Approved hand adapter observations did not match layer manifest')
            if full.get('sceneControls'):
                controls = pinned(args.sources.parent, full['sceneControls'])
                if controls['archivedPoseSha256']!=full['archive']['poseArchive']['sha256']:
                    raise ValueError('Archived controls point to a different source')
                row['renderedFingerFrameCountsBySide'] = dict(classify(controls,full['frames'],id))
                for control, frame in zip(controls['frames'],archive['frames'][:-1],strict=True):
                    if control.get('v5r2Hands')!=frame.get('v5r2Hands'):
                        raise ValueError('Packaged finger channels changed')
                row['sceneControlsSha256'] = full['sceneControls']['sha256']
            meta = baseline['rendererSha256']
            candidates = [file for file in meta if file==MODEL_PATH or '/v5-hub' in file or '/wristfix-' in file or '/v5r2-ext' in file]
            row['rendererInputs'] = []
            for file in sorted(candidates):
                try:
                    row['rendererInputs'].append(pinned_git(args.repo,full['renderCommit'],file,meta[file]))
                except (subprocess.CalledProcessError,ValueError):
                    row['failures'].append('Renderer source readback unresolved: '+file)
            row['visibleModes'] = sorted(set(modes) | ({'archived-fingers'} if frequency else set()))
        except (ValueError,OSError,KeyError) as error:
            row['failures'].append(str(error))
        result.append(row)
    if len(result)!=86:
        raise ValueError('Expected 86 existing alternate hand cases')
    report = dict(format='posehub.v5-alternate-hand-source-audit/1',sourceIndexSha256=SOURCE_SHA, splitSha256=SPLIT_SHA,
                  policy='These are readback-verified inputs of the actual old V5 renderer. They are prerequisites for structural parity and do not constitute a candidate renderer replay.',
                  counts=dict(total=len(result), sourceReadbackPassed=sum(not a['failures'] for a in result),
                              tune=sum(a['subset']=='tune' for a in result),holdout=sum(a['subset']=='holdout' for a in result)),
                  actions=sorted(result,key=lambda a:a['id']))
    with args.out.open('x',encoding='utf-8',newline='\n') as file:
        json.dump(report,file,ensure_ascii=False,indent=2,allow_nan=False)
        file.write('\n')
    print(json.dumps(report['counts']))


if __name__ == '__main__':
    main()
