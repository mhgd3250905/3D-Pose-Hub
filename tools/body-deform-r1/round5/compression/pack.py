"""Quantize residuals of all 661 captured frames, then measure the complete Zstd package."""
import argparse
import json
from pathlib import Path
import sys
from compression import zstd

import numpy as np

R1=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(R1/"round4/bake"))
from blocks import digest, normal_predictor, planes, residual, snorm, write_part

# Steps are in signed-normalized position units (1/32767 model unit),
# smooth-normal units, and Cartesian normal units (2^-bits).
TIERS={"fine":(2,2,20),"balanced":(3,4,18),"coarse":(6,8,14),"lean":(3,8,18)}


def quantized(short,base,step):
    delta=short.astype(np.int32)-base
    return np.clip(base+np.rint(delta/step).astype(np.int32)*step,-32767,32767).astype("<i2")


def pack(capture,out,tier):
    meta=json.loads((capture/"capture.json").read_bytes())
    original=json.loads((R1/"round4/bake/assets/af-r9f-palm.json").read_bytes())
    f,n=meta["frames"],meta["vertices"]
    pos_step,toon_step,bits=TIERS[tier]
    if (f,n)!=(661,39501) or meta["sources"]!=original["sources"]:
        raise ValueError("Expected the exact frozen fourth-round palm geometry capture.")
    out.mkdir(parents=True,exist_ok=True)
    ids=np.unique(np.concatenate([m["ids"] for m in meta["fields"].values()])).astype(np.int32)
    fields=("position","normal","toonN")
    raw={k:np.memmap(capture/(k+".f32"),"<f4","r",shape=(f,n,3)) for k in fields}
    rest={k:np.fromfile(capture/(k+"-rest.f32"),"<f4").reshape(n,3)[ids] for k in fields}
    bp,bn,bt=snorm(rest["position"]),np.ascontiguousarray(rest["normal"]),snorm(rest["toonN"])
    bt_delta=bt-normal_predictor(bn)
    error={k:0. for k in fields}
    chunks=[]
    for first in range(0,f,32):
        stop=min(f,first+32)
        pos,norm,toon=[np.ascontiguousarray(raw[k][first:stop,ids]) for k in fields]
        p=quantized(snorm(pos),bp,pos_step)
        t=quantized(snorm(toon),bt,toon_step)
        # Quantizing the normal *delta* preserves the bind normal exactly when inactive.
        if tier=="lean":
            # A power-of-two absolute grid preserves trailing bit planes for compression.
            # Preserve the full bind normal exactly whenever a component has not moved.
            nquant=np.where(norm==bn,bn,np.rint(norm*(2**bits))*(2.**(-bits))).astype("<f4")
        else:
            nquant=bn+np.rint((norm-bn)*(2**bits)).astype("<f4")*(2.**(-bits))
        error["position"]=max(error["position"],float(np.linalg.norm(pos-p.astype(float)/32767,axis=2).max()))
        error["normal"]=max(error["normal"],float(np.linalg.norm(norm-nquant,axis=2).max()))
        error["toonN"]=max(error["toonN"],float(np.linalg.norm(toon-t.astype(float)/32767,axis=2).max()))
        ep=residual(p,bp)
        en=residual(nquant.view("<i4"),bn.view("<i4"))
        et=residual(t-normal_predictor(nquant),bt_delta)
        payload=planes(ep.transpose(2,0,1))+planes(en.transpose(2,1,0))+planes(et.transpose(2,0,1))
        part=write_part(out,f"cloth-{first:03}",zstd.compress(payload,11),len(payload))
        chunks.append(dict(first=first,count=stop-first,**part))
    helper=(capture/"helpers.f32").read_bytes()
    aux=write_part(out,"aux",zstd.compress(helper,13),len(helper))
    if aux!=original["helperFile"]:
        raise ValueError("The fourth-round helper stream changed.")
    manifest={**original,"chunks":chunks,"helperFile":aux}
    file=out/"manifest.json"
    file.write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf-8",newline="\n")
    size=sum(x["bytes"] for x in chunks)+aux["bytes"]+file.stat().st_size
    stats=dict(tier=tier,format=manifest["format"],frames=f,sourceCaptureSha256=digest((capture/"capture.json").read_bytes()),
               manifestSha256=digest(file.read_bytes()),changedVertices=len(ids),positionStep=pos_step/32767,
               toonNormalStep=toon_step/32767,normalStep=2.**(-bits),absoluteNormalGrid=tier=="lean",maxBindVectorError=error,
               fullBytes=size,manifestBytes=file.stat().st_size,helperBytes=aux["bytes"],
               clothBytes=sum(x["bytes"] for x in chunks),chunks=len(chunks))
    (out/"package-receipt.json").write_text(json.dumps(stats,indent=2)+"\n",encoding="utf-8")
    print(tier,size,stats["manifestSha256"],flush=True)


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--capture",type=Path,required=True)
    p.add_argument("--out",type=Path,required=True)
    p.add_argument("--tier",choices=TIERS,required=True)
    a=p.parse_args()
    pack(a.capture,a.out,a.tier)
