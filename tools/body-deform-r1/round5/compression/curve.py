"""Assemble complete on-disk package sizes and all-frame graphics measurements."""
import argparse
import csv
import hashlib
import json
from pathlib import Path

R1=Path(__file__).resolve().parents[2]
OUT=R1/"round5/evidence/compression"


def load(path):
    return json.loads(path.read_bytes())


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def pack_size(path):
    manifest=load(path)
    items=manifest.get("chunks") or list(manifest["fields"].values())
    size=path.stat().st_size
    for part in [*items,manifest["helperFile"]]:
        file=path.parent/part["file"]
        if sha(file)!=part["sha256"] or file.stat().st_size!=part["bytes"]:
            raise ValueError(f"Payload mismatch for {file}")
        size+=file.stat().st_size
    return size


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--old-keyframe",type=Path,required=True)
    a=p.parse_args()
    rows=[]
    for tier in ("keyframe","coarse","balanced","lean","fine","r4"):
        if tier in ("keyframe","r4"):
            old=tier=="keyframe"
            receipt=R1/"round4/evidence/af-baked"/("first-quantization.json" if old else "palm.json")
            manifest=a.old_keyframe if old else R1/"round4/bake/assets/af-r9f-palm.json"
            report=load(receipt)
            size=pack_size(manifest)
            digest=sha(manifest)
            over=report["distinctFramesOverLimit"] if old else sum(f["maxMm"]>.1 for f in report["frames"])
        else:
            receipt=OUT/(tier+".json")
            report=load(receipt)
            size=report["package"]["fullBytes"]
            digest=report["package"]["manifestSha256"]
            over=report["exceedingFrames"]
        if report["framesCompared"]!=661 or report["verticesPerActorPerFrame"]!=279948:
            raise ValueError("Incomplete AF GPU sample.")
        rows.append(dict(tier=tier,fullBytes=size,MiB=size/2**20,pantsMaxMm=report["byCategory"]["pants"]["maxMm"],
                         outlineMaxMm=report["byCategory"]["pantsInk"]["maxMm"],maxMm=report["maximum"]["maxMm"],
                         worstFrame=report["maximum"]["frame"],worstVertex=report["maximum"]["vertex"],
                         exceedingFrames=over,manifestSha256=digest,measurementSha256=sha(receipt)))
    with (OUT/"curve.csv").open("w",encoding="utf-8",newline="") as stream:
        writer=csv.DictWriter(stream,fieldnames=rows[0])
        writer.writeheader()
        writer.writerows(rows)


if __name__=="__main__":
    main()
