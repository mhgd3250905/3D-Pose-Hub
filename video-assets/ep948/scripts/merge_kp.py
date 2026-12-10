# -*- coding: utf-8 -*-
"""Merge sit-slouch-B and breaking six-step keypoints into the 225-frame hook2.kp.json.

Output order (matching compose_hook2.py):
  0..65    sit  (master 0..65)
  66..134  break (source frame round(i*299/68) for i=0..68)
  135..224 sit  (master 75..164)

usage: python merge_kp.py <kp_sit.json> <kp_break.json> <out.json>
"""
import json, sys

JOINTS = ['leftHip','rightHip','leftKnee','rightKnee','leftAnkle','rightAnkle',
          'leftShoulder','rightShoulder','leftWrist','rightWrist','head','waist']
FRONT = list(range(0, 66))
BACK = list(range(75, 165))
N_BREAK = 69
SRC = 300


def by_master(path):
    d = json.load(open(path, encoding='utf-8'))
    return {int(f['master']): f['kp'] for f in d['frames']}


def main():
    kp_sit = by_master(sys.argv[1])
    kp_break = by_master(sys.argv[2])
    out_frames = []
    for m in FRONT:
        out_frames.append({'i': len(out_frames), 'master': m, 'kp': kp_sit[m]})
    for k in range(N_BREAK):
        s = round(k * (SRC - 1) / (N_BREAK - 1))
        out_frames.append({'i': len(out_frames), 'master': s, 'kp': kp_break[s]})
    for m in BACK:
        out_frames.append({'i': len(out_frames), 'master': m, 'kp': kp_sit[m]})
    assert len(out_frames) == 225, len(out_frames)
    # sanity: all joints present and finite (close-up crops legs, so some joints may fall outside 0..720)
    import math
    for f in out_frames:
        for j in JOINTS:
            p = f['kp'].get(j)
            assert p and all(math.isfinite(v) for v in p), (f['i'], j, p)
    out = {
        'format': 'pose-hub-vid-keypoints@1',
        'clip': 'hook2',
        'video': 'hook2.rgb-alpha.mp4',
        'fps': 30,
        'frames_count': 225,
        'coords': 'Pixels of the top 720x720 RGB half. Origin top-left pixel corner; x right, y down.',
        'imageSize': [720, 720],
        'joints': JOINTS,
        'source': {
            'note': 'Composite: b0/b2 = sit-slouch-B side close-up (recipe video-assets/ep948/recipes/sit-slouch-b-side.json, masters 0-65 & 75-164); b1 = library h-breaking-six-step-slow (catalog recipe), source frames 0..299 downsampled to 69 (2.3s real speed).',
            'sitRecipe': 'video-assets/ep948/recipes/sit-slouch-b-side.json',
            'breakRecipe': 'catalog/production/full-body-gaps-r2-batch2/recipes/h-breaking-six-step-slow.json',
            'bodyPoint': 'hub rig joints (V5 copies the solved pose from them)',
        },
        'frames': out_frames,
    }
    json.dump(out, open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False)
    print('wrote', sys.argv[3], 'frames', len(out_frames))


if __name__ == '__main__':
    main()
