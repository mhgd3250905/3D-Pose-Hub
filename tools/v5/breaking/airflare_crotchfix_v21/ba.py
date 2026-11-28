import sys; from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/workspace/work/NotoSansSC.otf',15); FB=ImageFont.truetype('/workspace/work/NotoSansSC.otf',18)
CIR={('f136','front'):(315,400,1),('f136','back'):(290,424,2),('f136','low'):(330,316,3),('f201','front'):(260,308,4)}
if len(sys.argv)>1 and sys.argv[1]=='chk':
  im=Image.new('RGB',(4*600,600),'white'); d=ImageDraw.Draw(im)
  for c,((f,v),(x,y,k)) in enumerate(CIR.items()):
    im.paste(Image.open(f'shots/B0-{f}-{v}.png').convert('RGB'),(c*600,0)); d.ellipse((c*600+x-60,y-60,c*600+x+60,y+60),outline='red',width=4)
  im.save('/tmp/chk.jpg',quality=85); sys.exit()
fr=['f136','f201','f576','f303','f401']; vw=[('front','正面'),('back','背面'),('low','斜下方')]; cols=[('B0','修复前'),('B2','v2'),('B21','v2.1')]
info={'f136':'夹角138° s=1','f201':'夹角134° s=1','f576':'s=1','f303':'夹角108° s=0.38','f401':'夹角104° s=0.12'}
s=220; gap=10; W=len(vw)*(3*s+gap); H=40+len(fr)*(s+48)
im=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(im)
d.text((6,8),'Air Flare r9 胯根：修复前 / crotchfix-v2 / v2.1（红圈 1–4 = 开哥标出的 4 处）',font=FB,fill='black')
for r,f in enumerate(fr):
  y0=40+r*(s+48); d.text((6,y0),f'{f}（{info[f]}）',font=FB,fill='black')
  for c,(v,vl) in enumerate(vw):
    for k,(p,pl) in enumerate(cols):
      x=c*(3*s+gap)+k*s; d.text((x+4,y0+24),f'{vl}·{pl}',font=F,fill=(80,80,80))
      t=Image.open(f'shots/{p}-{f}-{v}.png').convert('RGB').resize((s,s)); im.paste(t,(x,y0+46))
      if (f,v) in CIR:
        cx,cy,n=CIR[(f,v)]; sc=s/600; R=24
        X=x+cx*sc; Y=y0+46+cy*sc; d.ellipse((X-R,Y-R,X+R,Y+R),outline=(230,0,0),width=3); d.text((X+R-4,Y-R-14),str(n),font=F,fill=(230,0,0))
im.save('out/before-after.jpg',quality=88); print(im.size)
