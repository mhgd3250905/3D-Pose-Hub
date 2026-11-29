"""Verify the 17 matched raw framebuffers and summarize pixel changes in their foreground."""
from argparse import ArgumentParser
from pathlib import Path
from hashlib import sha256
import csv, json
import numpy as np
from PIL import Image

REGIONS={
    'pushup-63':('shoe soles',(500,502,720,657)),
    'squat-57':('shoe uppers',(453,605,671,752)),
    'flare-81':('pelvis and trousers',(343,390,559,499)),
    'af-178':('both hands',(469,663,736,726)),
    'rest-front':('neckline and shoulders',(358,207,551,295)),
    'rest-side':('hair and face profile',(385,99,505,241))}

def main():
    ap=ArgumentParser(description=__doc__)
    ap.add_argument('--root',type=Path,default=Path('F:/PoseHub-v3/audit/body-deform-round6/visual'))
    ap.add_argument('--out',type=Path)
    ap.add_argument('--reproduced',type=Path,help='Second capture directory from freshly rebuilt Chrome fixtures')
    ap.add_argument('--expect',type=Path,help='Check captured frame SHA-256 and camera against a frozen receipt')
    args=ap.parse_args();root=args.root;out=args.out or root
    out.mkdir(exist_ok=True,parents=True)
    receipts=[json.loads((root/v/'manifest.json').read_bytes()) for v in ['r5','r6']]
    a,b=receipts
    if (a['chrome'],a['backend'],a['width'],a['height'])!=(b['chrome'],b['backend'],b['width'],b['height']):
        raise ValueError('Browser, GPU or viewport differs')
    if len(a['shots'])!=17 or list(a['shots'])!=list(b['shots']):raise ValueError('Pose inventory differs')
    for resource,fingerprint in a['assets'].items():
        if b['assets'].get(resource)!=fingerprint:raise ValueError('Underlying R5 resource differs: '+resource)
    table=[];regions=[];frame_evidence={}
    rebuilt=[json.loads((args.reproduced/v/'manifest.json').read_bytes()) for v in ['r5','r6']] if args.reproduced else []
    for receipt,repeat in zip(receipts,rebuilt):
        if list(receipt['shots'])!=list(repeat['shots']):raise ValueError('Rebuilt sample IDs differ')
    for key in a['shots']:
        pair=[r['shots'][key] for r in receipts]
        for field in ['shot','camera','joints','hair']:
            if pair[0][field]!=pair[1][field]:raise ValueError(f'{key}: {field} changed')
        images=[]
        for i,(receipt,row) in enumerate(zip(receipts,pair)):
            png=root/receipt['variant']/(key+'.png')
            if sha256(png.read_bytes()).hexdigest()!=row['sha256']:raise ValueError(str(png)+' changed')
            images.append(np.asarray(Image.open(png).convert('RGB'),dtype=np.int16))
            if rebuilt:
                second=args.reproduced/receipt['variant']/(key+'.png')
                if row!=rebuilt[i]['shots'][key] or sha256(second.read_bytes()).hexdigest()!=row['sha256']:
                    raise ValueError(f'{key} differs in the rebuilt capture ({receipt["variant"]})')
        frame_evidence[key]=dict(r5PngSha256=pair[0]['sha256'],r6PngSha256=pair[1]['sha256'],
          projectionViewF64LESha256=sha256(np.array(pair[0]['camera'],dtype='<f8').tobytes()).hexdigest(),
          cameraEqual=pair[0]['camera']==pair[1]['camera'],projected22JointsEqual=pair[0]['joints']==pair[1]['joints'])
        im,other=images
        if im.shape!=(900,900,3) or im.shape!=other.shape:raise ValueError(key+' bad framebuffer')
        if not np.array_equal(im[0,0],other[0,0]):raise ValueError(key+' background changed')
        fg=np.max(np.abs(im-im[0,0]),axis=2)>18
        fg2=np.max(np.abs(other-other[0,0]),axis=2)>18
        union=fg|fg2;delta=np.max(np.abs(im-other),axis=2)
        table.append({'id':key,'r5Sha256':pair[0]['sha256'],'r6Sha256':pair[1]['sha256'],
          'foregroundUnionPixels':int(union.sum()),'foregroundMaxRGBChangeAbove8Pixels':int(((delta>8)&union).sum()),
          'foregroundChangedAbove8Percent':round(float(((delta>8)&union).sum()/union.sum()*100),4),
          'foregroundMaskIoU':round(float((fg&fg2).sum()/union.sum()),8)})
        if key in REGIONS:
            region,(x0,y0,x1,y1)=REGIONS[key]
            mask=union[y0:y1,x0:x1];changed=(delta[y0:y1,x0:x1]>8)&mask
            regions.append({'id':key,'region':region,'x0':x0,'y0':y0,'x1':x1,'y1':y1,
              'foregroundUnionPixels':int(mask.sum()),'foregroundMaxRGBChangeAbove8Pixels':int(changed.sum()),
              'foregroundChangedAbove8Percent':round(float(changed.sum()/mask.sum()*100),4)})
    if args.expect:
        expected=json.loads(args.expect.read_bytes())
        if frame_evidence!=expected['frames']:raise ValueError('Captured PNG or camera differs from the frozen receipt')
    for name,rows in [('visual-pixels.csv',table),('visual-regions.csv',regions)]:
        with (out/name).open('w',newline='',encoding='utf8') as f:
            writer=csv.DictWriter(f,fieldnames=rows[0],lineterminator='\n');writer.writeheader();writer.writerows(rows)
    if rebuilt:
        from compression import zstd
        helper_runs=[];raw=[]
        for directory,receipt in [(root,a),(args.reproduced,rebuilt[0])]:
            fixture=directory.parent/'geometry/fixtures/original'
            fingerprints={n:sha256((fixture/n).read_bytes()).hexdigest() for n in ['track.json','helpers.json','helpers.bin']}
            for name,digest in fingerprints.items():
                if receipt['assets']['/__r6fixture/'+name]!=digest:raise ValueError('Fixture changed since capture: '+name)
            decoded=zstd.decompress((fixture/'helpers.bin').read_bytes())
            fingerprints['decodedHelpersSha256']=sha256(decoded).hexdigest()
            helper_runs.append(fingerprints);raw.append(np.frombuffer(decoded,dtype='<f4'))
        evidence=dict(viewport=[a['width'],a['height']],chrome=a['chrome'],gpu=a['backend'],pngPairs=len(table),
          exactlyReproducedPngs=2*len(table),updatedGenerator='../qa/geometry-fixture.py',
          fixtureOriginal=helper_runs[0],fixtureRebuilt=helper_runs[1],helperFloat32Count=raw[0].size,
          unequalHelperComponents=int((raw[0]!=raw[1]).sum()),maxAbsoluteHelperComponentDelta=float(abs(raw[1]-raw[0]).max()),
          sharedR5Assets={k:v for k,v in a['assets'].items() if k.startswith('/af-dev-r5-r1/')},
          r6Assets={k:v for k,v in b['assets'].items() if k.startswith(('/round6/runtime/','/round6/model/'))},frames=frame_evidence)
        (out/'capture-evidence.json').write_text(json.dumps(evidence,indent=2)+'\n',encoding='utf8',newline='\n')
    print(len(table),'fixed pose/camera checks passed; per-frame changed foreground %',min(r['foregroundChangedAbove8Percent'] for r in table),max(r['foregroundChangedAbove8Percent'] for r in table))
if __name__=='__main__':main()
