"""Measure the full AF clip on a private Chrome instance, at fixed CPU throttles."""
import argparse
import json
from pathlib import Path
import platform
from playwright.sync_api import sync_playwright

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:8964/")
    parser.add_argument("--modes", nargs="+", default=["layers", "r2"])
    parser.add_argument("--rates", nargs="+", type=int, default=[1,4,6])
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    measurements = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        version = browser.version
        for mode in args.modes:
            page = browser.new_page()
            page.goto(args.base.rstrip("/") + "/af-player.html?model=" + mode)
            page.wait_for_function("window.afReview", timeout=120_000)
            session = page.context.new_cdp_session(page)
            for rate in args.rates:
                session.send("Emulation.setCPUThrottlingRate", {"rate":rate})
                result = page.evaluate("""async () => {
                    const {benchmark}=await import('./round3/benchmark.mjs');
                    return benchmark(window.afReview);
                }""")
                measurements.append({"variant":mode,"cpuRate":rate,**result})
                print(mode,rate,result["submit"]["frameMs"],flush=True)
            page.close()
        browser.close()
    args.out.parent.mkdir(exist_ok=True,parents=True)
    args.out.write_text(json.dumps({"browser":version,"os":platform.platform(),
        "units":"milliseconds","measurements":measurements},indent=2)+"\n",encoding="utf-8")

if __name__ == "__main__":
    main()
