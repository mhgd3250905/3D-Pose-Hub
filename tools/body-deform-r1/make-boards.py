"""Assemble the photographed comparison frames without changing their scale or crop."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
HERE=Path(__file__).resolve().parent
info=json.loads((HERE/"motion-samples.json").read_text())
groups={"airflare":[],"flare":[],"fitness":[]}
for item in info["shortlist"]:
    action=item["actionId"]
    group="airflare" if action=="breaking-airflare" else "flare" if action=="flare-arm8legs" else "fitness"
    groups[group].append(item)
def font(size):
    for name in ["DejaVuSans.ttf","arial.ttf"]:
        try: return ImageFont.truetype(name,size)
        except OSError: pass
    return ImageFont.load_default(size=size)
for group,items in groups.items():
    tile=295
    img=Image.new("RGB",(tile*3,48+(tile+34)*len(items)),"#f4efe6")
    draw=ImageDraw.Draw(img)
    for col,label in enumerate(["v3r3  |  bare","v3r3  |  r7 + v3.1","v4  |  candidate"]):
        draw.text((col*tile+14,12),label,font=font(18),fill="#25253b")
    for row,item in enumerate(items):
        top=48+row*(tile+34)
        name=item["actionId"]+"-"+str(item["frame"])
        draw.rectangle((0,top,img.width,top+34),fill="#e2dcd1")
        draw.text((14,top+5),item["actionId"]+"   /   f"+str(item["frame"]),font=font(15),fill="#332f34")
        for col,var in enumerate(["bare","layers","candidate"]):
            photo=Image.open(HERE/"evidence"/"toon"/f"{name}-{var}.jpg")
            img.paste(photo.resize((tile,tile),Image.Resampling.LANCZOS),(col*tile,top+34))
    img.save(HERE/"evidence"/f"{group}-board.jpg",quality=90,subsampling=0)
