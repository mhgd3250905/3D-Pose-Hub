from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/workspace/work/NotoSansSC.otf',14)
rows=[('r9','f0','AF r9 S1 f0 站立入式'),('r9','f315','AF r9 循环 f315（夹角106°，s=0.24）'),('r9','f345','AF r9 循环 f345（夹角91°）'),
('fl','f46','托马斯 flare f46 开腿最大'),('fl','f118','托马斯 flare f118 开腿最大(另侧)'),('b2','f362','2000 f362（全片夹角最大 118°）'),
('fit','f1','健身：深蹲底部'),('fit','f2','健身：弓步'),('fit','f3','健身：站姿侧压腿/大开腿(夹角124°)'),('fit','f4','健身：平板支撑')]
s=190; cols=[('off','v0','修复前'),('def','v0','修复后(默认)'),('on','v0','强制开 cf2=1'),('off','front','修复前 近景'),('def','front','修复后(默认) 近景'),('on','front','强制开 近景')]
W=len(cols)*s; im=Image.new('RGB',(W,len(rows)*(s+40)+30),'white'); d=ImageDraw.Draw(im)
d.text((4,4),'regress：crotchfix-v2 修复前/后（默认只在 AF 启用；非 AF 行另给强制开启结果，用来检验姿态门）',font=F,fill='black')
for r,(t,f,lab) in enumerate(rows):
  y=30+r*(s+40); d.text((4,y),lab,font=F,fill='black')
  for c,(m,v,cl) in enumerate(cols):
    try: im.paste(Image.open(f'shots/g-{t}-{m}-{f}-{v}.png').convert('RGB').resize((s,s)),(c*s,y+38))
    except Exception as e: print(e)
    d.text((c*s+3,y+20),cl,font=F,fill=(90,90,90))
im.save('/workspace/work/crotch-v2/out/regress.jpg',quality=85); print(im.size)
