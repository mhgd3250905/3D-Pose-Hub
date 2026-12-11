#!/usr/bin/env python3
"""Generate or check the repository's human-readable action index."""

import argparse
from pathlib import Path

from validate import ROOT, TAGS, PUBLISHED, library_sources, load


OUTPUT = Path(TAGS, 'library-index.md')
CATEGORIES = (
    ('strength', '力量'),
    ('stability-control', '核心与稳定'),
    ('balance', '平衡'),
    ('cardio', '有氧'),
    ('mobility', '活动度'),
    ('static-stretch', '静态拉伸'),
    ('dynamic-stretch', '动态拉伸'),
    ('breathing', '呼吸'),
    ('assessment', '评估'),
    ('showcase', '动作展示'),
)


def cell(value):
    return str(value).replace('|', '\\|').replace('\n', ' ').strip()


def render():
    errors = []
    sources, published, showcase, reviewed_families = library_sources(errors)
    if errors:
        raise ValueError('\n'.join(errors))
    snapshot = load(PUBLISHED)
    pack = snapshot['pack']
    catalog_url = snapshot['catalogUrl']
    groups = {key: [] for key, _ in CATEGORIES}
    dimensions = load(Path(TAGS, 'vocabulary.json'))['dimensions']

    def label(dimension, keys):
        values = dimensions[dimension]['values']
        return '、'.join(values[k]['zh'] for k in keys)

    for action_id, source in sorted(sources.items(), key=lambda pair: pair[0].casefold()):
        definition = load(source)
        tag = load(Path(TAGS, 'actions', action_id + '.json'))
        is_showcase = action_id in showcase
        if is_showcase:
            status = '公开展示'
        elif action_id in published:
            status = f'{pack} 已收录'
        elif action_id in reviewed_families:
            family = reviewed_families[action_id]
            status = f'[本机成片已验收](../production/{family}/README.md)'
        else:
            status = '设计候选'
        text_link = Path(source).relative_to(ROOT).as_posix()
        text_link = text_link.removeprefix('catalog/ai-tags/') if text_link.startswith('catalog/ai-tags/release-text/') else '../' + text_link.removeprefix('catalog/')
        text = '发布说明' if is_showcase else '双语说明'
        fields = [
            '[' + cell(definition['name']['zh']) + '](actions/' + action_id + '.json)<br>' + cell(definition['name']['en']),
            '[' + text + '](' + text_link + ')',
            status,
            cell(label('bodyRegion', tag['bodyRegion'])),
            cell(label('equipment', tag['requiredEquipment']) or '徒手') if not is_showcase else '展示',
            cell(label('scenes', tag['scenes'])) if not is_showcase else '—',
            cell(tag['aiSummary']['zh']),
        ]
        category = 'showcase' if is_showcase else tag['trainingType'][0]
        groups[category].append('| ' + ' | '.join(fields) + ' |')

    local_reviewed = reviewed_families.keys() - published
    local_candidates = sources.keys() - published - local_reviewed
    local_status = f'另有 {len(local_candidates)} 个设计候选。'
    if local_reviewed:
        local_status = f'另有 {len(local_reviewed)} 项本机成片已验收，{len(local_candidates)} 个设计候选。'
    lines = [
        '# Pose-Hub 动作库总表',
        '',
        f'本表按稳定 ID 收录 {len(sources)} 个动作。公开 {pack} 有 {len(published) - len(showcase)} 项训练、{len(showcase)} 项展示，{local_status}',
        '点击动作名看详细标签，点击双语说明看动作要领、剂量和执行节奏。标签是供选动作使用的草稿，分渠道的发布状态和复现出处见版本台账。',
        '',
        '兼有本地文案与公开条目时，本表展示本地制作文案。两种语义要分别查源。例如本地 `s-9090` 是静态前倾拉伸，r2-v40 同 ID 是「90/90 坐姿换髋」。',
        '',
        f'[维护说明](README.md) · [版本台账](../../docs/version-ledger.md) · [公开 {pack} 原目录]({catalog_url})',
    ]
    for key, heading in CATEGORIES:
        entries = groups[key]
        if not entries:
            continue
        lines += [
            '',
            f'## {heading}（{len(entries)}）',
            '',
            '| 动作 | 说明入口 | 状态 | 部位 | 器材 | 场景 | 动作说明 |',
            '| --- | --- | --- | --- | --- | --- | --- |',
            *entries,
        ]
    return '\n'.join(lines) + '\n'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='check the index for drift')
    args = parser.parse_args()
    try:
        content = render()
    except (ValueError, OSError) as error:
        parser.error(str(error))
    if args.check:
        if not OUTPUT.is_file() or OUTPUT.read_text(encoding='utf-8') != content:
            parser.error('index is stale; regenerate with python tools/ai-tags/index.py')
        print('Action index matches its definitions and labels.')
    else:
        OUTPUT.write_text(content, encoding='utf-8', newline='\n')


if __name__ == '__main__':
    main()
