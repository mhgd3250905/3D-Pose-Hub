"""Local copy of the b2000 Pose Studio preview + candidate anims + side-by-side compare page.
python build_site.py [--site F:/PoseHub-v3/breaking-r30/preview-site/site] [--base https://b2000.pose-studio.pages.dev]
Downloads the deployed site files that are missing (list = the live page's network requests for ?anim=breaking-2000,
?anim=breaking-airflare and the default entry, 2026-11-23), installs every anim in ANIMS as anim/<id>.json and
anim/<id>-v3r3.json (the app asks for -v3r3 first), checks that the deployed copies of the released anims are byte-identical
to release/, writes anims.json and copies compare.html. Serve the folder with serve.py."""
import argparse, hashlib, json, os, shutil, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__)); BREAK = os.path.normpath(os.path.join(HERE, '..', '..'))
FILES = ['index.html', 'style.css', 'app.js', 'crotchfix.js', 'fx.js', 'toon-r5.js',
         'model/coach-v3r3.glb', 'model/hair-v3r5.glb', 'anim/flare-arm8legs-v3r3.json',
         'anim/breaking-2000.json', 'anim/breaking-2000-v3r3.json', 'anim/breaking-airflare.json', 'anim/breaking-airflare-v3r3.json',
         'vendor/three.module.min.js', 'vendor/libs/lz-string.min.js', 'vendor/addons/BufferGeometryUtils.js', 'vendor/addons/CSS2DRenderer.js',
         'vendor/addons/GLTFLoader.js', 'vendor/addons/OrbitControls.js', 'vendor/addons/TransformControls.js', 'vendor/addons/meshopt_decoder.module.js']
# id, source (relative to tools/v5/breaking), label, changed frame window (None = released anim)
ANIMS = [
    ('breaking-2000', 'release/breaking-2000.json', '2000 r29 定稿（网页现版本）', None),
    ('breaking-2000-r30d', 'r30/anim/anim-2000-r30d.json', '2000 r30d 候选：站姿、交叉步站直（非重点，暂停）', [0, 236]),
    ('breaking-2000-r31', 'r30/anim/anim-2000-r31.json', '2000 r31 候选：叠撑旋转，头不再被前臂穿过', [429, 767]),
    ('breaking-2000-r32', 'r30/anim/anim-2000-r32.json', '2000 r32 候选：r31 + 落地时右腿不再穿过右臂', [429, 866]),
    ('breaking-airflare', 'release/breaking-airflare.json', 'Air Flare r7 定稿', None),
]
md5 = lambda p: hashlib.md5(open(p, 'rb').read()).hexdigest()

ap = argparse.ArgumentParser(); ap.add_argument('--site', default='F:/PoseHub-v3/breaking-r30/preview-site/site')
ap.add_argument('--base', default='https://b2000.pose-studio.pages.dev'); A = ap.parse_args()
for f in FILES:
    dst = os.path.join(A.site, f)
    if os.path.exists(dst): continue
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    url = A.base + '/' + ('' if f == 'index.html' else f)
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=120) as r:
        open(dst, 'wb').write(r.read())
    print('downloaded', f, os.path.getsize(dst))
manifest = []
for aid, src, label, changed in ANIMS:
    s = os.path.join(BREAK, src); m = md5(s)
    for name in (aid + '.json', aid + '-v3r3.json'):
        dst = os.path.join(A.site, 'anim', name)
        if changed is None and os.path.exists(dst):
            print(f'{name}: deployed copy', 'matches release/' if md5(dst) == m else 'DIFFERS from release/ -> replaced locally')
            if md5(dst) == m: continue
        shutil.copyfile(s, dst)
    frames = json.load(open(s, encoding='utf8'))['count']
    manifest.append({'id': aid, 'label': label, 'src': src, 'md5': m, 'frames': frames, 'changed': changed})
    print(f'{aid}: {src} md5 {m[:8]} {frames} frames' + (f' changed f{changed[0]}-{changed[1]}' if changed else ''))
json.dump(manifest, open(os.path.join(A.site, 'anims.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
shutil.copyfile(os.path.join(HERE, 'compare.html'), os.path.join(A.site, 'compare.html'))
print('site ready:', A.site)
