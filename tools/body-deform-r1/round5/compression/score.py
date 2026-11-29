"""Compare a proposed compressed track to R4 palm using all GPU draws and all 661 frames."""
import argparse
import json
from pathlib import Path
import sys

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"audit"))
from browser import R1,browser,save,sha


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--assets",type=Path,required=True)
    p.add_argument("--out",type=Path,required=True)
    args=p.parse_args()
    receipt=json.loads((args.assets/"package-receipt.json").read_bytes())
    m=args.assets/"manifest.json"; d=json.loads(m.read_bytes())
    refs=[*d["chunks"],d["helperFile"]]
    if sha(m)!=receipt["manifestSha256"] or any(sha(args.assets/v["file"])!=v["sha256"] for v in refs):
        raise ValueError("Package bytes differ from the encode receipt.")
    with browser(asset_dir=args.assets) as (page,base,version):
        report=page.evaluate("""async args=>{
            const {verify}=await import(new URL('round4/audit/vertex-check.mjs',document.baseURI));
            return verify(args);
        }""",dict(mode="baked",variant="palm",manifest=base+"b-trial/manifest.json",streamed=True,count=661))
    report["package"]=receipt
    report["browser"]=version
    report["captureProgramSha256"]=sha(R1/"round4/audit/vertex-check.mjs")
    report["exceedingFrames"]=sum(row["maxMm"]>.1 for row in report["frames"])
    if report["framesCompared"]!=661 or report["drawsPerActorPerFrame"]!=22 or report["verticesPerActorPerFrame"]!=279948:
        raise ValueError("Incomplete AF GPU coverage.")
    save(args.out,report)
    print(receipt["tier"],receipt["fullBytes"],report["maximum"],report["passesAllFrames"],flush=True)


if __name__=="__main__":
    main()
