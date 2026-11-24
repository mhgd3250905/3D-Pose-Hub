"""Produce the approved 21 local samples and publish their two QA files."""
import argparse
import csv
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time
import uuid
from contextlib import contextmanager

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
BASE = "d5df52f34cf57a68d21c08ec132792ce5c3c1f7f"
TOON = "tools/v5/runtime/toon-r6.js"
DONOR = Path("E:/AII-3D/3D-Pose-Hub-worktrees/human-polish-v3-20261110")
SOURCES = Path("F:/PoseHub-v3/work/vision-fix-r1-sample-sources")
RUN = Path("F:/PoseHub-v3/runs/2026-11-24_vision-fix-r1_d5df52f")
PLAN = HERE / "sample-plan.json"


def require(ok, message):
    if not ok:
        raise ValueError(message)


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args])


def rev(repo, ref):
    return git(repo, "rev-parse", ref).decode().strip()


def blob(ref, file):
    return git(REPO, "show", f"{ref}:{file}")


def sha(data):
    return hashlib.sha256(data).hexdigest()


def write_json(path, data):
    temp = path.with_name(path.name + ".tmp")
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(path)


def read_plan():
    actions = json.loads(PLAN.read_bytes())["actions"]
    ids = [a["id"] for a in actions]
    prefix = "catalog/production/vision-fix-r1/recipes"
    repairs = {Path(p).stem for p in git(REPO, "ls-tree", "-r", "--name-only", BASE, prefix).decode().splitlines()}
    scan = csv.DictReader(blob(BASE, "docs/qa/vision-fix-r1/08-library.csv").decode().splitlines())
    hits = {r["actionId"]: int(r["playbackFrames"]) for r in scan if int(r["eitherFrames"])}
    require(len(repairs) == 9 and len(hits) == 12 and len(set(ids)) == len(ids) == 21, "Unexpected plan size")
    require(set(ids) == repairs | hits.keys(), "Plan does not match the frozen lists")
    for a in actions:
        i, source = a["id"], a["source"]
        require(rev(REPO, source) == source and (source == BASE) == (i in repairs), f"Source mismatch: {i}")
        if i in repairs:
            require(a["recipe"] == f"{prefix}/{i}.json", f"Repair recipe mismatch: {i}")
        else:
            require(a["frames"] == hits[i], f"Playback length changed: {i}")
        recipe = json.loads(blob(source, a["recipe"]))
        require(recipe["id"] == i and sha(blob(source, recipe["spec"]).replace(b"\r\n", b"\n")) == recipe["specSha256Lf"], f"Bad recipe/spec: {i}")
        git(REPO, "cat-file", "-e", f"{source}:{a['renderer']}")
    return actions


def prepare_source(source, toon):
    tree = SOURCES / source[:7]
    if not tree.exists():
        SOURCES.mkdir(parents=True, exist_ok=True)
        git(REPO, "-c", "core.autocrlf=false", "worktree", "add", "--detach", str(tree), source)
    require(tree.resolve() == Path(git(tree, "rev-parse", "--show-toplevel").decode().strip()).resolve(), f"Not a worktree: {tree}")
    common = lambda p: Path(git(p, "rev-parse", "--path-format=absolute", "--git-common-dir").decode().strip()).resolve()
    require(common(tree) == common(REPO) and rev(tree, "HEAD") == source and not git(tree, "branch", "--show-current").strip(), f"Wrong checkout: {tree}")
    allowed = ["."] if source == BASE else [".", ":(exclude)" + TOON]
    require(not git(tree, "status", "--porcelain", "--untracked-files=normal", "--", *allowed).strip(), f"Unexpected changes: {tree}")
    target = tree / TOON
    original = blob(source, TOON)
    actual = target.read_bytes()
    require(actual.replace(b"\r\n", b"\n") in (original, toon), f"Unexpected toon source: {target}")
    if source != BASE and actual != toon:
        target.write_bytes(toon)
    require(target.read_bytes().replace(b"\r\n", b"\n") == toon, "Shader verification failed")

    # The renderer machine already has these dependencies and a working Chromium.
    # Only reuse the dependency install when the lockfile and installed key versions match.
    require((DONOR / "package-lock.json").read_bytes().replace(b"\r\n", b"\n") == blob(source, "package-lock.json"), "Render machine dependency lock differs")
    deps = DONOR / "node_modules"
    lock = json.loads(blob(source, "package-lock.json"))["packages"]
    for name in ["vite", "three", "lucide"]:
        require(json.loads((deps / name / "package.json").read_bytes())["version"] == lock["node_modules/" + name]["version"], f"Dependency version: {name}")
    link = tree / "node_modules"
    if not link.exists():
        subprocess.run(["cmd.exe", "/d", "/c", "mklink", "/J", str(link), str(deps)], check=True)
    require(link.resolve() == deps.resolve(), f"Different node_modules: {tree}")
    template = tree / "drill-anim/config.windows.example.json"
    cfg = json.loads(template.read_bytes())
    donor_cfg = DONOR / "drill-anim/config.json"
    local = json.loads(donor_cfg.read_bytes())
    for k in ("playwright_module", "playwright_browsers_path", "font"):
        if local.get(k):
            cfg[k] = str((donor_cfg.parent / local[k]).resolve())
    for k in ("chromium_args", "chromium_channel"):
        if k in local:
            cfg[k] = local[k]
    require(Path(cfg["playwright_module"]).is_file(), "Configured Playwright module unavailable")
    cfg["work_dir"] = str(RUN / "_render-locks")
    path = tree / "drill-anim/config.json"
    if not path.exists():
        write_json(path, cfg)
    require(json.loads(path.read_bytes()) == cfg, f"Other machine config present: {path}")
    return tree


@contextmanager
def run_lock(path):
    # OS lock releases even when the producer crashes. Each attempt has its own files.
    import msvcrt
    with path.open("a+b") as fd:
        if fd.tell() == 0:
            fd.write(b"0")
            fd.flush()
        fd.seek(0)
        msvcrt.locking(fd.fileno(), msvcrt.LK_NBLCK, 1)
        try:
            yield
        finally:
            fd.seek(0)
            msvcrt.locking(fd.fileno(), msvcrt.LK_UNLCK, 1)


def check_render_lock():
    lock = RUN / "_render-locks/package-v3-render.lock"
    if not lock.exists():
        return
    data = json.loads(lock.read_bytes())
    pid = int(data["pid"])
    require(pid > 0 and Path(data["out"]).resolve().is_relative_to((RUN / "_attempts").resolve()), "Foreign renderer lock")
    # A parent crash can leave its Node renderer alive. Only retire our own
    # lock after Windows explicitly reports that its process id does not exist.
    import ctypes
    from ctypes import wintypes
    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel.OpenProcess.argtypes = [wintypes.DWORD, wintypes.BOOL, wintypes.DWORD]
    kernel.OpenProcess.restype = wintypes.HANDLE
    handle = kernel.OpenProcess(0x1000, False, pid)
    if handle:
        kernel.CloseHandle.argtypes = [wintypes.HANDLE]
        kernel.CloseHandle(handle)
        raise RuntimeError(f"Render process {pid} is active; wait before resuming")
    require(ctypes.get_last_error() == 87, f"Cannot confirm status of renderer {pid}")
    lock.rename(lock.with_name(f"inactive-{pid}-{uuid.uuid4().hex[:12]}.json"))


def produce(actions, resume):
    from render_samples import render_sample
    from sample_qa import publish_qa
    require(os.name == "nt", "This card uses the Windows render machine")
    require(not git(REPO, "status", "--porcelain", "--untracked-files=no").strip(), "Use the clean detached card checkout")
    identity = {"render": BASE, "producer": rev(REPO, "HEAD"), "planSha256": sha(PLAN.read_bytes()),
                "toonSha256": sha(blob(BASE, TOON))}
    statefile = RUN / "state.json"
    if not resume:
        RUN.mkdir(parents=True, exist_ok=False)
    require(RUN.is_dir(), "--resume requires the original run directory")
    with run_lock(RUN / "producer.lock"):
        if resume:
            state = json.loads(statefile.read_bytes())
            require(state["identity"] == identity, "Resume input fingerprint differs")
        else:
            state = {"identity": identity, "actions": {}}
            write_json(statefile, state)
        check_render_lock()
        trees = {s: prepare_source(s, blob(BASE, TOON)) for s in dict.fromkeys(a["source"] for a in actions)}
        samples = RUN / "samples"
        samples.mkdir(exist_ok=True)
        for a in actions:
            id_ = a["id"]
            sample = samples / (id_ + ".720.mp4")
            prior = state["actions"].get(id_)
            if prior and sample.is_file() and prior["sha256"] == sha(sample.read_bytes()):
                print("Verified, skipping", id_, flush=True)
                continue
            attempt = RUN / "_attempts" / id_ / uuid.uuid4().hex[:12]
            attempt.mkdir(parents=True)
            print("Rendering", id_, attempt, flush=True)
            start = time.monotonic()
            video = render_sample(trees[a["source"]], attempt, a)
            temp = sample.with_suffix(".tmp")
            shutil.copyfile(video, temp)
            temp.replace(sample)
            state["actions"][id_] = {"sha256": sha(sample.read_bytes()), "source": a["source"],
                                     "recipe": a["recipe"], "frames": a["frames"], "seconds": round(time.monotonic()-start, 1)}
            write_json(statefile, state)
        report = {**identity, "count": len(actions), "actions": state["actions"]}
        commit = publish_qa(REPO, RUN, [a["id"] for a in actions], report)
        print(json.dumps({"ok": True, "render": BASE, "producer": identity["producer"], "count": len(actions),
                          "frames": sum(a["frames"] for a in actions), "renderSeconds": round(sum(v["seconds"] for v in state["actions"].values())),
                          "samples": str(samples), "qaBranch": "qa/vision-fix-r1-samples", "qaCommit": commit}, ensure_ascii=False))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--resume", action="store_true")
    group.add_argument("--check-plan", action="store_true")
    args = parser.parse_args()
    try:
        plan = read_plan()
        if args.check_plan:
            print(json.dumps({"render": BASE, "actions": len(plan), "frames": sum(a["frames"] for a in plan), "run": str(RUN)}))
        else:
            produce(plan, args.resume)
    except (ValueError, RuntimeError, OSError, subprocess.SubprocessError) as error:
        print(json.dumps({"ok": False, "error": str(error), "run": str(RUN)}, ensure_ascii=False), file=sys.stderr)
        sys.exit(1)
