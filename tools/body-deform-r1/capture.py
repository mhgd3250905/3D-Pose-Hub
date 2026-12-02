"""Capture the review shortlist with all variants on the exact same camera."""
import argparse, io, json, base64
from pathlib import Path
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright

HERE=Path(__file__).resolve().parent
def capture(url,variants,out):
    info=json.loads((HERE/"motion-samples.json").read_text(encoding="utf-8"))
    keys={(p["actionId"],p["frame"]) for p in info["shortlist"]}
    out.mkdir(parents=True,exist_ok=True)
    errors=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(channel="chrome",headless=True)
        page=browser.new_page(viewport={"width":1000,"height":950})
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.on("console",lambda m: errors.append(m.text) if m.type=="error" and "Shader Error" in m.text else None)
        page.goto(url,wait_until="networkidle")
        page.wait_for_function("window.review && document.querySelector('#stage canvas')",timeout=90000)
        for i,sample in enumerate(info["samples"]):
            name,f=sample["actionId"],sample["frame"]
            if (name,f) not in keys: continue
            for mode in variants:
                data=page.evaluate("""async ([mode,i])=>{
                  const result=await window.review.show(mode,i,'front',true);
                  return {result,image:document.querySelector('canvas').toDataURL('image/png')};
                }""",[mode,i])
                if not data["result"]["hair"] or data["result"]["meshes"]<8:
                    raise ValueError(data["result"])
                image=Image.open(io.BytesIO(base64.b64decode(data["image"].split(",",1)[1]))).convert("RGB")
                difference=ImageChops.difference(image,Image.new("RGB",image.size,image.getpixel((0,0))))
                bbox=difference.convert("L").point(lambda x: 255 if x>24 else 0).getbbox()
                if not bbox or min(bbox[0],bbox[1],image.width-bbox[2],image.height-bbox[3])<8:
                    raise ValueError(f"Blank or cropped capture {mode} {name} {f}: {bbox}")
                image.save(out/f"{name}-{f}-{mode}.jpg",quality=94,subsampling=0)
            print(f"{name} {f}",flush=True)
        browser.close()
    if errors: raise RuntimeError(errors)
if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url",default="http://127.0.0.1:8943/")
    parser.add_argument("--modes",nargs="+",choices=["bare","layers","candidate","r2"],default=["bare","layers","candidate"])
    parser.add_argument("--out",type=Path,default=HERE/"evidence"/"toon")
    args=parser.parse_args()
    capture(args.url,args.modes,args.out)
