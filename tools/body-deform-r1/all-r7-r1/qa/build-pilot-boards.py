"""Build same-crop side-by-side comparisons from the archived and candidate V5 stills."""

import argparse
from hashlib import sha256
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont


HEADERS = {
    't-quadruped-backhand-press': '四足手背支撑',
    't-seated-straddle-lifts': '坐姿分腿抬腿',
    't-high-plank-back-kick': '宽距平板后踢',
    'h-wall-straddle': '仰卧靠墙分腿',
    'h-sumo-pry': '相扑深蹲肘推膝',
    's-pigeon': '鸽子式',
}
APPS = {'flare': 'Flare', 'hiplab': 'HipLab'}
BG = '#f5f3ef'
FG = '#282523'
MUTED = '#655e57'
FRAME = '#ffffff'
CELL = 520
GAP = 18
MARGIN = 22
PAIR_W = 2 * CELL + GAP + 2 * MARGIN
PAIR_H = CELL + 114


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8', errors='replace'))


def project(image_path, crop):
    with Image.open(image_path) as master:
        if master.size != (1080, 1080):
            raise ValueError(f'Wrong archived master size {image_path.name}')
        body = master.convert('RGBA').crop(tuple(crop)).resize((CELL, CELL), Image.Resampling.LANCZOS)
    paper = Image.new('RGBA', (CELL, CELL), FRAME)
    return Image.alpha_composite(paper, body).convert('RGB')


def pair_canvas(pilot, baseline, candidate, font, heading, meta):
    canvas = Image.new('RGB', (PAIR_W, PAIR_H), BG)
    draw = ImageDraw.Draw(canvas)
    draw.text((MARGIN, 18), HEADERS[pilot['id']], fill=FG, font=heading)
    draw.text((MARGIN, 60), f"{pilot['id']}    f{pilot['keyframesInArchive']['peak']}", fill=MUTED, font=meta)
    for index, (title, image) in enumerate((('现行 V5', baseline), ('r7 外观候选', candidate))):
        x = MARGIN + index * (CELL + GAP)
        draw.text((x + CELL, 54), title, anchor='ra', fill=FG, font=font)
        canvas.paste(image, (x, 90))
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pilots', type=Path, required=True)
    parser.add_argument('--archive', type=Path, required=True)
    parser.add_argument('--candidate', type=Path, required=True, help='Folder containing one renderer run per action ID.')
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--font', type=Path, required=True)
    args = parser.parse_args()
    args.out.mkdir(parents=True)
    sizes = [25, 31, 19]
    fonts = [ImageFont.truetype(str(args.font), size) for size in sizes]
    images = {key: [] for key in APPS}
    receipts = []
    for pilot in read_json(args.pilots)['pilots']:
        action = pilot['id']
        frame = pilot['keyframesInArchive']['peak']
        leaf = Path('v5-toon/body') / f'm-{frame:04d}.png'
        archived_pose = args.archive / pilot['archivePose']['path']
        old_body = archived_pose.parent / leaf
        new_root = args.candidate / action / 'masters' / action
        new_body = new_root / leaf
        old_layer = read_json(old_body.parents[2] / 'layer-manifest.json')
        new_layer = read_json(new_root / 'layer-manifest.json')
        probe = new_layer['r7Probe']
        scene = probe['scene']
        old_pose_data, new_pose_data = (read_json(p) for p in (archived_pose, new_root / 'v5-pose.json'))
        old_pose = next(p for p in old_pose_data['frames'] if p['frame'] == frame)
        new_pose = next(p for p in new_pose_data['frames'] if p['frame'] == frame)
        selected_fields = ('p', 'q', 'scapulaShift', 'headFlexDeg', 'v5r2Hands', 'v5r2Head')
        if any(old_pose.get(k) != new_pose.get(k) for k in selected_fields):
            raise ValueError(f'Recorded production pose differs in r7 scene {action} f{frame}')
        geometry = scene['unchangedGeometry']
        if len(geometry) != 8 or scene['appearance']['surfaces'] != 8 or new_layer['pageErrors']:
            raise ValueError(f'Native V5 geometry record missing or candidate renderer failed for {action}')
        old_ref = next(row['files']['v5-toon/body'] for row in old_layer['frames'] if row['frame'] == frame)
        new_ref = next(row['files']['v5-toon/body'] for row in new_layer['frames'] if row['frame'] == frame)
        for p, ref in ((old_body, old_ref), (new_body, new_ref)):
            if p.stat().st_size != ref['bytes'] or digest(p) != ref['sha256']:
                raise ValueError(f'Archive master receipt differs at {action} f{frame}')
        frame_receipt = args.archive / pilot['baselineMediaSet'] / pilot['framing']['path']
        if digest(frame_receipt) != pilot['framing']['sha256']:
            raise ValueError(f'Changed archive crop for {action}')
        crop = read_json(frame_receipt)['crop']
        old_image, new_image = (project(p, crop) for p in (old_body, new_body))
        pair_image = pair_canvas(pilot, old_image, new_image, *fonts)
        pair_file = args.out / f'{action}-f{frame}-v5-r7.png'
        pair_image.save(pair_file, optimize=True)
        images[pilot['app']].append(pair_image)
        delta = ImageChops.difference(old_image, new_image).tobytes()
        different = sum(any(delta[i:i+3]) for i in range(0, len(delta), 3))
        receipts.append({'id': action, 'app': pilot['app'], 'frame': frame, 'crop': crop,
                         'baselineSha256': old_ref['sha256'], 'candidateSha256': new_ref['sha256'],
                         'samePose': True, 'comparedPoseFields': selected_fields,
                         'geometryUnchanged': True, 'geometryProof': geometry,
                         'drawAppearance': scene['appearance'], 'activeBoneCount':len(scene['bones']),
                         'visibleMeshes': scene['visibleMeshNames'], 'groundShadow':scene['shadows'],
                         'camera': scene['camera'], 'projection': scene['projection'], 'cameraView':scene['cameraView'],
                         'originalRenderCommit': probe['hostCommit'], 'sourceRecipeSha256':pilot['sourceRecipe']['sha256'],
                         'originalRendererFiles':probe['archivedRendererFiles'], 'runtime':new_layer['actualRuntime'],
                         'r7BridgeSha256': probe.get('candidateBridgeSha256'),
                         'pair': pair_file.name, 'pairSha256': digest(pair_file), 'differentPixels': different})
    boards = []
    for app, blocks in images.items():
        top = 78
        canvas = Image.new('RGB', (PAIR_W, top + sum(block.height for block in blocks)), BG)
        d = ImageDraw.Draw(canvas)
        d.text((MARGIN, 20), f'{APPS[app]}  试点外观对照', fill=FG, font=fonts[1])
        for block in blocks:
            canvas.paste(block, (0, top))
            top += block.height
        f = args.out / f'{app}-v5-r7-compare.png'
        canvas.save(f,optimize=True)
        boards.append({'file': f.name, 'sha256': digest(f), 'bytes': f.stat().st_size})
    report = {'format':'posehub.native-v5-r7-pilot-stills/1', 'pilots': receipts, 'boards': boards,
              'candidateScope':'Original V5 host pose, assets and render layout. R7 visual table only.'}
    (args.out / 'pilot-render.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8',newline='\n')


if __name__ == '__main__':
    main()
