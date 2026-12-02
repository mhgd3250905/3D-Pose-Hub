"""Compare two frozen R6 appearances and the ten original image regions on the review boards."""
from argparse import ArgumentParser
from hashlib import sha256
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from boards import DETAILS, PAPER, TEXT, font, center_crop, paste


def frame(path):
    return np.asarray(Image.open(path).convert('RGB'), dtype=np.int16)


def measure(base, old, new):
    # Use pixel count across the whole requested rectangle; no background mask is needed for changed pixels.
    diff = np.abs(new-old)
    max_rgb = diff.max(axis=2)
    d_old = np.abs(old-base).sum()
    d_new = np.abs(new-base).sum()
    return dict(pixels=int(max_rgb.size), anyChange=int((max_rgb>0).sum()),
                above8=int((max_rgb>8).sum()), maxChannel=int(max_rgb.max()),
                rgbAbsoluteSumR6ToOptimized=int(diff.sum()),rgbAbsoluteSumR5ToR6=int(d_old),
                rgbAbsoluteSumR5ToOptimized=int(d_new))


def main():
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('previous',type=Path)
    parser.add_argument('current',type=Path)
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--sheet',type=Path,help='Optional source crop comparison in the external audit directory')
    args=parser.parse_args()
    paths=[args.previous,args.current]
    versions=['r5','r6']
    meta=[[json.loads((p/v/'manifest.json').read_bytes()) for v in versions] for p in paths]
    old_r6,updated=meta[0][1],meta[1][1]
    keys=list(old_r6['shots'])
    if len(keys)!=17 or any(list(r['shots'])!=keys for pair in meta for r in pair):
        raise ValueError('Expected 17 identical sample IDs')
    for attr in ['backend','chrome','width','height']:
        if len({r[attr] for pair in meta for r in pair})!=1:raise ValueError('Renderer differs: '+attr)
    details=[row for group in DETAILS for row in group]
    sheet=Image.new('RGB',(1780,5*209+65),PAPER) if args.sheet else None
    if sheet:
        draw=ImageDraw.Draw(sheet)
        draw.text((8,9),'R6 局部复核 · 每组左为优化前，右为优化后',font=font(28,True),fill=TEXT)
    hashes={};samples={};regions=[]
    for key in keys:
        frames=[]
        for idx,p in enumerate(paths):
            pair=[]
            for j,v in enumerate(versions):
                r=meta[idx][j]['shots'][key];png=p/v/(key+'.png')
                if sha256(png.read_bytes()).hexdigest()!=r['sha256']:raise ValueError('Changed PNG: '+str(png))
                for attr in ['shot','camera','joints','hair']:
                    if r[attr]!=old_r6['shots'][key][attr]:raise ValueError('Pose/camera differs: '+key)
                pair.append(frame(png))
            frames.append(pair)
        (base,old),(base2,new)=frames
        if not np.array_equal(base,base2):raise ValueError('Original R5 no longer reproduces: '+key)
        hashes[key]={'before':old_r6['shots'][key]['sha256'],'after':updated['shots'][key]['sha256']}
        samples[key]=measure(base,old,new)
        if 0<samples[key]['anyChange']<=16:
            changed=np.argwhere(np.any(old!=new,axis=2))
            samples[key]['changedPixels']=[dict(x=int(x),y=int(y),beforeRGB=old[y,x].tolist(),
                                               afterRGB=new[y,x].tolist()) for y,x in changed]
        for i,(id_,box,caption) in enumerate(details):
            if id_!=key:continue
            x,y,X,Y=box
            value=measure(base[y:Y,x:X],old[y:Y,x:X],new[y:Y,x:X])
            regions.append(dict(index=i+1,id=key,region=caption,sourceRectXYXY=box,**value))
            if sheet:
                left=10+(i%2)*880;top=64+(i//2)*209
                draw.text((left+2,top),caption,font=font(20,True),fill=TEXT)
                area=center_crop(box,430,172,0)
                for col,img in enumerate([old,new]):
                    paste(sheet,Image.fromarray(img.astype('uint8')),area,(left+col*431,top+30),(430,172))
    if len(regions)!=10:raise ValueError('Missing detail comparison')
    resources=lambda m:{k:v for k,v in m['assets'].items() if k.startswith(('/round6/model/','/round6/runtime/'))}
    report=dict(viewport=[old_r6['width'],old_r6['height']],gpu=old_r6['backend'],chrome=old_r6['chrome'],
                originalR5PngsIdentical=17,identicalR6Pngs=sum(v['before']==v['after'] for v in hashes.values()),
                posesAndCamerasIdentical=17,originalResources=resources(old_r6),optimizedResources=resources(updated),
                r6FrameSha256=hashes,fullFrames=samples,details=sorted(regions,key=lambda r:r['index']))
    args.out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n',encoding='utf8',newline='\n')
    if sheet:
        sheet.save(args.sheet,quality=95,subsampling=0)
    print(f"R5 17/17, R6 {report['identicalR6Pngs']}/17 exact PNGs; {len(regions)} crops, "+
          f"changed pixels >8 (all frames) {sum(v['above8'] for v in samples.values())}, "+
          f"maximum channel difference {max(v['maxChannel'] for v in samples.values())}")
if __name__=='__main__':
    main()
