"""Assemble the original-color captures with identical panel crops for each variant."""
from argparse import ArgumentParser
from pathlib import Path
import json, hashlib, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

BG=(244,239,230)
PAPER=(255,253,249)
TEXT=(41,52,58)
DETAIL=(85,98,106)
DETAILS=[
    [('pushup-63',(484,487,744,675),'跪姿俯卧撑 f63 · 鞋底与鞋侧'),
     ('af-178',(463,645,763,735),'Air Flare f178 · 支撑掌与指端'),
     ('squat-57',(385,600,613,763),'深蹲 f57 · 鞋头与鞋带'),
     ('squat-57',(375,380,686,586),'深蹲 f57 · 膝部阴影与衣摆')],
    [('flare-81',(342,389,560,493),'Flare f81 · 裤腰/分腿暗面'),
     ('rest-front',(323,200,576,286),'中立正面 · 领口与袖肩'),
     ('flare-121',(581,395,772,516),'Flare f121 · 发束、眉眼与面颈'),
     ('rest-front',(366,346,532,413),'中立正面 · 衣摆边缘与裤腰'),
     ('flare-121',(621,651,745,741),'Flare f121 · 手腕与撑地掌'),
     ('flare-41',(601,665,710,779),'Flare f41 · 鞋帮与脚踝')]]

def font(size,bold=False):
    return ImageFont.truetype('C:/Windows/Fonts/'+('msyhbd.ttc' if bold else 'msyh.ttc'),size)
def bounds(im):
    a=np.asarray(im.convert('RGB'),dtype=np.int16)
    y,x=np.nonzero(np.max(np.abs(a-a[0,0]),axis=2)>18)
    return (int(x.min()),int(y.min()),int(x.max()+1),int(y.max()+1))
def center_crop(box,w,h,pad=.07):
    x,y,X,Y=box
    scale=max((X-x)/w,(Y-y)/h)*(1+pad)
    u,v=(x+X)/2,(y+Y)/2
    return (round(u-w*scale/2),round(v-h*scale/2),round(u+w*scale/2),round(v+h*scale/2))
def paste(page,img,box,xy,wh):
    x,y,X,Y=box
    crop=Image.new('RGB',(X-x,Y-y),BG)
    ax,ay,bx,by=max(x,0),max(0,y),min(img.width,X),min(img.height,Y)
    crop.paste(img.crop((ax,ay,bx,by)),(ax-x,ay-y))
    page.paste(crop.resize(wh,Image.Resampling.LANCZOS),xy)
def name(key,meta):
    if key.startswith('rest'):return '中立站姿 · '+{'front':'正面','side':'侧面','back':'背面'}[key.split('-')[1]]
    return meta['shot']['label']+'  f'+str(meta['shot']['frame'])
def version_tag(draw,x,y,tag):
    draw.rounded_rectangle((x,y,x+39,y+24),radius=4,fill=PAPER)
    draw.text((x+5,y),tag,font=font(16,True),fill=TEXT)
def emit(page,path):
    page.save(path,quality=92,subsampling=0,optimize=True)
    size=path.stat().st_size
    if size>=10*1024*1024:raise RuntimeError(f'{path} exceeds 10MiB')
    print(str(path),size,hashlib.sha256(path.read_bytes()).hexdigest())
def main():
    ap=ArgumentParser(description=__doc__);ap.add_argument('mode',choices=['baseline','final'])
    ap.add_argument('--path',type=Path,default=Path('F:/PoseHub-v3/audit/body-deform-round6/visual'))
    ap.add_argument('--out',type=Path,help='Output directory, defaulting to the capture directory')
    args=ap.parse_args();root=args.path;out=args.out or root
    out.mkdir(parents=True,exist_ok=True)
    shots=json.loads((root/'r5/manifest.json').read_bytes())['shots']
    imgs={k:Image.open(root/'r5'/(k+'.png')).convert('RGB') for k in shots}
    bb={k:bounds(im) for k,im in imgs.items()}
    if args.mode=='baseline':
        w,h=385,320;page=Image.new('RGB',(4*w+40,5*(h+54)+110),PAPER);d=ImageDraw.Draw(page)
        d.text((24,15),'R5 原色基线 · 17 个姿态与视角',font=font(34,True),fill=TEXT)
        d.text((25,64),'AF 使用发布机位 v0；各图等比裁去外围留白，完整原帧另存为 900 × 900 PNG。',font=font(19),fill=DETAIL)
        for i,(k,m) in enumerate(shots.items()):
            x=20+(i%4)*w;y=104+(i//4)*(h+54)
            d.text((x+7,y),name(k,m),font=font(22,True),fill=TEXT)
            paste(page,imgs[k],center_crop(bb[k],w-12,h,.06),(x,y+39),(w-12,h))
        emit(page,out/'r5-baseline-17.jpg')
        print('foreground extents [left,top,right,bottom] by source frame:',bb)
        return
    compare=json.loads((root/'r6/manifest.json').read_bytes())['shots']
    after={k:Image.open(root/'r6'/(k+'.png')).convert('RGB') for k in shots}
    for k in shots:
        if shots[k]['camera']!=compare[k]['camera']:raise ValueError('Mismatched camera '+k)
    groups=[('AF 与健身',[k for k in shots if k.startswith(('af-','press-','pushup-','squat-'))]),
            ('Flare 与中立站姿',[k for k in shots if k.startswith(('flare-','rest-'))])]
    for index,(title,keys) in enumerate(groups):
        w,h=440,320;cw=2*w+22;ch=h+64;detail_h=230
        detail_rows=math.ceil(len(DETAILS[index])/2)
        page=Image.new('RGB',(2*cw+28,math.ceil(len(keys)/2)*ch+detail_rows*detail_h+116),PAPER);d=ImageDraw.Draw(page)
        d.text((22,12),title+' · R5 / R6 同帧对照',font=font(33,True),fill=TEXT)
        subtitle='每组左 R5、右 R6。上方为原帧局部，下方为相同机位的全身对照。'
        if index==0:subtitle+=' AF f122 右鞋沿用发布镜头的原始裁边。'
        d.text((22,62),subtitle,font=font(20),fill=DETAIL)
        for i,(key,area,caption) in enumerate(DETAILS[index]):
            x=14+(i%2)*cw;y=101+(i//2)*detail_h
            d.text((x+3,y),caption,font=font(22,True),fill=TEXT)
            box=center_crop(area,w,detail_h-50,0)
            for j,(im,tag) in enumerate([(imgs[key],'R5'),(after[key],'R6')]):
                xx=x+j*(w+2);paste(page,im,box,(xx,y+38),(w,detail_h-50))
                version_tag(d,xx+5,y+43,tag)
        for i,k in enumerate(keys):
            bx0,by0,bx1,by1=bb[k];ax0,ay0,ax1,ay1=bounds(after[k])
            box=center_crop((min(bx0,ax0),min(by0,ay0),max(bx1,ax1),max(by1,ay1)),w,h,.065)
            x=14+(i%2)*cw;y=116+detail_rows*detail_h+(i//2)*ch
            d.text((x+3,y),name(k,shots[k]),font=font(23,True),fill=TEXT)
            for j,(im,tag) in enumerate([(imgs[k],'R5'),(after[k],'R6')]):
                xx=x+j*(w+2);paste(page,im,box,(xx,y+39),(w,h))
                version_tag(d,xx+5,y+44,tag)
        emit(page,out/('r5-r6-0'+str(index+1)+'.jpg'))
if __name__=='__main__':main()
