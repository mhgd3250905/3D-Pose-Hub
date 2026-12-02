import sys,json; from PIL import Image, ImageDraw
# ba.py out.jpg prefA prefB frames views s
out,A,B=sys.argv[1:4]; fr=sys.argv[4].split(','); vw=sys.argv[5].split(','); s=int(sys.argv[6]) if len(sys.argv)>6 else 220
im=Image.new('RGB',(len(vw)*2*s+ (len(vw)-1)*8, len(fr)*(s+16)),'white'); d=ImageDraw.Draw(im)
for r,f in enumerate(fr):
  for c,v in enumerate(vw):
    for k,(p,l) in enumerate([(A,'before'),(B,'after')]):
      x=c*(2*s+8)+k*s; y=r*(s+16)
      try: im.paste(Image.open(f'{p}-{f}-{v}.png').convert('RGB').resize((s,s)),(x,y+16))
      except Exception as e: pass
      d.text((x+3,y+2),f'{f} {v} {l}',fill='black')
im.save(out,quality=86)
