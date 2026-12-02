"""Compare non-sequential R4 and compact-A renders on the local WebGL driver."""
import argparse
from pathlib import Path
import sys

sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'audit'))
from browser import R1,browser,save,sha

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--out',required=True,type=Path)
p.add_argument('--wasm',type=Path,help='Use a trial r7 solver in the browser and record its actual digest')
args=p.parse_args()
with browser() as (page,base,version):
    if args.wasm:
        page.route('**/round5/r7/solver.wasm',
                   lambda route:route.fulfill(path=str(args.wasm.resolve()),content_type='application/wasm'))
    url=base+'round5/v31/tests/seek.mjs'
    result=page.evaluate('async(url)=>(await import(url)).verifySeek()',url)
    direct=page.evaluate('async(url)=>(await import(url)).verifySeek(true)',url)
    result['fresh517andRepeated']=direct['frames']
    result['passed']=result['passed'] and direct['passed']
result.update(browser=version)
solver=args.wasm or R1/'round5/r7/solver.wasm'
result['sha256']={'r7Solver':sha(solver),**{file:sha(R1/'round5/v31'/file)
                   for file in ['runtime.mjs','shader.mjs','history.mjs','precision.mjs','tests/seek.mjs']}}
save(args.out,result)
print(result['maximum'])
if not result['passed']:
    raise SystemExit('Seek equivalence failed')
