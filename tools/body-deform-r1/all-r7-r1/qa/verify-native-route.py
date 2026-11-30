"""Read back the archived V5 geometry route for every frozen R7 action."""

import argparse
from hashlib import sha256
import json
from pathlib import Path, PurePosixPath

MANIFEST = 'be950dbd262c02a438ebc2a09bbcb7c33f26d939e9153d4a29a943aa2bfb30a7'
SOURCE = '734ec3db2bbd2f75379c29e777b16964c5167b59dd72f0bc3110e20e01ff1be2'
SPLIT = 'e4dbff58acd84ba8c5e86f6c7aa9a17055763c7b0e5b95dd799fc2cf24cda85e'
BASE = 'tools/body-deform-r1/'
MODEL = 'tools/v5/runtime/model/coach-v3r3-wristfix.glb'


def require(value, message):
    if not value:
        raise ValueError(message)


def bytes_at(root, record):
    relative = record['path']
    path = PurePosixPath(relative)
    require(not path.is_absolute() and '..' not in path.parts and ':' not in relative and '\\' not in relative, 'Unsafe receipt path: '+relative)
    file = (root/relative).resolve()
    require(file.is_relative_to(root.resolve()), 'Receipt escaped root: '+relative)
    data = file.read_bytes()
    require(len(data)==record['bytes'] and sha256(data).hexdigest()==record['sha256'], 'Receipt changed: '+relative)
    return data


def load(path, expected):
    data = path.read_bytes()
    require(sha256(data).hexdigest()==expected, 'Frozen QA input changed: '+path.name)
    return json.loads(data)


def af_route(root, profile, source):
    old = json.loads(bytes_at(root,profile['manifest']))
    home = (root/profile['manifest']['path']).parent
    files = {f['path']:bytes_at(home,f) for f in old['files']}
    descriptor = json.loads(files[old['deformation']['path']])
    require(descriptor['full']['frames']==661 and descriptor['loop']['frames']==248, 'AF frame counts differ')
    require(descriptor['full']['source']['sha256']==source['full']['track']['sha256'] and
            descriptor['loop']['source']['sha256']==source['loop']['track']['sha256'], 'AF r9g source pair differs')
    return dict(sourcePoseSha256=descriptor['full']['source']['sha256'],loopSha256=descriptor['loop']['source']['sha256'],
                phase='byte-identical-published-AF-r6-r2',payloadAssetsReadBack=len(files))


def native_route(repo, archive, action, source, profile):
    full = source['full']
    approval = full['baseline']
    refs = full['archive']
    require(action['profile']=='v5-native-r6-surface' and action['afPants']=='off', 'Wrong non-AF policy')
    require(action['archivedScene']==refs['layerManifest'] and action['archivedRecipe']==refs['recipe'] and
            action['renderCommit']==full['renderCommit'] and action['v5HostEntry']==approval['entry'], 'Historical recipe or scene reference changed')
    require(approval['modelPath']==MODEL and approval['rendererSha256'][MODEL]==profile['model']['sha256'], 'Non-AF body fingerprint differs')
    layer = json.loads(bytes_at(archive,refs['layerManifest']))
    recipe = json.loads(bytes_at(archive,refs['recipe']))
    pose = json.loads(bytes_at(archive,refs['poseArchive']))
    bytes_at(archive,refs['sourceBundle'])
    require(layer['actionId']==action['id']==recipe['id']==pose['actionId'] and pose['fps']==action['fps'] and
            len(pose['frames'])==action['frames']+1, 'Archived pose and recipe disagree')
    require(layer['v5']['setup'].get('matTop')==approval['actualSetup'].get('matTop'), 'Archived support plane disagrees')
    old_crotch=approval.get('crotchFix') or {}
    patch=action.get('v5PantsPatch')
    if 'patch' in old_crotch:
        require(patch and patch['path']==old_crotch['patch'] and patch['sha256']==old_crotch['patchSha256'], 'Archived trousers weights changed')
        bytes_at(repo,patch)
    else:
        require(patch is None, 'R7 introduced a trousers override')
    controls=full.get('sceneControls')
    if controls:
        details=json.loads(bytes_at(repo/(BASE+'all-r6-r1'),controls))
        require(details['archivedPoseSha256']==refs['poseArchive']['sha256'], 'Archived fingers/head provenance changed')
    return dict(phase='native-V5-route-readback',oldV5ModelSha256=approval['rendererSha256'][MODEL],
                approvedPoseFrames=len(pose['frames'])-1,approvedPoseSha256=refs['poseArchive']['sha256'],
                handModes=approval['hands'],approvedV5CrotchPatch=old_crotch.get('patch'),
                exactArchivedControlReference=controls['sha256'] if controls else None)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--repo',type=Path,required=True)
    p.add_argument('--archive',type=Path,required=True)
    p.add_argument('--out',type=Path,required=True)
    a = p.parse_args()
    root = a.repo.resolve()
    base = root/BASE
    manifest = load(base/'all-r7-r1/manifest.json',MANIFEST)
    sources = {s['id']:s for s in load(base/'all-r6-r1/source-index.json',SOURCE)['sources']}
    split = {s['id']:s for s in load(base/'all-r7-r1/qa/validation-split.json',SPLIT)['actions']}
    profiles = manifest['profiles']
    profile = profiles['v5-native-r6-surface']
    for f in ('model','runtime','appearance'):
        bytes_at(root,profile[f])
    rows = []
    for action in manifest['actions']:
        id = action['id']
        require(action['validationSet']==split[id]['subset'], 'Candidate altered frozen validation membership')
        row = dict(id=id,subset=split[id]['subset'])
        try:
            source = sources[id]
            require(action['fps']==source['full']['fps'] and action['frames']==source['full']['frames'], 'Candidate changes motion timing')
            if id == 'breaking-airflare':
                row.update(af_route(root,profiles['af-r6-passthrough'],source))
            else:
                row.update(native_route(root,a.archive,action,source,profile))
            row['sourceReadbackPassed']=True
        except (ValueError,OSError,KeyError,TypeError) as e:
            row.update(sourceReadbackPassed=False,error=str(e).replace(str(root),'{repo}').replace(str(a.archive),'{archive}'))
        rows.append(row)
    require(len(rows)==len(sources)==len(split)==len({r['id'] for r in rows})==300,'Expected complete 300 action identities')
    counts = dict(actions=len(rows), sourceReadbackPassed=sum(r['sourceReadbackPassed'] for r in rows),
                  passedTuneReferences=sum(r['sourceReadbackPassed'] and r['subset']=='tune' for r in rows),
                  passedHoldoutReferences=sum(r['sourceReadbackPassed'] and r['subset']=='holdout' for r in rows))
    contents = dict(format='posehub.all-r7-native-route-readback/1',r7ManifestSha256=MANIFEST,
                    validationSplitSha256=SPLIT,counts=counts,
                    scope='Archive identity and geometry route verification only. Non-AF uses exact native V5 renderer geometry; this structural proof does not attest newly measured dynamic positions, absolute wrist gate pass, or real-device performance.',
                    rows=rows)
    with a.out.open('x',encoding='utf-8',newline='\n') as output:
        json.dump(contents,output,ensure_ascii=False,indent=2,allow_nan=False)
        output.write('\n')
    print(json.dumps(counts))
    if counts['sourceReadbackPassed']!=300:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
