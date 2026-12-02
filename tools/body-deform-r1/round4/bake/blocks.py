"""Generate independent Zstandard blocks of GPU-native vertex attributes."""
import argparse
from compression import zstd
import hashlib
import json
from pathlib import Path
import numpy as np


def digest(data):
    return hashlib.sha256(data).hexdigest()


def write_part(out, label, packed, raw_length):
    sig=digest(packed); name=f"{label}-{sig[:16]}.bin"
    file=out/name
    if not file.exists():
        file.write_bytes(packed)
    elif digest(file.read_bytes())!=sig:
        raise ValueError("Unexpected bytes at "+str(file))
    return dict(file=name,sha256=sig,bytes=len(packed),rawBytes=raw_length)


def planes(vals):
    raw=np.ascontiguousarray(vals)
    return raw.view(np.uint8).reshape(-1,raw.itemsize).T.tobytes()


def residual(original, base):
    a=np.empty_like(original)
    a[0]=original[0]-base
    a[1:]=original[1:]-original[:-1]
    a[2:]-=a[1:-1]
    return a


def snorm(x):
    if np.max(abs(x)) > 1.000001:
        raise ValueError("SNORM16 overflow")
    return np.rint(x * 32767).astype("<i2")


def normal_predictor(x):
    return (x.astype(np.float64)*32767).astype("<i2")


def pack(args):
    root=args.capture; out=args.out;out.mkdir(exist_ok=True,parents=True)
    meta=json.loads((root/"capture.json").read_bytes())
    frames,n=meta["frames"],meta["vertices"]
    ids=np.unique(np.concatenate([v["ids"] for v in meta["fields"].values()])).astype("<u2")
    spans=np.split(ids,np.flatnonzero(np.diff(ids)!=1)+1)
    ranges=[[int(s[0]),len(s)] for s in spans]
    names=("position","normal","toonN")
    arrays={f:np.memmap(root/(f+".f32"),"<f4","r",shape=(frames,n,3)) for f in names}
    rest={f:np.fromfile(root/(f+"-rest.f32"),"<f4").reshape(n,3) for f in names}
    for f in ("position","toonN"):
        if not np.array_equal(snorm(rest[f]).astype(np.float32)/32767,rest[f]):
            raise ValueError(f+" bind attribute is not losslessly representable as SNORM16")
    b0=snorm(rest["position"][ids]); n0=rest["normal"][ids].view("<i4")
    # Encode the difference of the two shade normals once, as they follow
    # the same deformation gradients. The outline normals retain all 32 bits.
    t0=snorm(rest["toonN"][ids])-normal_predictor(rest["normal"][ids])
    parts=[]
    for i in range(0,frames,args.block):
        j=min(frames,i+args.block)
        pos=snorm(arrays["position"][i:j,ids]); norm=np.ascontiguousarray(arrays["normal"][i:j,ids])
        toon=snorm(arrays["toonN"][i:j,ids])-normal_predictor(norm)
        p=residual(pos,b0); nr=residual(norm.view("<i4"),n0); t=residual(toon,t0)
        data=planes(p.transpose(2,0,1))+planes(nr.transpose(2,1,0))+planes(t.transpose(2,0,1))
        stored=write_part(out,f"cloth-{i:03d}",zstd.compress(data,level=11),len(data))
        if stored["bytes"]>=20*1024*1024: raise ValueError("Chunk exceeds public delivery budget")
        parts.append(dict(first=i,count=j-i,**stored))
    raw=(root/"helpers.f32").read_bytes()
    helpers=write_part(out,"aux",zstd.compress(raw,level=13),len(raw))
    keys=("frames","fps","trackId","trackSha256","trackContentSha256","sources","vertices","modelKey")
    manifest={k:meta[k] for k in keys}
    manifest.update(format="posehub.af-blocks/2",normalPredictor="truncate-double",helperNames=meta["helpers"],helperFile=helpers,
                    baseSha256={name:meta["fields"][name]["baseSha256"] for name in names},
                    ranges=ranges,changedVertices=len(ids),chunks=parts)
    path=out/(args.name+".json")
    path.write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf8",newline="\n")
    print(path, len(parts),"independent blocks",sum(s["bytes"] for s in parts)+helpers["bytes"],"wire bytes")


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--capture",type=Path,required=True)
    p.add_argument("--out",type=Path,required=True)
    p.add_argument("--name",default="af-r9f-r3")
    p.add_argument("--block",type=int,default=32)
    pack(p.parse_args())
