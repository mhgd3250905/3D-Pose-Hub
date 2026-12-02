from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/workspace/work/NotoSansSC.otf',14)
rows=[('r9','f0','AF r9 S1 f0 起势　最大位移 0.000 mm'),('r9','f315','AF r9 f315（夹角106°，s=0.24）最大 8.5 mm'),('r9','f345','AF r9 f345（夹角91°）0.000 mm'),
('fl','f46','托马斯 flare f46 开腿最大　默认 0 / 强制开 0 mm'),('fl','f118','托马斯 flare f118 另侧开腿最大　0 / 0 mm'),('b2','f362','2000 f362（全片夹角最大118°）默认 0 / 强制开 35.4 mm'),
('fit','f0','健身：站立　0 / 0 mm'),('fit','f1','健身：深蹲底部　0 / 0 mm'),('fit','f2','健身：弓步　0 / 0 mm'),('fit','f3','健身：站姿侧压腿（夹角124°）0 / 0 mm'),('fit','f4','健身：平板支撑　0 / 0 mm')]
s=180; cols=[('off','v0','修复前(cf2=0)'),('def','v0','默认(发布状态)'),('on','v0','强制开 cf2=1'),('off','front','修复前 近景'),('def','front','默认 近景'),('on','front','强制开 近景')]
W=len(cols)*s; im=Image.new('RGB',(W,len(rows)*(s+40)+30),'white'); d=ImageDraw.Draw(im)
d.text((4,4),'regress：crotchfix-v2.1（默认只在 AF 启用；非 AF 另给强制开启，检验姿态门）',font=F,fill='black')
for r,(t,f,lab) in enumerate(rows):
  y=30+r*(s+40); d.text((4,y),lab,font=F,fill='black')
  for c,(m,v,cl) in enumerate(cols):
    im.paste(Image.open(f'shots/g-{t}-{m}-{f}-{v}.png').convert('RGB').resize((s,s)),(c*s,y+38)); d.text((c*s+3,y+20),cl,font=F,fill=(90,90,90))
im.save('out/regress.jpg',quality=85); print(im.size)
