"""Run a cold launch and a relaunch in fresh, disposable iOS simulators."""
import json
import os
import plistlib
import re
import subprocess
import tempfile
import time
from pathlib import Path


def sim(*args, check=True):
    cmd = ["xcrun", "simctl", *args]
    result = subprocess.run(cmd, check=check, stdout=subprocess.PIPE, text=True, timeout=240)
    return result.stdout.strip()


def smoke(app, family, runtime, model):
    identifier = sim("create", "fAInance Launch " + family, model, runtime)
    if not re.fullmatch(r"[0-9A-Fa-f-]{36}", identifier):
        raise RuntimeError("Missing simulator identifier")
    try:
        sim("bootstatus", identifier, "-b")
        sim("install", identifier, str(app))
        bundle = "it.fainanceapp.app"
        for attempt in ("cold", "restart"):
            launch = sim("launch", identifier, bundle)
            pid = int(launch.rsplit(":", 1)[1].strip())
            for delay in (2, 5, 8):
                time.sleep(delay)
                try:
                    os.kill(pid, 0)
                except ProcessLookupError:
                    raise RuntimeError(f"Launch failed on {family} ({attempt}): app exited") from None
            sim("io", identifier, "screenshot", f"ios-launch-{family}-{attempt}.png")
            sim("terminate", identifier, bundle)
            print(f"LAUNCH_OK {family} {runtime} {attempt} 15s", flush=True)
        return dict(family=family, runtime=runtime, model=model, cold=True, restart=True, secondsPerLaunch=15)
    finally:
        sim("shutdown", identifier, check=False)
        sim("delete", identifier, check=False)


def runtime_version(identifier):
    # Xcode can append device-specific suffixes after the runtime version.
    component = identifier.split(".iOS-")[1]
    parts = re.match(r"^\d+(?:-\d+)*", component).group()
    return tuple(map(int, parts.split("-"))), parts == component


def main():
    devices = json.loads(sim("list", "devices", "available", "-j"))["devices"]
    targets = []
    for family in ("iPhone", "iPad"):
        candidates = [(runtime, model["deviceTypeIdentifier"]) for runtime, models in devices.items()
                      if ".iOS-27-" in runtime for model in models if model["name"].startswith(family)]
        if not candidates:
            raise RuntimeError(f"Missing iOS 27 simulator for {family}")
        runtime, model = max(candidates, key=lambda x: runtime_version(x[0]))
        targets.append((family, runtime, model))

    with tempfile.TemporaryDirectory(prefix="fainance-sim-") as folder:
        subprocess.run(["xcodebuild", "-quiet", "-project", os.environ["XCODE_PROJECT"],
                        "-scheme", os.environ["XCODE_SCHEME"], "-configuration", "Release",
                        "-destination", "generic/platform=iOS Simulator", "-sdk", "iphonesimulator",
                        "-derivedDataPath", folder, "ONLY_ACTIVE_ARCH=YES", "ARCHS=arm64",
                        "CODE_SIGNING_ALLOWED=NO", "build"], check=True)
        app = Path(folder) / "Build/Products/Release-iphonesimulator/App.app"
        info = plistlib.loads((app / "Info.plist").read_bytes())
        if info["CFBundleIdentifier"] != "it.fainanceapp.app" or info["CFBundleVersion"] != os.environ["IOS_BUILD_NUMBER"]:
            raise RuntimeError("Unexpected simulator bundle")
        report = dict(build=info["CFBundleVersion"], version=info["CFBundleShortVersionString"],
                      commit=os.environ["FAINANCE_EXPECTED_COMMIT"], tests=[smoke(app, *t) for t in targets])
        Path("ios-launch-smoke.json").write_text(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
