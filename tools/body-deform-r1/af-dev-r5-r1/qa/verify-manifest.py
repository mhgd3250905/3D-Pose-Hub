"""Check the shipped dependency closure, original numerics and post-filter Git object contents."""
from pathlib import Path,PurePosixPath
import argparse
import hashlib
import json
import re
import subprocess

QA=Path(__file__).resolve().parent
ROOT=QA.parent
REPO=ROOT.parents[2]
KEY=ROOT.relative_to(REPO).as_posix()+"/"
R1="tools/body-deform-r1/"
FIXED="042107bfa54c6fc90b6aececbd65ebfa804acbba"
FIELDS=("path","sha256","bytes","contentType","assetName")


def digest(bytes_):
    return hashlib.sha256(bytes_).hexdigest()


def blob(revision,path):
    return subprocess.check_output(["git","show",revision+":"+path],cwd=REPO,stderr=subprocess.DEVNULL)


def walk(x):
    if isinstance(x,dict):
        if all(k in x for k in FIELDS):yield x
        else:
            for value in x.values():yield from walk(value)
    elif isinstance(x,list):
        for item in x:yield from walk(item)


def provenance():
    """Match the complete arithmetic paths; packaging adds resource routing, reset and disposal."""
    out={}
    def compare(new,old,block=lambda text:text):
        a,b=(block(data.decode()) for data in ((ROOT/new).read_bytes(),blob(FIXED,R1+old)))
        if a!=b:raise ValueError("Frozen numerical implementation changed: "+new)
        out[new]={"source":old,"identicalArithmeticSha256":digest(a.encode())}
    def between(text,start,end):
        if text.count(start)!=1 or text.count(end)!=1:raise ValueError((start,end))
        return text.split(start)[1].split(end)[0]
    compare("runtime/v31/precision.mjs","round5/v31/precision.mjs")
    compare("runtime/v31/shader.mjs","round5/v31/shader.mjs")
    # Packaging drops the scene hook after initialization; all constants and
    # update/restore arithmetic preceding the timing receipt must match exactly.
    compare("runtime/v31/exact.mjs","reference/crotchfix-v31.js",lambda s:
            between(s,"  const P = ","  st.initMs = "))
    compare("runtime/v31/history.mjs","round5/v31/history.mjs",lambda s:
            s[s.index("export function createInputHistory"):].split("  function reset()")[0].split("  return { update,")[0])
    compare("runtime/v31/runtime.mjs","round5/v31/runtime.mjs",lambda s:
            between(s,"const RAD_TO_DEG","export function createV31")
            +between(s,"  const mesh = rig.pants,","    stats: st,"))
    compare("runtime/r7.mjs","round5/r7/runtime.mjs",lambda s:
            s[s.index("  const {exports:wasm}"):].replace("reset(){write(bind);dirty=false;},",""))
    compare("runtime/rig.mjs","rig.mjs",lambda s:s[s.index("export function applySample"):].split("\n}")[0])
    for new,old in (("assets/af-r5-coach-palm.glb","round3/r3/assets/coach-v4-candidate-r3.glb"),
                    ("assets/af-r5-hair-v3r5.glb","model/hair-v3r5.glb"),
                    ("assets/af-r5-toon-outline.bin","round3/r3/assets/toon-r5-outline.bin"),
                    ("assets/af-r5-r7-solver.wasm","round5/r7/solver.wasm"),
                    ("assets/af-r5-r7-topology.bin","round5/r7/topology.bin"),
                    ("assets/af-r5-r7-topology.json","round5/r7/topology.json"),
                    ("assets/breaking-airflare-r9f-r5.helper.bin","round4/bake/assets/aux-ab60467006299aab.bin")):
        data=(ROOT/new).read_bytes()
        if data!=blob(FIXED,R1+old):raise ValueError("Frozen payload differs: "+new)
        out[new]={"source":old,"identicalBytesSha256":digest(data)}
    checks={}
    for suite in ("original","holdout"):
        evidence=blob(FIXED,R1+f"round5/evidence/compact-{suite}/summary.json")
        receipt=json.loads(evidence)
        if not receipt["passed"]:raise ValueError(suite+" frozen audit failed")
        checks[suite]=dict(poses=receipt["poses"],summarySha256=digest(evidence),failedRows=receipt["failedRegionalAndPairRows"])
    return dict(referenceCommit=FIXED,arithmeticAndAssets=out,frozenRegionalEvidence=checks)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--git-ref",help="INDEX or a commit to verify alongside working files")
    parser.add_argument("--out",type=Path)
    args=parser.parse_args()
    m=json.loads((ROOT/"manifest.json").read_bytes())
    desc=json.loads((ROOT/"af-r5-deformation.json").read_bytes())
    records={x["path"]:x for x in m["files"]}
    required={"af-r5-deformation.json","integration.md"}|{p.relative_to(ROOT).as_posix() for folder in ("runtime","assets")
                                         for p in (ROOT/folder).rglob("*") if p.is_file()}
    if m["sourceCommit"]!=FIXED or len(records)!=len(m["files"]) or records.keys()!=required:
        raise ValueError("Package descriptors do not cover each payload exactly once")
    for key,x in records.items():
        data=(ROOT/key).read_bytes()
        if (len(data)!=x["bytes"] or digest(data)!=x["sha256"] or x["assetName"]!=PurePosixPath(key).name
                or not x["contentType"]):
            raise ValueError("Invalid descriptor: "+key)
    if sum(x["bytes"] for x in records.values())!=m["payloadBytes"]:raise ValueError("Payload total")
    referenced=set()
    for x in walk(desc):
        if any(x[k]!=records[x["path"]][k] for k in FIELDS):raise ValueError("Nested descriptor "+x["path"])
        referenced.add(x["path"])
    if referenced!=required-{"af-r5-deformation.json","integration.md"}:raise ValueError("Deformation descriptor closure")
    cat=m["catalogExample"]["addition"]["motionTrack"]["deformation"]
    if (not cat["path"].endswith("/"+m["deformation"]["path"]) or
            any(cat[k]!=records["af-r5-deformation.json"][k] for k in FIELDS if k!="path")):
        raise ValueError("Invalid SDK catalog descriptor")
    for k,count in (("full",661),("loop",248)):
        section=desc[k]
        source=json.loads((ROOT/section["source"]["path"]).read_bytes())
        helper=json.loads((ROOT/section["helperTrack"]["path"]).read_bytes())
        if (len(source["frames"])!=count or source["fps"]!=120 or section["frames"]!=helper["frames"] or
                helper["file"]["path"]!=section["helperData"]["path"] or
                any(helper["file"][v]!=section["helperData"][v] for v in ("bytes","sha256"))):
            raise ValueError("Source / helper mismatch: "+k)
    if desc["loop"]["sourceRangeInclusive"]!=[246,493] or desc["loop"]["localRangeHalfOpen"]!=[0,248]:
        raise ValueError("Incorrect loop mapping")
    imports={}
    for module in (ROOT/"runtime").rglob("*.mjs"):
        key=module.relative_to(ROOT).as_posix()
        deps=re.findall(r"""(?:\bfrom\s*|\bimport\s*\(\s*)['"]([^'"]+)['"]""",module.read_text(encoding="utf-8"))
        for dep in deps:
            if dep.startswith("."):
                target=(module.parent/dep).resolve().relative_to(ROOT).as_posix()
                if target not in records:raise ValueError(key+" imports absent "+target)
            elif not(dep=="three" or dep.startswith("three/addons/")):raise ValueError(key+" external import "+dep)
        imports[key]=deps
    check_path=ROOT/"SHA256SUMS"
    checks={}
    if check_path.exists():
        for line in check_path.read_text(encoding="utf-8").splitlines():
            checksum,file=line.split(maxsplit=1);file=file.lstrip("*")
            if file in checks or digest((ROOT/file).read_bytes())!=checksum:raise ValueError("SHA256SUMS "+file)
            checks[file]=checksum
        if set(checks)!=required|{"manifest.json","integration.md"}:raise ValueError("Unexpected SHA256SUMS inventory")
    elif args.git_ref:raise ValueError("SHA256SUMS is required for a staged/committed package")
    proofs=provenance()
    result=dict(payloadFiles=len(records),payloadBytes=m["payloadBytes"],manifestSha256=digest((ROOT/"manifest.json").read_bytes()),
                sources=proofs,moduleDependencies=imports,checksumsEntries=len(checks),files=records)
    if args.git_ref:
        revision="" if args.git_ref=="INDEX" else args.git_ref
        matched=[]
        for name in sorted(required|{"manifest.json","integration.md","SHA256SUMS"}):
            live=(ROOT/name).read_bytes()
            if blob(revision,KEY+name)!=live:raise ValueError("Git object bytes changed for "+name)
            matched.append(name)
        result.update(gitObjectFiles=len(matched),gitAfterFiltersIdentical=True)
    if args.out:
        args.out.write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8",newline="\n")
    print(f'{len(records)} descriptors, {m["payloadBytes"]} bytes, {len(imports)} modules, {len(checks)} checksum entries',
          f'git objects checked: {result.get("gitObjectFiles",0)}')


if __name__=="__main__":
    main()
