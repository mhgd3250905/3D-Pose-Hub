import sys; from PIL import Image, ImageDraw
# cmp3.py out.jpg names(csv) prefixes(csv) [s]
out=sys.argv[1]; names=sys.argv[2].split(','); pre=sys.argv[3].split(','); s=int(sys.argv[4]) if len(sys.argv)>4 else 300
im=Image.new('RGB',(len(pre)*s,len(names)*(s+14)),'white'); d=ImageDraw.Draw(im)
for r,nm in enumerate(names):
  for c,p in enumerate(pre):
    try: im.paste(Image.open(f'shots/{p}-{nm}.png').convert('RGB').resize((s,s)),(c*s,r*(s+14)+14))
    except Exception as e: print(e)
    d.text((c*s+3,r*(s+14)+1),f'{nm} {p}',fill='black')
im.save(out,quality=88)
