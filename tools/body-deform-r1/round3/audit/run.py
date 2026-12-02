"""Export, measure and score one candidate on one locked motion suite."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

from report import FROZEN, R1, digest, make_report, read, sample_keys, samples

HERE = Path(__file__).resolve().parent


def fingerprint(folder):
    """Include all geometric values, frame order, bind mapping and matrix evidence."""
    parts = hashlib.sha256()
    manifest = read(folder / "manifest.json")
    files = ["manifest.json", "rest.f32", "faces.i32", "joints.u16", "weights.f32"]
    files += [f"{i}.f32" for i in range(len(manifest["samples"]))]
    if (folder / "main-bone-matrices.json").exists():
        files.append("main-bone-matrices.json")
    for name in files:
        parts.update(name.encode())
        parts.update(bytes.fromhex(digest(folder / name)))
    return parts.hexdigest()


def write_json(file, data):
    file.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def export(mode, args, keys):
    folder = args.work / mode
    if mode in ("bare", "layers") and getattr(args, mode):
        folder = getattr(args, mode)
        if list(samples(read(folder / "manifest.json")["samples"])) != list(keys):
            raise ValueError(f"Existing {mode} dump has a different frame list or order.")
        return folder, fingerprint(folder)
    if mode == "r2" and {name: digest(file) for name, file in
                        (("modelSha256", args.model), ("rulesSha256", args.rules),
                         ("runtimeSha256", args.runtime))} != FROZEN:
        raise ValueError("R2 source must match fc7de58b.")
    paths = dict(motion=args.samples, reference=R1 / "model/coach-v3r3.glb",
                 exporter=R1 / "export-geometry.mjs", adapter=HERE / "export.mjs",
                 rig=R1 / "rig.mjs", variants=R1 / "variants.mjs",
                 r7=R1 / "reference/crotchfix.js", v31=R1 / "reference/crotchfix-v31.js")
    if mode == args.variant:
        paths.update(model=args.model, rules=args.rules, runtime=args.runtime)
    source = {name: digest(file) for name, file in paths.items()}
    if folder.exists():
        receipt = read(folder / "round3-export.json")
        sig = fingerprint(folder)
        if receipt != dict(variant=mode, sources=source, dumpSha256=sig):
            raise ValueError(f"Existing dump differs from input; use a new work directory: {folder}")
        return folder, sig
    with tempfile.TemporaryDirectory(dir=args.work) as tmp:
        staged = Path(tmp) / "dump"
        cmd = ["node", HERE / "export.mjs", mode, args.samples, staged]
        if mode == "r3":
            cmd += [args.model, args.rules, args.runtime]
        subprocess.run(cmd, check=True)
        if list(samples(read(staged / "manifest.json")["samples"])) != list(keys):
            raise ValueError("Exported pose sequence differs from the frozen sample order.")
        sig = fingerprint(staged)
        write_json(staged / "round3-export.json", dict(variant=mode, sources=source, dumpSha256=sig))
        staged.rename(folder)
    return folder, sig


def measure(job, cache, basis):
    label, dump, reference = job
    folder, dig = dump
    target = cache / label
    spec = dict(dumpSha256=dig, referenceSha256=(reference[1] if reference else None), algorithm=basis)
    path = target / "metrics.json"
    if target.exists():
        receipt = read(target / "receipt.json")
        if receipt != dict(**spec, metricsSha256=digest(path)):
            raise ValueError(f"Measurement differs from cache receipt; use a new directory: {target}")
        return
    env = dict(os.environ, OPENBLAS_NUM_THREADS="1", OMP_NUM_THREADS="1")
    with tempfile.TemporaryDirectory(dir=cache) as tmp:
        staged = Path(tmp) / "result"
        cmd = [sys.executable, R1 / "measure.py", folder, staged, "--skip-images"]
        if reference:
            cmd += ["--reference-topology", reference[0]]
        subprocess.run(cmd, check=True, env=env)
        write_json(staged / "receipt.json", dict(**spec, metricsSha256=digest(staged / "metrics.json")))
        staged.rename(target)


def reuse_reviewed_baselines(args, dumps, basis):
    """Reuse the exact two approved 42-frame metrics verified in round two."""
    old = R1 / "r2/audit/results"
    reviewed = read(old / "summary.json")
    if (args.suite != "original" or digest(args.samples) != reviewed["motionSha256"]
            or any(reviewed[k + "Sha256"] != basis[k + ".py"] for k in ("geometry", "measure"))):
        raise ValueError("Reviewed baselines require the original motion bytes and geometry algorithms.")
    source_files = {"common": (R1 / "evidence/layers/metrics.json", reviewed["metricsSha256"]["approved"]),
                    "native": (args.reviewed_native, read(old / "native-check.json")["metricsSha256"]["approved"])}
    frames = read(dumps["layers"][0] / "manifest.json")["samples"]
    for topology, (path, expected) in source_files.items():
        if digest(path) != expected:
            raise ValueError(f"Wrong archived approved metrics for {topology}.")
        if any((m["actionId"], m["frame"], m["layers"]) != (f["actionId"], f["frame"], f["layers"])
               for m, f in zip(read(path), frames, strict=True)):
            raise ValueError("Archived metrics and dual-layer manifest have different frame receipts.")
        target = args.metrics / ("approved-" + topology)
        if not target.exists():
            with tempfile.TemporaryDirectory(dir=args.metrics) as tmp:
                staged = Path(tmp) / "result"
                staged.mkdir()
                shutil.copyfile(path, staged / "metrics.json")
                write_json(staged / "receipt.json", dict(dumpSha256=dumps["layers"][1], algorithm=basis,
                           referenceSha256=dumps["bare"][1] if topology == "common" else None,
                           metricsSha256=expected))
                staged.rename(target)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--samples", type=Path, required=True)
    p.add_argument("--work", type=Path, required=True, help="External dump and metric cache for this suite")
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--suite", choices=("original", "holdout"), required=True)
    p.add_argument("--variant", choices=("r2", "r3"), required=True)
    p.add_argument("--bare", type=Path, help="Existing approved bare dump of this suite")
    p.add_argument("--layers", type=Path, help="Existing approved dual-layer dump of this suite")
    p.add_argument("--model", type=Path)
    p.add_argument("--rules", type=Path)
    p.add_argument("--runtime", type=Path)
    p.add_argument("--reviewed-native", type=Path,
                   help="Original suite only: exact R2-reviewed approved/native metrics.json, fingerprint enforced")
    args = p.parse_args()
    if args.variant == "r2":
        args.model = R1 / "r2/assets/coach-v4-candidate-r2.glb"
        args.rules = R1 / "r2/assets/coach-v4-candidate-r2.rules.json"
        args.runtime = R1 / "r2/runtime.mjs"
    elif not all((args.model, args.rules, args.runtime)):
        p.error("Provide all model/rules/runtime paths for R3.")
    args.samples = args.samples.resolve()
    args.work = args.work.resolve()
    args.work.mkdir(parents=True, exist_ok=True)
    args.metrics = args.work / "metrics"
    args.metrics.mkdir(exist_ok=True)
    keys = sample_keys(args.samples, args.suite)
    modes = ("bare", "layers", args.variant)
    with ThreadPoolExecutor(max_workers=2) as pool:
        dumps = dict(zip(modes, pool.map(lambda mode: export(mode, args, keys), modes), strict=True))
    jobs = [(f"{key}-{top}", dumps[mode], dumps["bare"] if top == "common" else None)
            for top in ("common", "native") for key, mode in (("approved", "layers"), (args.variant, args.variant))]
    basis = {name: digest(R1 / name) for name in ("geometry.py", "measure.py")}
    if args.reviewed_native:
        reuse_reviewed_baselines(args, dumps, basis)
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(lambda job: measure(job, args.metrics, basis), jobs))
    args.layers, args.candidate_dump = dumps["layers"][0], dumps[args.variant][0]
    result = make_report(args)
    print(f"{args.variant} {args.suite}: {len(keys)} poses; {len(result['failedPoses'])} failed poses; pass={result['passed']}")


if __name__ == "__main__":
    main()
