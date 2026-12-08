#!/usr/bin/env python3
"""Self-tests for tools/publish-speedup (no network: a local fake "public domain" HTTP server and fake flutter).

  python tools/publish-speedup/test_speedup.py            # all tests (~1 min; includes a 3492-object run)
  python tools/publish-speedup/test_speedup.py -k quick   # skip the 3492-object timing run
Last line is JSON {"passed": n, "total": n, "failed": [...]}; exit 0 when everything passed.
"""
from __future__ import annotations

from hashlib import sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import io
import json
import os
from pathlib import Path
import random
import subprocess
import sys
import tempfile
import threading
import time
import types
import unittest

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import pverify as PV  # noqa: E402
import run_preflight as RP  # noqa: E402
import tiers as T  # noqa: E402

FAST = (0.01, 0.01, 0.01, 0.01, 0.01, 0.01)   # same number of retries as BACKOFF, tiny waits


# ------------------------------------------------------------------------------------------- fake public domain
class Origin:
    """Objects + behaviours of the fake media.uuugk.win."""

    def __init__(self):
        self.objects = {}        # key -> (bytes, content type)
        self.fail_first = {}     # key -> (n, status): first n GETs answer status
        self.always = {}         # key -> status
        self.delay = (0.0, 0.0)
        self.hits = {}
        self.lock = threading.Lock()
        self.inflight = 0
        self.max_inflight = 0

    def reset_counters(self):
        with self.lock:
            self.hits = {}
            self.max_inflight = 0


def serve(origin: Origin):
    class H(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, *a):
            pass

        def do_GET(self):
            key = self.path.lstrip("/")
            with origin.lock:
                origin.inflight += 1
                origin.max_inflight = max(origin.max_inflight, origin.inflight)
                n = origin.hits[key] = origin.hits.get(key, 0) + 1
            try:
                lo, hi = origin.delay
                if hi:
                    time.sleep(random.uniform(lo, hi))
                st = origin.always.get(key)
                if st is None and key in origin.fail_first and n <= origin.fail_first[key][0]:
                    st = origin.fail_first[key][1]
                if st is None and key not in origin.objects:
                    st = 404
                if st is not None:
                    body = b"x"
                    self.send_response(st)
                    self.send_header("Content-Length", str(len(body)))
                    self.end_headers()
                    self.wfile.write(body)
                    return
                body, ct = origin.objects[key]
                self.send_response(200)
                self.send_header("Content-Type", ct)
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            finally:
                with origin.lock:
                    origin.inflight -= 1

    srv = ThreadingHTTPServer(("127.0.0.1", 0), H)
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}/"


def rows_for(keys, origin, wrong=()):
    rows = []
    for k in keys:
        body = origin.objects.get(k, (f"want-{k}".encode(), "audio/mp4"))[0]
        if k in wrong:
            body = b"different " + body
        rows.append({"objectKey": k, "bytes": len(body), "sha256": sha256(body).hexdigest(),
                     "contentType": "application/json" if k.endswith(".json") else "audio/mp4"})
    return rows


def no_proxy():
    for k in ("http_proxy", "HTTP_PROXY", "https_proxy", "HTTPS_PROXY", "all_proxy", "ALL_PROXY"):
        os.environ.pop(k, None)
    os.environ["NO_PROXY"] = os.environ["no_proxy"] = "127.0.0.1,localhost"


class ParallelVerify(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        no_proxy()
        cls.o = Origin()
        cls.srv, cls.base = serve(cls.o)

    @classmethod
    def tearDownClass(cls):
        cls.srv.shutdown()

    def mixed(self):
        o = self.o
        o.objects.clear(); o.fail_first.clear(); o.always.clear()
        keys = [f"pack/r2-v1/voice/a{i:03d}/r2-v99/{'zh' if i % 2 else 'en'}/c{i % 7}.m4a" for i in range(300)]
        keys += ["pack/r2-v99/report.json", "pack/r2-v99/catalog.json"]
        for i, k in enumerate(keys):
            if i % 5 != 0:                                   # 1 in 5 absent (404)
                o.objects[k] = (f"body-{k}".encode() * (1 + i % 3), "application/json" if k.endswith(".json") else "audio/mp4")
        o.objects[keys[3]] = (o.objects[keys[3]][0], "application/octet-stream")   # wrong content type
        for k in keys[11:40:3]:
            o.fail_first[k] = (2, 503)                       # flaky: 2 x 503 then fine
        for k in keys[41:60:6]:
            o.fail_first[k] = (1, 429)                       # throttled once
        o.always[keys[61]] = 500                             # never recovers -> error record
        o.always[keys[62]] = 403                             # definite non-retry answer
        wrong = {keys[7], keys[8]}                           # online bytes differ from plan
        return keys, rows_for(keys, o, wrong)

    def fetch(self, pacer=None):
        return PV.make_fetch(public=self.base, backoff=FAST, pacer=pacer)

    def test_parallel_equals_serial_absent_and_online(self):
        keys, rows = self.mixed()
        for mode in ("absent", "online"):
            self.o.reset_counters()
            s_sum, s_probs, s_rec = PV.serial_reference(mode, rows, self.fetch())
            self.o.reset_counters()
            p_sum, p_probs, p_rec = PV.run(mode, rows, self.fetch(PV.Pacer()), workers=16)
            self.assertEqual(PV.compare(s_rec, p_rec), [], mode)
            self.assertEqual(s_probs, p_probs, mode)
            self.assertEqual(s_sum, {k: p_sum[k] for k in s_sum}, mode)
            self.assertGreater(self.o.max_inflight, 1, "should really run in parallel")
        # spot-check the verdicts themselves
        _, probs, rec = PV.run("online", rows, self.fetch(), workers=16)
        bykey = {r.key: r for r in rec}
        self.assertEqual(bykey[keys[3]].contentType, "application/octet-stream")
        self.assertIsNone(bykey[keys[61]].status)
        self.assertEqual(bykey[keys[61]].error, "HTTP 500")
        self.assertEqual(bykey[keys[62]].status, 403)
        self.assertEqual(bykey[keys[11]].status, 200)        # 2 x 503, then the object
        self.assertEqual(bykey[keys[20]].status, 404)        # 2 x 503, then absent

    def test_retry_then_success_counts(self):
        keys, rows = self.mixed()
        self.o.reset_counters()
        pacer = PV.Pacer()
        summary, probs, rec = PV.run("absent", rows, self.fetch(pacer), workers=8)
        self.assertGreater(pacer.retries, 0)
        self.assertGreater(pacer.throttled, 0)
        flaky = keys[11]
        self.assertEqual(self.o.hits[flaky], 3)              # 2 x 503 + 1 success
        self.assertEqual([r for r in rec if r.key == flaky][0].status, 200)
        # the always-500 object: full retry chain in the pool + one final retry chain
        self.assertEqual(self.o.hits[keys[61]], 2 * (len(FAST) + 1))

    def test_workers_one_is_serial(self):
        keys, rows = self.mixed()
        self.o.reset_counters()
        inner, lock, state = self.fetch(), threading.Lock(), {"now": 0, "max": 0}

        def counting(key):
            with lock:
                state["now"] += 1
                state["max"] = max(state["max"], state["now"])
            try:
                return inner(key)
            finally:
                with lock:
                    state["now"] -= 1

        _, _, a = PV.run("online", rows, counting, workers=1)
        self.assertEqual(state["max"], 1)
        self.o.reset_counters()
        _, _, b = PV.serial_reference("online", rows, self.fetch())[0:3]
        self.assertEqual(PV.compare(a, b), [])

    def test_429_pauses_everyone(self):
        p = PV.Pacer()
        p.note_retry(0.3)
        t0 = time.monotonic()
        p.wait()
        self.assertGreaterEqual(time.monotonic() - t0, 0.25)

    def test_cli_compare_serial_and_records(self):
        keys, rows = self.mixed()
        with tempfile.TemporaryDirectory() as d:
            pack = Path(d)
            (pack / "plan.json").write_text(json.dumps(rows))
            env = {**os.environ}
            for mode, want_ok in (("absent", False), ("online", False)):
                self.o.reset_counters()
                r = subprocess.run([sys.executable, str(HERE / "pverify.py"), mode, str(pack), "--public", self.base,
                                    "--workers", "16", "--compare-serial", "--records", str(pack / f"{mode}.jsonl"),
                                    "--backoff", ",".join(map(str, FAST))],
                                   env=env, capture_output=True, text=True, timeout=600)
                last = json.loads(r.stdout.strip().splitlines()[-1])
                self.assertEqual(last["ok"], want_ok)
                self.assertTrue(last["identicalToSerial"], last.get("serialDiffs"))
                self.assertEqual(len((pack / f"{mode}.jsonl").read_text().splitlines()), len(rows))

    def test_cli_origin_dir_all_good(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d) / "origin"
            pack = Path(d) / "pack"
            pack.mkdir()
            rows = []
            for i in range(50):
                k = f"pack/r2-v1/voice/x{i}/r2-v99/zh/name.m4a"
                b = os.urandom(100 + i)
                (root / k).parent.mkdir(parents=True, exist_ok=True)
                (root / k).write_bytes(b)
                rows.append({"objectKey": k, "bytes": len(b), "sha256": sha256(b).hexdigest(), "contentType": "audio/mp4"})
            (pack / "plan.json").write_text(json.dumps(rows))
            env = {**os.environ, "PUBLISH_ORIGIN": str(root)}
            r = subprocess.run([sys.executable, str(HERE / "pverify.py"), "online", str(pack), "--compare-serial"],
                               env=env, capture_output=True, text=True, timeout=120)
            last = json.loads(r.stdout.strip().splitlines()[-1])
            self.assertTrue(last["ok"], last)
            self.assertEqual((last["checked"], last["passed"], last["workers"]), (50, 50, 16))
            r = subprocess.run([sys.executable, str(HERE / "pverify.py"), "absent", str(pack)], env=env,
                               capture_output=True, text=True, timeout=120)
            last = json.loads(r.stdout.strip().splitlines()[-1])
            self.assertEqual((last["ok"], last["alreadyIdentical"], last["absent"]), (True, 50, 0))

    def test_bad_workers_refused(self):
        r = subprocess.run([sys.executable, str(HERE / "pverify.py"), "absent", ".", "--workers", "0"],
                           capture_output=True, text=True)
        self.assertEqual(r.returncode, 1)

    def test_scale_3492_like_r2_v46(self):
        """r2-v46 size: 3488 clips + 4 catalogue files, all absent before upload, then all present after."""
        if os.environ.get("SPEEDUP_QUICK"):
            self.skipTest("quick")
        o = self.o
        o.objects.clear(); o.fail_first.clear(); o.always.clear()
        keys = [f"pack/r2-v1/voice/act{i // 14:03d}/r2-v46/{'zh' if i % 2 else 'en'}/c{i % 14}.m4a" for i in range(3488)]
        keys += [f"pack/r2-v46/{n}" for n in ("catalog/catalog.json", "report.json", "voice-receipts.json", "catalog.json")]
        for k in keys[::97]:
            o.fail_first[k] = (1, 503)
        rows = rows_for(keys, o)
        o.delay = (0.004, 0.012)                             # ~8 ms per GET (real: ~1.28 s per object serially)
        try:
            res = {}
            for mode, fill in (("absent", False), ("online", True)):
                if fill:
                    for r in rows:
                        o.objects[r["objectKey"]] = (f"want-{r['objectKey']}".encode(), r["contentType"])
                o.reset_counters()
                t0 = time.monotonic()
                s_sum, s_probs, s_rec = PV.serial_reference(mode, rows, self.fetch())
                ts = time.monotonic() - t0
                o.reset_counters()
                p_sum, p_probs, p_rec = PV.run(mode, rows, self.fetch(PV.Pacer()), workers=16)
                tp = p_sum["elapsedSec"]
                self.assertEqual(PV.compare(s_rec, p_rec), [])
                self.assertEqual((s_probs, s_sum), (p_probs, {k: p_sum[k] for k in s_sum}))
                self.assertEqual(p_probs, [])
                res[mode] = {"serialSec": round(ts, 1), "parallelSec": tp, "speedup": round(ts / max(tp, 0.01), 1),
                             **s_sum}
            print(json.dumps({"scale3492": res}), file=sys.stderr)
            self.assertEqual(res["absent"]["absent"], 3492)
            self.assertEqual(res["online"]["passed"], 3492)
        finally:
            o.delay = (0.0, 0.0)


# ------------------------------------------------------------------------------------------- tiers
class Tiers(unittest.TestCase):
    def catalog(self, n_actions=248, seed=1):
        rnd = random.Random(seed)
        acts = []
        for i in range(n_actions):
            aid = f"t-move-{i:03d}"
            clips = ["name", "primaryCue", "phase.start", "phase.peak", "phase.end"] + [f"g.rem.{k}" for k in range(rnd.randint(2, 4))]
            files = [{"path": f"voice/{aid}/r2-v46/{lang}/{c}.m4a", "clipId": c, "language": lang}
                     for lang in ("zh", "en") for c in clips]
            acts.append({"id": aid, "voice": {"files": files}})
        acts.insert(0, {"id": "old-one", "voice": {"files": [{"path": "voice/old-one/r2-v1/zh/name.m4a"}]}})
        return {"actions": acts}, [a["id"] for a in acts[1:]]

    def test_plan_matrix(self):
        f = "1776c55"
        self.assertEqual(T.plan_for("local", "0.8.0", f), "full")
        self.assertEqual(T.plan_for("candidate", f, f), "full")
        self.assertEqual(T.plan_for("candidate", "0.8.0", f), "sample")
        self.assertEqual(T.plan_for("online", f, f), "sample")
        self.assertEqual(T.plan_for("online", "1.0.5", f), "catalog")
        self.assertEqual(T.plan_for("online", "1.0.5", f, others_online="sample"), "sample")
        for step in T.STEPS:
            self.assertEqual(T.plan_for(step, "1.0.1", f, force_full=True), "full")
        with self.assertRaises(ValueError):
            T.plan_for("upload", f, f)

    def test_sample_shape_and_determinism(self):
        cat, new = self.catalog()
        clips = T.new_clips(cat, new)
        self.assertNotIn("old-one", clips)
        sel = T.sample_paths(clips, "r2-v46:dev")
        self.assertEqual(len(sel), 248 + 64)
        self.assertEqual(sel, T.sample_paths(clips, "r2-v46:dev"))
        per = {}
        for p in sel:
            per.setdefault(p.split("/")[1], 0)
            per[p.split("/")[1]] += 1
        self.assertEqual(set(per), set(new))                 # every new action has at least one clip checked
        other = T.sample_paths(clips, "r2-v46:beta")
        self.assertNotEqual(sel, other)                      # dev and beta draw different clips
        self.assertEqual(T.expected(cat, new, "full", "x")["count"], sum(len(v) for v in clips.values()))
        self.assertEqual(T.expected(cat, new, "catalog", "x")["count"], 0)
        self.assertEqual(T.expected(cat, new, "sample", "r2-v46:dev")["digest"], T.sample_digest(sel))
        self.assertEqual(len(T.sample_paths(clips, "s", per_action=2, extra=0)), 2 * 248)

    def test_check_voice_line(self):
        cat, new = self.catalog(20)
        total = sum(len(v) for v in T.new_clips(cat, new).values())
        want = T.expected(cat, new, "sample", "r2-v46:dev")
        good = {"voiceTier": "sample", "voiceDescriptors": total, "voiceCheckedCount": want["count"],
                "voiceCheckedOk": want["count"], "sampleDigest": want["digest"]}
        self.assertEqual(T.check_voice_line(good, "sample", want, total), [])
        bad = {**good, "sampleDigest": "0" * 64, "voiceCheckedOk": want["count"] - 1}
        self.assertEqual(len(T.check_voice_line(bad, "sample", want, total)), 2)
        self.assertTrue(T.check_voice_line({**good, "voiceTier": "full"}, "sample", want, total))

    def test_dart_vectors_file_is_current(self):
        """test/vectors.json (read by test/preflight_kit_test.dart) must match the Python algorithm."""
        vec = json.loads((HERE / "test" / "vectors.json").read_text())
        for case in vec["cases"]:
            got = T.sample_paths(case["clipsByAction"], case["seed"], case["perAction"], case["extra"])
            self.assertEqual(got, case["selected"])
            self.assertEqual(T.sample_digest(got), case["digest"])
            for p, s in case["scores"].items():
                self.assertEqual(T.score(case["seed"], p), s)


def make_vectors():
    """Regenerate test/vectors.json: python tools/publish-speedup/test_speedup.py --make-vectors"""
    cases = []
    for seed, n, per, extra in (("r2-v46:dev", 12, 1, 5), ("r2-v46:beta", 12, 1, 5), ("x", 3, 2, 100), ("", 5, 0, 7)):
        clips = {f"a{i}": [f"voice/a{i}/r2-v46/{l}/{c}.m4a" for l in ("zh", "en") for c in ("name", "primaryCue", "g.rem.0")]
                 for i in range(n)}
        sel = T.sample_paths(clips, seed, per, extra)
        some = [ps[0] for ps in clips.values()][:3]
        cases.append({"seed": seed, "perAction": per, "extra": extra, "clipsByAction": clips, "selected": sel,
                      "digest": T.sample_digest(sel), "scores": {p: T.score(seed, p) for p in some}})
    (HERE / "test").mkdir(exist_ok=True)
    (HERE / "test" / "vectors.json").write_text(json.dumps({"cases": cases}, indent=1) + "\n", encoding="utf-8")


# ------------------------------------------------------------------------------------------- run_preflight
FAKE_FLUTTER = r'''
import json, os, sys, time
e = os.environ
if e.get("FAKE_SLEEP"):
    time.sleep(float(e["FAKE_SLEEP"]))
row = {k: e.get(k) for k in ("PREFLIGHT_TIER", "PREFLIGHT_TIMEOUT_MIN", "PREFLIGHT_SEED", "P46_MODE", "P46_CHANNEL",
                             "P46_SDK_LABEL", "P46_VOICE", "P46_PACK_DIR", "P46_ORIGIN")}
row["argv"] = sys.argv[1:]
row["cwd"] = os.getcwd().replace("\\", "/")
row["files"] = sorted(os.listdir("test"))
print("P46_PREFLIGHT " + json.dumps(row))
fail = e.get("FAKE_FAIL_LABEL") == e.get("P46_SDK_LABEL")
print("Some tests failed." if fail else "All tests passed!")
sys.exit(1 if fail else 0)
'''


class RunPreflight(unittest.TestCase):
    def setUp(self):
        self.d = Path(tempfile.mkdtemp())
        self.fake = self.d / "fake_flutter.py"
        self.fake.write_text(FAKE_FLUTTER)
        self.sdks = {}
        for label in ("0.8.0", "1.0.5", "1776c55"):
            wt = self.d / f"sdk-{label}"
            (wt / "packages" / "ugk_trainer_runtime" / "test").mkdir(parents=True)
            self.sdks[label] = wt
        (self.d / "p46_preflight_test.dart").write_text("// test")
        (self.d / "preflight_kit.dart").write_text("// kit")

    def argv(self, step, channel=None, *extra):
        a = ["--step", step, "--prefix", "P46", "--test", "p46_preflight_test.dart", "--full-sdk", "1776c55",
             "--pack", "r2-v46", "--logs", str(self.d / "logs"), "--flutter", f"{sys.executable} {self.fake}",
             "--test-src", str(self.d / "p46_preflight_test.dart"), "--kit", str(self.d / "preflight_kit.dart"),
             "--env", "P46_PACK_DIR=/pack", "--unset", "P46_ORIGIN"]
        for k, v in self.sdks.items():
            a += ["--sdk", f"{k}={v}"]
        if channel:
            a += ["--channel", channel]
        return a + list(extra)

    def lines(self, name):
        out = {}
        for label in self.sdks:
            text = (self.d / "logs" / f"{name}-{label}.log").read_text(encoding="utf-8")
            self.assertIn("FLUTTER_EXIT", text)
            row = json.loads(text.split("P46_PREFLIGHT ", 1)[1].splitlines()[0])
            run = json.loads(text.split("PREFLIGHT_RUN ", 1)[1].splitlines()[0])
            out[label] = (row, run, text)
        return out

    def test_candidate_online_and_full(self):
        os.environ["P46_ORIGIN"] = "/must/not/leak"
        try:
            self.assertEqual(RP.main(self.argv("candidate", "dev")), 0)
        finally:
            os.environ.pop("P46_ORIGIN")
        got = self.lines("candidate")
        self.assertEqual({k: v[0]["PREFLIGHT_TIER"] for k, v in got.items()},
                         {"0.8.0": "sample", "1.0.5": "sample", "1776c55": "full"})
        row = got["1776c55"][0]
        self.assertEqual((row["PREFLIGHT_TIMEOUT_MIN"], row["P46_MODE"], row["P46_VOICE"], row["P46_PACK_DIR"], row["P46_ORIGIN"]),
                         ("90", "candidate", "all", "/pack", None))
        self.assertEqual(row["argv"], ["test", "test/p46_preflight_test.dart"])
        self.assertEqual(row["files"], ["p46_preflight_test.dart", "preflight_kit.dart"])
        self.assertTrue(row["cwd"].endswith("packages/ugk_trainer_runtime"))
        self.assertIn("FLUTTER_EXIT 0", got["0.8.0"][2])

        self.assertEqual(RP.main(self.argv("online", "beta", "--timeout", "120", "--parallel", "3")), 0)
        got = self.lines("beta")
        self.assertEqual({k: v[0]["PREFLIGHT_TIER"] for k, v in got.items()},
                         {"0.8.0": "catalog", "1.0.5": "catalog", "1776c55": "sample"})
        self.assertEqual(got["1776c55"][0]["PREFLIGHT_SEED"], "r2-v46:beta")
        self.assertEqual(got["1776c55"][0]["PREFLIGHT_TIMEOUT_MIN"], "120")

        self.assertEqual(RP.main(self.argv("online", "dev", "--full")), 0)
        self.assertEqual({v[0]["PREFLIGHT_TIER"] for v in self.lines("dev").values()}, {"full"})

    def test_failure_exit_and_log(self):
        os.environ["FAKE_FAIL_LABEL"] = "1.0.5"
        try:
            self.assertEqual(RP.main(self.argv("local")), 1)
        finally:
            os.environ.pop("FAKE_FAIL_LABEL")
        got = self.lines("local")
        self.assertIn("FLUTTER_EXIT 1", got["1.0.5"][2])
        self.assertIn("FLUTTER_EXIT 0", got["0.8.0"][2])
        self.assertEqual({v[0]["PREFLIGHT_TIER"] for v in got.values()}, {"full"})

    def test_process_killed_after_timeout(self):
        os.environ["FAKE_SLEEP"] = "5"
        old = RP.KILL_GRACE_MIN
        RP.KILL_GRACE_MIN = 0
        try:
            a = types.SimpleNamespace(test_src=None, kit=None, flutter=f"{sys.executable} {self.fake}",
                                      test="p46_preflight_test.dart", timeout=0.02, step="local", channel=None)
            row = {"label": "0.8.0", "worktree": str(self.sdks["0.8.0"]), "tier": "full", "log": str(self.d / "k.log"),
                   "env": {"PREFLIGHT_SEED": "s"}}
            res = RP.run_one(row, a, set())
        finally:
            RP.KILL_GRACE_MIN = old
            os.environ.pop("FAKE_SLEEP")
        self.assertEqual(res["exit"], 124)
        self.assertIn("FLUTTER_EXIT 124", (self.d / "k.log").read_text(encoding="utf-8"))

    def test_usage_errors(self):
        self.assertEqual(RP.main(self.argv("online")), 1)                          # online without channel
        self.assertEqual(RP.main(self.argv("local", None, "--timeout", "0")), 1)
        a = self.argv("local")
        a[a.index("--full-sdk") + 1] = "9.9.9"
        self.assertEqual(RP.main(a), 1)

    def test_dry_run(self):
        buf = io.StringIO()
        old = sys.stdout
        sys.stdout = buf
        try:
            self.assertEqual(RP.main(self.argv("online", "dev", "--dry-run")), 0)
        finally:
            sys.stdout = old
        res = json.loads(buf.getvalue().strip().splitlines()[-1])
        self.assertEqual([p["tier"] for p in res["plan"]], ["catalog", "catalog", "sample"])
        self.assertFalse((self.d / "logs").exists())


def main():
    if "--make-vectors" in sys.argv:
        make_vectors()
        print("vectors written")
        return 0
    if "-k" in sys.argv and "quick" in sys.argv:
        os.environ["SPEEDUP_QUICK"] = "1"
    suite = unittest.defaultTestLoader.loadTestsFromModule(sys.modules[__name__])
    res = unittest.TextTestRunner(verbosity=2, stream=sys.stderr).run(suite)
    failed = [str(t[0]) for t in res.failures + res.errors]
    total = res.testsRun
    print(json.dumps({"passed": total - len(failed) - len(res.skipped), "skipped": len(res.skipped), "total": total,
                      "failed": failed}))
    return 0 if res.wasSuccessful() else 1


if __name__ == "__main__":
    sys.exit(main())
