from pathlib import Path
import argparse
import sys

sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'audit'))
from browser import R1,browser,save,sha

p=argparse.ArgumentParser(description='Compare Plan A experimental r7 FBO actor to the frozen r4 renderer')
p.add_argument('--mode',choices=['full190','accurate190','hybrid70','hybrid26'],required=True)
p.add_argument('--shadow',action='store_true',help='Exact CPU input for the last-write comparison')
p.add_argument('--shared',action='store_true',help='Use the renderer GL context, then reset the Three.js state cache')
p.add_argument('--full',action='store_true')
p.add_argument('--out',type=Path,required=True)
args=p.parse_args()
with browser() as (page,base,version):
    result=page.evaluate('async ([url,args])=>(await import(url)).evaluate(args)',
        [base+'round5/v31/experiment/evaluate.mjs',dict(mode=args.mode,shadow=args.shadow,shared=args.shared,full=args.full)])
result['browser']=version
paths=[R1/s for s in ['round5/v31/experiment/actor.mjs','round5/v31/experiment/evaluate.mjs',
                       'round5/v31/runtime.mjs','round5/v31/history.mjs','round5/v31/shader.mjs',
                       'round5/r7/runtime.mjs','round5/r7/solver.wasm']]
paths.extend(p for p in (R1/'round5/r7/gpu').iterdir() if p.suffix in ('.wasm','.mjs'))
result['sourceSha256']={p.relative_to(R1).as_posix():sha(p) for p in paths}
save(args.out,result)
print(result['mode'],result['shadow'],result['maximum'],flush=True)
