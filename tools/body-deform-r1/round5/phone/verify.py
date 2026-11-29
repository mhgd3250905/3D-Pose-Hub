"""Check both Redmi run orders, geometry, the video receipt and the measured file inventory."""
import argparse
from hashlib import sha256
import json
from pathlib import Path

phone = Path(__file__).resolve().parent
body = phone.parents[1]


def read(path):
    return json.loads(path.read_bytes())


def check(folder, clip):
    package = read(body / "round5/af-r9f.json")
    source = body / "round5" / package["file"]["path"]
    assert sha256(source.read_bytes()).hexdigest() == package["file"]["sha256"]
    added = source.stat().st_size + (body / "round5/af-r9f.json").stat().st_size
    assert added <= 2 * 1024**2
    for order in ("ab", "ba"):
        display = read(folder / f"presentation-{order}.json")
        work = read(folder / f"submission-{order}.json")
        approved, candidate = (work["modes"][key] for key in ("layers", "compact"))
        assert approved["buffer"] == candidate["buffer"] == [640, 640]
        assert approved["freshRendererPid"] != candidate["freshRendererPid"]
        assert approved["thermalStatus"] == candidate["thermalStatus"] == [0, 0]
        assert display["compact"]["p95"] <= display["layers"]["p95"]
        delta = (candidate["rendererPssKiB"] - approved["rendererPssKiB"]) / 1024
        assert delta <= 20
        print(f"{order.upper()} presented P95 {display['compact']['p95']:.6f} ms; renderer PSS delta {delta:+.3f} MiB")
    gpu = read(folder / "redmi-af.json")
    assert gpu["compared"] == len(gpu["frames"]) == 661
    assert gpu["drawsPerActorPerFrame"] == 22 and gpu["verticesPerActorPerFrame"] == 279948
    assert gpu["matrixPeak"]["main"] == 0 and gpu["passed"]
    assert max(frame["maxMm"] for frame in gpu["frames"]) == gpu["maximum"]["maxMm"] <= .1
    receipt = read(folder / "recording.json")
    assert receipt["mode"] == "compact" and receipt["media"]["format"]["duration"] == "10.000000"
    assert receipt["media"]["streams"][0]["nb_frames"] == "300"
    if clip:
        assert clip.stat().st_size == receipt["bytes"]
        assert sha256(clip.read_bytes()).hexdigest() == receipt["sha256"]
    print(f"Redmi 661 frames, peak {gpu['maximum']['maxMm']:.9f} mm; AF download {added} bytes.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--folder", type=Path, default=phone)
    parser.add_argument("--clip", type=Path)
    args = parser.parse_args()
    check(args.folder, args.clip)
