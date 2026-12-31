#!/usr/bin/env python3
"""فحص ثبات مشروع الأندرويد قبل البناء: XML، مراجع R.*، الحِزَم، الـManifest.

لا يحتاج Android SDK — يكشف معظم أخطاء "unresolved reference" مبكراً.
    python3 android-native/tools/check_project.py
"""
from __future__ import annotations

import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "app" / "src" / "main"
RES = APP / "res"
JAVA = APP / "java"
errors: list[str] = []
warn: list[str] = []

ANDROID_NS = "{http://schemas.android.com/apk/res/android}"


def res_index() -> dict[str, set[str]]:
    keys = ("id", "layout", "string", "drawable", "color", "style", "dimen",
            "menu", "mipmap", "xml", "integer", "bool", "array")
    index: dict[str, set[str]] = {k: set() for k in keys}
    for p in RES.rglob("*"):
        if not p.is_file():
            continue
        folder = p.parent.name.split("-")[0]
        stem = p.stem
        if folder == "layout":
            index["layout"].add(stem)
        elif folder == "menu":
            index["menu"].add(stem)
        elif folder == "mipmap":
            index["mipmap"].add(stem)
        elif folder == "xml":
            index["xml"].add(stem)
        elif folder == "drawable":
            index["drawable"].add(stem)
        elif folder.startswith("values") and p.suffix == ".xml":
            try:
                tree = ET.parse(p)
            except ET.ParseError as e:
                errors.append(f"XML غير صالح: {p.relative_to(ROOT)} — {e}")
                continue
            for el in tree.getroot():
                name = el.get("name")
                if not name:
                    continue
                tag = el.tag
                if tag == "string":
                    index["string"].add(name)
                elif tag == "color":
                    index["color"].add(name)
                elif tag == "style":
                    index["style"].add(name)
                elif tag == "dimen":
                    index["dimen"].add(name)
                elif tag == "integer":
                    index["integer"].add(name)
                elif tag == "bool":
                    index["bool"].add(name)
                elif tag.endswith("array"):
                    index["array"].add(name)
    return index


def collect_ids(index: dict[str, set[str]]) -> None:
    for p in list(RES.rglob("layout/*.xml")) + list(RES.rglob("menu/*.xml")):
        try:
            root = ET.parse(p).getroot()
        except ET.ParseError as e:
            errors.append(f"XML غير صالح: {p.relative_to(ROOT)} — {e}")
            continue
        for el in root.iter():
            rid = el.get(ANDROID_NS + "id")
            if rid and rid.startswith("@+id/"):
                index["id"].add(rid[5:])


def check_resource_refs(index: dict[str, set[str]]) -> None:
    ref_re = re.compile(r"@(string|color|drawable|style|dimen|layout|menu|mipmap|xml|integer|bool)/([\w.]+)")
    for p in RES.rglob("*.xml"):
        try:
            text = p.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        for kind, name in ref_re.findall(text):
            if name not in index.get(kind, set()):
                errors.append(f"{p.relative_to(ROOT)}: @{kind}/{name} غير موجود")


def check_java(index: dict[str, set[str]]) -> None:
    files = sorted(JAVA.rglob("*.java"))
    classes: dict[str, Path] = {}
    packages: set[str] = set()

    for p in files:
        src = p.read_text(encoding="utf-8")
        m = re.search(r"^package\s+([\w.]+);", src, re.M)
        if not m:
            errors.append(f"{p.relative_to(ROOT)}: لا يوجد package")
            continue
        pkg = m.group(1)
        packages.add(pkg)
        expected = str(p.parent.relative_to(JAVA)).replace("/", ".")
        if pkg != expected:
            errors.append(f"{p.relative_to(ROOT)}: package {pkg} لا يطابق المجلد {expected}")
        classes[f"{pkg}.{p.stem}"] = p

    for p in files:
        src = p.read_text(encoding="utf-8")
        for kind, name in re.findall(r"\bR\.(\w+)\.(\w+)", src):
            bucket = index.get(kind)
            if bucket is None:
                warn.append(f"{p.name}: R.{kind} نوع غير معروف للفاحص")
            elif name not in bucket:
                errors.append(f"{p.relative_to(ROOT)}: R.{kind}.{name} غير موجود")
        for imp in re.findall(r"^import\s+(com\.kiyo\.mobile[\w.]*);", src, re.M):
            if imp in classes:
                continue
            if imp.rsplit(".", 1)[0] in packages:
                continue
            if any(c.startswith(imp + ".") for c in classes):
                continue
            if imp == "com.kiyo.mobile.BuildConfig":
                continue
            errors.append(f"{p.relative_to(ROOT)}: import {imp} غير موجود")

    manifest = (APP / "AndroidManifest.xml").read_text(encoding="utf-8")
    for cls in re.findall(r'android:name="\.([\w.]+)"', manifest) + \
            re.findall(r'android:name="(com\.kiyo\.mobile[\w.]*)"', manifest):
        full = cls if cls.startswith("com.kiyo.mobile") else "com.kiyo.mobile." + cls
        if full not in classes:
            errors.append(f"AndroidManifest: الصنف {full} غير موجود")


def check_manifest_theme(index: dict[str, set[str]]) -> None:
    manifest = (APP / "AndroidManifest.xml").read_text(encoding="utf-8")
    for theme in re.findall(r'android:theme="@style/(\w+)"', manifest):
        if theme not in index["style"]:
            errors.append(f"AndroidManifest: @style/{theme} غير موجود")
    for icon in re.findall(r'android:icon="@mipmap/(\w+)"', manifest):
        if icon not in index["mipmap"]:
            errors.append(f"AndroidManifest: @mipmap/{icon} غير موجود")


def main() -> int:
    index = res_index()
    collect_ids(index)
    check_resource_refs(index)
    check_java(index)
    check_manifest_theme(index)
    java_count = len(list(JAVA.rglob("*.java")))
    layout_count = len(list(RES.glob("layout/*.xml")))
    print(f"Java: {java_count} ملف | Layouts: {layout_count} | موارد مفهرسة: {sum(len(v) for v in index.values())}")
    for w in warn:
        print(f"  تحذير: {w}")
    for e in errors:
        print(f"  خطأ: {e}")
    print("النتيجة:", "سليم" if not errors else f"{len(errors)} خطأ")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
