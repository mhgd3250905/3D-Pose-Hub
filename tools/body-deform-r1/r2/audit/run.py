"""Run the fixed R1 audit on an R2 export and build the review tables."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
R1 = HERE.parents[1]


def command(args):
    env = os.environ.copy()
    env["OPENBLAS_NUM_THREADS"] = "1"
    subprocess.run([sys.executable, *map(str,args)],check=True,env=env)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--r2-dump", type=Path,required=True)
    p.add_argument("--approved-dump",type=Path,required=True)
    p.add_argument("--rest-dump",type=Path,required=True)
    p.add_argument("--out",type=Path,required=True)
    p.add_argument("--heat-dir",type=Path,required=True)
    args = p.parse_args()
    args.out.mkdir(parents=True,exist_ok=True)
    args.heat_dir.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as work:
        scratch = Path(work)
        jobs = {
            "native":[R1/"measure.py",args.r2_dump,scratch/"native"],
            "common":[R1/"measure.py",args.r2_dump,scratch/"common","--reference-topology",
                      args.rest_dump,"--skip-images"],
        }
        native_ref = scratch/"native-approved"
        jobs["native-approved"] = [R1/"measure.py",args.approved_dump,native_ref,"--skip-images"]
        with ThreadPoolExecutor(max_workers=2) as pool:
            list(pool.map(command,jobs.values()))
        result = scratch/"tables"
        command([HERE/"compare.py",result,"--metrics",scratch/"common/metrics.json",
                 "--approved-dump",args.approved_dump,"--r2-dump",args.r2_dump,
                 "--model",HERE.parent/"assets/coach-v4-candidate-r2.glb"])
        command([HERE/"native_check.py",native_ref/"metrics.json",scratch/"native/metrics.json",
                 result/"native-check.json"])
        heatmaps = list((scratch/"native").glob("*.jpg"))
        expected = {p.name for p in (R1/"evidence/layers").glob("*.jpg")}
        if {p.name for p in heatmaps} != expected or len(heatmaps)!=14:
            raise ValueError("Missing required matched-frame heatmaps")
        for name in ("native","common"):
            shutil.copyfile(scratch/name/"metrics.json",args.out/f"r2-{name}.json")
        for table in result.iterdir():
            shutil.copyfile(table,args.out/table.name)
        for image in heatmaps:
            shutil.copyfile(image,args.heat_dir/image.name)
    print(f"Saved paired metrics, pass/fail tables and {len(heatmaps)} heatmaps.")


if __name__=="__main__":
    main()
