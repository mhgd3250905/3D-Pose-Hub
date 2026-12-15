"""Read an unmerged exercise at its recorded Git commit, isolated from production."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess


def stage(item, write=False):
    revision = item['snapshot']
    draft = None
    if revision == 'F:/PoseHub-v3/work/full-body-gaps-r2/' and item.get('source') == '工作树草稿':
        draft = Path(revision).resolve()
        revision = 'draft-' + item['recipeSha256Lf']
        if not re.fullmatch('draft-[a-f0-9]{64}', revision):
            raise ValueError('Invalid draft recipe digest')
    elif not re.fullmatch('[a-f0-9]{40}', revision):
        raise ValueError('Expected a full commit ID')
    base = Path('output/motion-review-sources') / revision

    def pinned(path, digest):
        target = base / path
        if not target.resolve().is_relative_to(base.resolve()) or not path.startswith(('catalog/', 'drill-anim/', 'tools/')):
            raise ValueError('Unexpected snapshot path')
        if write and not target.exists():
            if draft is None:
                data = subprocess.check_output(['git', 'show', revision + ':' + path])
            else:
                source = (draft / path).resolve()
                if not source.is_relative_to(draft):
                    raise ValueError('Draft source outside its worktree')
                data = source.read_bytes()
        else:
            data = target.read_bytes()
        if hashlib.sha256(data.replace(b'\r\n', b'\n')).hexdigest() != digest:
            raise ValueError('Snapshot mismatch at ' + path)
        if write and not target.exists():
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open('xb') as out:
                out.write(data)
        return data

    recipe = json.loads(pinned(item['recipe'], item['recipeSha256Lf']))
    if recipe['spec'] != item['spec'] or recipe['specSha256Lf'] != item['specSha256Lf']:
        raise ValueError('Unexpected source selection')
    for key in ('spec', 'text'):
        pinned(item[key], item[key+'Sha256Lf'])
    if revision=='2628552ba846595f08206ceeace7845de33bc7f2' and recipe['id'] in ('t-roll-adductors','t-roll-glutes'):
        # These direct and transitive imports were omitted from the historical recipe.
        pinned('drill-anim/lib/home-anim.mjs','1798c9e55c28b32391b7ef32aa358427b4743ee1959f86ec488a95fe88a05557')
        pinned('drill-anim/lib/ss-geo.mjs','45ca774079e3a85ecc4f924a3220d4baa721f0435e16f6e6e21ffa19e17e8603')
    for path, digest in recipe['r2DepsSha256Lf'].items():
        pinned(path, digest)

    # The production loader resolves spec paths against the project root.
    # Only redirect the local copy. All other fields must remain identical.
    recipe['spec'] = (base / item['spec']).as_posix()
    run = base / 'recipes' / Path(item['recipe']).name
    if write and not run.exists():
        run.parent.mkdir(parents=True, exist_ok=True)
        with run.open('x', encoding='utf8', newline='\n') as out:
            json.dump(recipe, out, ensure_ascii=False, indent=2)
            out.write('\n')
    if json.loads(run.read_bytes()) != recipe:
        raise ValueError('Unexpected changes in the local recipe')
    return run.as_posix()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('root', type=Path)
    parser.add_argument('id')
    args = parser.parse_args()
    actions = json.loads((args.root / '动作来源.json').read_bytes())['actions']
    print(stage(actions[args.id], write=True))
