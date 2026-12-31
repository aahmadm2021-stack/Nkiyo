#!/usr/bin/env python3
"""يستخرج، لكل نقطة نهاية، أسماء البارامترات الفعلية من مواقع الاستدعاء.

الطريقة: عند كل `UriProvider.sym()` نحدّد جسم الدالة المحيطة ثم نجمع:
  - كل `put("key"` / `putUrl("key"` داخل الجسم  → بارامترات الطلب
  - الطريقة المستخدمة (doPostRequest → POST، getRequest → GET)
المخرجات: backend/params.json
"""
from __future__ import annotations

import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "android" / "java" / "sources"
CALL_RE = re.compile(r"UriProvider\.(\w+)\(\s*\)")
PUT_RE = re.compile(r'\.(?:put|putUrl|add)\(\s*"([A-Za-z_][\w]*)"\s*,')
FUNC_START = re.compile(r"^\s{4}(?:public|private|protected|static|final|\s)*[\w.<>\[\], ?]+\s+\w+\s*\(")


def body_bounds(lines: list[str], idx: int) -> tuple[int, int]:
    start = 0
    for j in range(idx, -1, -1):
        if FUNC_START.match(lines[j]) and lines[j].rstrip().endswith(("{", ")")) or \
                (FUNC_START.match(lines[j]) and "{" not in lines[j]):
            start = j
            break
    depth = 0
    seen = False
    for j in range(start, len(lines)):
        depth += lines[j].count("{") - lines[j].count("}")
        if "{" in lines[j]:
            seen = True
        if seen and depth <= 0:
            return start, j
    return start, min(len(lines) - 1, idx + 80)


def main() -> None:
    result: dict[str, dict] = {}

    for path in SRC.rglob("*.java"):
        lines = path.read_text(encoding="utf-8", errors="replace").splitlines()
        for i, line in enumerate(lines):
            for m in CALL_RE.finditer(line):
                sym = m.group(1)
                lo, hi = body_bounds(lines, i)
                chunk = lines[lo:hi + 1]
                params = [p for p in dict.fromkeys(x.group(1) for ln in chunk for x in PUT_RE.finditer(ln))
                          if not p.startswith(("android", "http"))]
                method = ""
                text = "\n".join(chunk)
                if "doPostRequest" in text:
                    method = "POST"
                elif "getRequest" in text:
                    method = "GET"
                entry = result.setdefault(sym, {"params": [], "methods": set()})
                entry["params"] = list(dict.fromkeys(entry["params"] + params))
                if method:
                    entry["methods"].add(method)

    out = {k: {"methods": sorted(v["methods"]), "params": v["params"]} for k, v in result.items()}
    dst = ROOT / "backend" / "params.json"
    dst.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")

    endpoints = json.loads((ROOT / "backend" / "endpoints.json").read_text(encoding="utf-8"))["endpoints"]
    for ep in endpoints:
        info = out.get(ep["javaSymbol"], {})
        ep["params"] = info.get("params", [])
        if info.get("methods"):
            ep["method"] = "/".join(info["methods"])
    (ROOT / "backend" / "endpoints.json").write_text(
        json.dumps({"app": "com.kiyo.mobile 1.2.8.2", "count": len(endpoints), "endpoints": endpoints},
                   ensure_ascii=False, indent=1), encoding="utf-8")

    with_params = sum(1 for e in endpoints if e.get("params"))
    print(f"symbols: {len(out)}, endpoints with params: {with_params}/{len(endpoints)}")
    for sym in ("loginBySmsCode", "getUserByV3", "sendGift", "getRoomList", "getHomeBanner"):
        if sym in out:
            print(sym, out[sym])


if __name__ == "__main__":
    main()
