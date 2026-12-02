import sys
from PIL import Image
rows=sys.argv[2].split(','); names=sys.argv[3].split(','); S=int(sys.argv[4]) if len(sys.argv)>4 else 400
im=Image.new('RGB',(len(names)*S,len(rows)*S),'white')
for r,t in enumerate(rows):
  for c,n in enumerate(names): im.paste(Image.open(f'shots/{t}-{n}.png').convert('RGB').resize((S,S)),(c*S,r*S))
im.save(sys.argv[1],quality=85)
