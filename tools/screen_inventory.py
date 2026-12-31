#!/usr/bin/env python3
"""جرد الشاشات: كل تخطيط مستخدم فعلاً + الأصناف التي تستخدمه + نوعه ودوره.

الطريقة: فهرس عكسي R.layout.X ← الأصناف. الأدوار من AndroidManifest.
    python3 tools/screen_inventory.py
"""
from __future__ import annotations

import json
import re
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "android" / "java" / "sources"
RES = ROOT / "android" / "apktool" / "res"
MANIFEST = ROOT / "android" / "apktool" / "AndroidManifest.xml"
OUT = ROOT / "app" / "data" / "screens.json"
AND = "{http://schemas.android.com/apk/res/android}"

LAYOUT_REF = re.compile(r"R\.layout\.(\w+)")
PKG = re.compile(r"^package\s+([\w.]+);", re.M)
SUPER = re.compile(r"class\s+(\w+)[^{;]*?extends\s+([\w.]+)", re.S)


def manifest_roles() -> dict[str, str]:
    if not MANIFEST.exists():
        return {}
    root = ET.parse(MANIFEST).getroot()
    app = root.find("application")
    out: dict[str, str] = {}
    if app is None:
        return out
    for act in app.findall("activity"):
        name = (act.get(AND + "name") or "").split(".")[-1]
        if not name:
            continue
        if act.findall("intent-filter"):
            out[name] = "شاشة الانطلاق"
        elif "Dialog" in name:
            out[name] = "حوار"
        else:
            out[name] = "شاشة"
    return out


def classify_layout(name: str) -> str:
    if name.startswith("activity"):
        return "activity"
    if name.startswith("fragment"):
        return "fragment"
    if name.startswith(("dialog", "popup", "window", "sheet")):
        return "dialog"
    if name.startswith(("item_", "layout_", "view_", "widget_")):
        return "component"
    return "other"


def main() -> None:
    roles = manifest_roles()
    users: dict[str, list[dict]] = defaultdict(list)
    for p in sorted(SRC.rglob("*.java")):
        code = p.read_text(encoding="utf-8", errors="replace")
        refs = set(LAYOUT_REF.findall(code))
        if not refs:
            continue
        m = SUPER.search(code)
        cls = m.group(1) if m else p.stem
        sup = m.group(2).split(".")[-1] if m else ""
        pkg = PKG.search(code)
        fq = f"{pkg.group(1)}.{cls}" if pkg else cls
        kind = ("activity" if "Activity" in sup or "Activity" in cls
                else "dialog" if "Dialog" in sup or "Dialog" in cls
                else "fragment" if "Fragment" in sup
                else "other")
        for r in refs:
            users[r].append({"class": fq, "kind": kind, "file": str(p.relative_to(SRC))})

    existing = {p.stem for p in (RES / "layout").glob("*.xml")}
    screens = []
    for name in sorted(existing):
        kind = classify_layout(name)
        us = users.get(name, [])
        if kind in ("component", "other") and not us:
            continue
        kinds = {u["kind"] for u in us}
        role = "—"
        for u in us:
            r = roles.get(u["class"].split(".")[-1])
            if r:
                role = r
                break
        if role == "—" and kind == "dialog":
            role = "حوار"
        screens.append({
            "layout": name,
            "type": kind,
            "role": role,
            "users": us[:4],
            "userCount": len(us),
            "rendered": (ROOT / "app" / "data" / "layouts" / f"{name}.json").exists(),
        })

    order = {"activity": 0, "fragment": 1, "dialog": 2, "component": 3, "other": 4}
    screens.sort(key=lambda s: (order[s["type"]], s["layout"]))
    for i, s in enumerate(screens, 1):
        s["index"] = i

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({
        "total": len(screens),
        "byType": dict(Counter(s["type"] for s in screens)),
        "rendered": sum(1 for s in screens if s["rendered"]),
        "screens": screens,
    }, ensure_ascii=False, indent=1), encoding="utf-8")

    print(f"شاشات/مكوّنات: {len(screens)}")
    for k, v in Counter(s["type"] for s in screens).most_common():
        print(f"  {k}: {v}")
    print(f"قابلة للعرض: {sum(1 for s in screens if s['rendered'])}")
    print(f"كُتب: {OUT}")


if __name__ == "__main__":
    main()
