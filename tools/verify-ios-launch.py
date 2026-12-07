"""Check fAInance's scene lifecycle in the source and in the final signed IPA."""
from pathlib import Path
import plistlib
import sys
import xml.etree.ElementTree as ET
import zipfile


def check(condition, message):
    if not condition:
        raise ValueError(message)


def verify(info, delegate):
    scene = info.get("UIApplicationSceneManifest", {})
    check(scene.get("UIApplicationSupportsMultipleScenes") is False, "Missing single-window scene manifest")
    configurations = scene.get("UISceneConfigurations", {}).get("UIWindowSceneSessionRoleApplication", [])
    check(len(configurations) == 1, "Missing or ambiguous window scene")
    config = configurations[0]
    check(config.get("UISceneDelegateClassName") == delegate, "Incorrect scene delegate")
    check(config.get("UISceneStoryboardFile") == "Main", "Missing Capacitor storyboard")
    check("UIMainStoryboardFile" not in info, "Legacy storyboard entry point")
    check(info.get("UILaunchStoryboardName") == "LaunchScreen", "Missing launch screen")


def check_source(root):
    app = root / "ios/App/App"
    verify(plistlib.loads((app / "Info.plist").read_bytes()), "$(PRODUCT_MODULE_NAME).SceneDelegate")
    swift = (app / "AppDelegate.swift").read_text(encoding="utf-8")
    for required in ("class SceneDelegate: UIResponder, UIWindowSceneDelegate", "connectionOptions.urlContexts",
                     "connectionOptions.userActivities", "openURLContexts contexts:", "continue userActivity:",
                     "configureFirebaseIfNeeded()", "ApplicationDelegateProxy.shared.application"):
        check(required in swift, "Missing launch handler: " + required)
    storyboard = ET.parse(app / "Base.lproj/Main.storyboard").getroot()
    controller = storyboard.find(".//viewController[@id='%s']" % storyboard.attrib["initialViewController"])
    check(controller is not None and controller.get("customClass") == "FainanceAnalyticsViewController",
          "Custom Capacitor view controller missing")
    project = (app.parent / "App.xcodeproj/project.pbxproj").read_text(encoding="utf-8")
    check("AppDelegate.swift in Sources" in project and "IPHONEOS_DEPLOYMENT_TARGET = 14.0;" not in project,
          "Invalid application target or widget deployment target")


def check_ipa(path):
    with zipfile.ZipFile(path) as archive:
        roots = [n for n in archive.namelist() if n.startswith("Payload/") and n.endswith(".app/Info.plist") and n.count("/") == 2]
        check(len(roots) == 1, "Expected one app")
        root = roots[0][:-len("Info.plist")]
        info = plistlib.loads(archive.read(roots[0]))
        check(info["CFBundleIdentifier"] == "it.fainanceapp.app", "Unexpected bundle")
        verify(info, "App.SceneDelegate")
        for story in ("Main", "LaunchScreen"):
            check(any(n.startswith(root) and ("/" + story + ".storyboardc/") in n and ".appex/" not in n
                      for n in archive.namelist()), "Missing compiled storyboard: " + story)
        check(b"SceneDelegate" in archive.read(root + info["CFBundleExecutable"]), "Scene delegate missing in binary")


if __name__ == "__main__":
    check_source(Path(__file__).resolve().parents[1])
    if len(sys.argv) == 2:
        check_ipa(sys.argv[1])
    print("IOS_LAUNCH_CONFIGURATION_VERIFIED")
