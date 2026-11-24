"""Render one complete local sample with the specified checkout's own scene and renderer."""
import hashlib
import json
import os
import signal
import subprocess
import sys
import tempfile
import time
from contextlib import contextmanager
from fractions import Fraction
from pathlib import Path


# The port file is private to this invocation. Never borrow a server from another checkout.
VITE = """
import { createServer } from 'vite';
import { writeFileSync, renameSync } from 'node:fs';
import { createServer as reservePort } from 'node:net';
const endpoint = process.argv[1];
const reservation = reservePort();
await new Promise((ready, reject) => reservation.once('error', reject).listen(0, '127.0.0.1', ready));
const requestedPort = reservation.address().port;
await new Promise(resolve => reservation.close(resolve));
const server = await createServer({server: {host: '127.0.0.1', port: requestedPort, strictPort: true}});
await server.listen();
const port = server.httpServer.address().port;
writeFileSync(endpoint + '.tmp', String(port));
renameSync(endpoint + '.tmp', endpoint);
"""


@contextmanager
def child(command, source, env, log):
    options = ({"creationflags": subprocess.CREATE_NO_WINDOW} if os.name == "nt"
               else {"start_new_session": True})
    with subprocess.Popen(command, cwd=source, env=env, stdin=subprocess.DEVNULL,
                          stdout=log, stderr=subprocess.STDOUT, **options) as process:
        try:
            yield process
        finally:
            if process.poll() is None:
                if os.name == "nt":
                    subprocess.run(["taskkill", "/T", "/F", "/PID", str(process.pid)],
                                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                                   creationflags=subprocess.CREATE_NO_WINDOW)
                else:
                    os.killpg(process.pid, signal.SIGKILL)
                process.wait()


def run_stage(command, source, env, log):
    with child(command, source, env, log) as process:
        if process.wait(timeout=3600):
            raise RuntimeError(f"Stage failed; see {log.name}")


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def render_sample(source: Path, run: Path, item: dict) -> Path:
    source, run = source.resolve(), run.resolve()
    action = item["id"]
    profile = source / "tools/v5/profile-v5.json"
    cfg = read_json(source / "drill-anim/config.json")
    if "app_url" not in cfg:
        raise ValueError("drill-anim/config.json must define app_url for the Vite override")

    env = {**os.environ, "PYTHONUTF8": "1", "NO_PROXY": ",".join(
        filter(None, ("localhost", "127.0.0.1", os.environ.get("NO_PROXY")))),
        "WORK_DIR": str((source / "drill-anim" / cfg["work_dir"]).resolve())}
    log_dir = run / "_run/logs"
    log_dir.mkdir(parents=True, exist_ok=True)
    with (log_dir / f"{action}.log").open("ab") as log:
        with tempfile.TemporaryDirectory(dir=log_dir) as control:
            port_file = Path(control) / "port"
            with child(["node", "--input-type=module", "-e", VITE, str(port_file)],
                       source, env, log) as server:
                deadline = time.monotonic() + 180
                while not port_file.exists():
                    if server.poll() is not None or time.monotonic() >= deadline:
                        raise RuntimeError(f"Vite startup failed; see {log.name}")
                    time.sleep(0.3)
                env["APP_URL"] = f"http://127.0.0.1:{int(port_file.read_text())}"
                run_stage(["node", item["renderer"], "--recipe", item["recipe"], "--root",
                           str(run), "--profile", str(profile), "--size", "1080",
                           "--frames", "all", *item["args"]], source, env, log)

        manifest = read_json(run / "masters" / action / "layer-manifest.json")
        frames = manifest["loopFrames"]
        toon = "tools/v5/runtime/toon-r6.js"
        entries = manifest["frames"]
        if not (manifest["complete"] and manifest["size"] == 1080 and manifest["fps"] == 30
                and manifest["actionId"] == action and manifest["v5"]["entry"] == item["renderer"]
                and manifest["recipe"]["path"] == item["recipe"] and frames == item["frames"]
                and manifest["qaEndpointFrame"] == frames and len(entries) == frames + 1
                and all(row["frame"] == i and row["endpoint"] == (i == frames)
                        for i, row in enumerate(entries))
                and manifest["rendererSha256"][toon] == hashlib.sha256((source / toon).read_bytes()).hexdigest()
                and manifest["recipe"]["sha256"] ==
                hashlib.sha256((source / item["recipe"]).read_bytes()).hexdigest()):
            raise ValueError(f"{action}: master provenance or frame plan mismatch")
        run_stage([sys.executable, "tools/action-package-v3/compose.py", "--root", str(run),
                   "--id", action, "--profile", str(profile)], source, env, log)

    package = run / "packages" / action
    metadata = read_json(package / "package.json")
    mp4 = package / "v5-toon/light/loop.720.mp4"
    video = metadata["skins"]["v5-toon"]["themes"]["light"]["video"]
    if not (metadata["actionId"] == action and metadata["framesUsed"] == frames
            and video["path"] == mp4.relative_to(run).as_posix()
            and video["bytes"] == mp4.stat().st_size
            and video["sha256"] == hashlib.sha256(mp4.read_bytes()).hexdigest()):
        raise ValueError(f"{action}: encoded sample differs from the package manifest")
    probe = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0",
        "-count_frames", "-show_entries", "stream=codec_name,width,height,avg_frame_rate,nb_read_frames",
        "-of", "json", str(mp4)], timeout=120)
    stream = json.loads(probe)["streams"][0]
    if not (stream["codec_name"] == "h264" and stream["width"] == stream["height"] == 720
            and Fraction(stream["avg_frame_rate"]) == 30 and int(stream["nb_read_frames"]) == frames):
        raise ValueError(f"{action}: expected 720x720 H.264 at 30 fps, {frames} decoded frames")
    return mp4
