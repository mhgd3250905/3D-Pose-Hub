"""Compare native R2 triangles to native corrected V3 triangles, separately from the fixed reference."""
import argparse
import json
from pathlib import Path

from compare import R1, digest, emit_tables, pair_diagnostics, read, read_metrics, samples, summarize


def evaluate(approved, r2, output):
    keys=samples(read(R1/"motion-samples.json")["samples"]).keys()
    paths=dict(approved=approved,r2=r2)
    modes={k:read_metrics(p,keys) for k,p in paths.items()}
    _,checks=emit_tables(modes,keys)
    failed=[r for r in checks if not r["r2_pass"]]
    result=dict(format="posehub.body-deform-r2-native-check/1",samples=len(keys),
                modes=summarize(modes,checks),metricsSha256={k:digest(p) for k,p in paths.items()},
                failedChecks=failed,rawPairCounts=pair_diagnostics(modes))
    output.write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("approved",type=Path)
    parser.add_argument("r2",type=Path)
    parser.add_argument("out",type=Path)
    args=parser.parse_args()
    evaluate(args.approved,args.r2,args.out)
