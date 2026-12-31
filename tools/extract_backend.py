#!/usr/bin/env python3
"""يستخرج عقد الخادم الخلفي (base URLs + endpoints + بارامترات) من الشجرة المفكوكة.

المصادر:
  1) android/java/sources/**/*.java   — استدعاءات UriConfig.<HOST>.concat("path")
  2) retrofit interfaces               — @yi.f("path") = GET، @yi.o("path") = POST
  3) android/apktool/AndroidManifest.xml — المضيفون/الـproviders
المخرجات: backend/endpoints.json, backend/endpoints.csv, backend/ENDPOINTS.md, backend/openapi.yaml
"""
from __future__ import annotations

import csv
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "android" / "java" / "sources"
OUT = ROOT / "backend"

HOST_CONST = {
    "JAVA_WEB_URL": ("api", "https://api.kiyolive.com/"),
    "JAVA_WEB_RELEASE_MAIN_URL": ("api", "https://api.kiyolive.com/"),
    "JAVA_WEB_CDN_URL": ("cdn", "https://res.kiyolive.com/"),
    "JAVA_WEB_CDN_RELEASE_MAIN_URL": ("cdn", "https://res.kiyolive.com/"),
    "JAVA_WEB_GAME_URL": ("game", "https://kiyo.game.wooyavip.com/"),
    "LODO_SERVER_URL": ("lodo", "https://game-res.kiyolive.com/kiyo"),
    "IM_URL": ("im", "wss://im.kiyolive.com/"),
    "IM_RELEASE_MAIN_URL": ("im", "wss://im.kiyolive.com/"),
}

CONCAT_RE = re.compile(r'UriConfig\.([A-Z_]+)\s*\.concat\("([^"]*)"\)')
GET_RE = re.compile(r'@yi\.f\("([^"]+)"\)')
POST_RE = re.compile(r'@yi\.o\("([^"]+)"\)')
PARAM_RE = re.compile(r'@yi\.(u|d|j|y)\s+[^,)]*?\b(\w+)\s*[,)]')
FUNC_RE = re.compile(r'(?:public|private|protected)\s+static\s+(?:final\s+)?java\.lang\.String\s+(\w+)\s*\(')


def iter_java():
    for p in SRC.rglob("*.java"):
        yield p, p.read_text(encoding="utf-8", errors="replace").splitlines()


def enclosing_symbol(lines: list[str], idx: int, default: str) -> str:
    for j in range(idx, max(-1, idx - 40), -1):
        m = FUNC_RE.search(lines[j])
        if m:
            return m.group(1)
    return default


def main() -> None:
    rows: dict[tuple[str, str, str], dict] = {}

    # دعوات الاتصال تحدّد الطريقة الحقيقية: doPostRequest / getRequest
    sym_method: dict[str, set[str]] = defaultdict(set)
    var_re = re.compile(r"(\w+)\s*=\s*UriProvider\.(\w+)\(\s*\)")
    for _p, lines in iter_java():
        text = "\n".join(lines)
        local: dict[str, str] = {}
        for m in var_re.finditer(text):
            local.setdefault(m.group(1), m.group(2))
        for line in lines:
            for m in re.finditer(r"UriProvider\.(\w+)\(", line):
                if "doPostRequest" in line:
                    sym_method[m.group(1)].add("POST")
                elif "getRequest" in line:
                    sym_method[m.group(1)].add("GET")
        for var, sym in local.items():
            if re.search(rf"doPostRequest\(\s*{re.escape(var)}\s*[,)]", text):
                sym_method[sym].add("POST")
            if re.search(rf"getRequest\(\s*{re.escape(var)}\s*[,)]", text):
                sym_method[sym].add("GET")

    def add(svc: str, method: str, path: str, **extra) -> None:
        key = (svc, path)
        row = rows.get(key)
        if row is None:
            rows[key] = {
                "service": svc,
                "path": path,
                "baseUrl": HOST_CONST.get(svc, ("", ""))[1],
                "methods": set(),
                "sources": [],
                **extra,
            }
            row = rows[key]
        row["methods"].add(method)
        row["sources"].append(extra.get("source", ""))
        for k, v in extra.items():
            if k != "source" and v and not row.get(k):
                row[k] = v

    for p, lines in iter_java():
        rel = str(p.relative_to(SRC))
        for i, line in enumerate(lines):
            for m in CONCAT_RE.finditer(line):
                const, path = m.group(1), m.group(2)
                if const not in HOST_CONST or not path:
                    continue
                sym = enclosing_symbol(lines, i, p.stem)
                add(const, "GET|POST", "/" + path.lstrip("/"),
                    javaSymbol=sym, source=f"{rel}:{i + 1}")
            for m in GET_RE.finditer(line):
                add("JAVA_WEB_URL", "GET", "/" + m.group(1).lstrip("/"), source=f"{rel}:{i + 1}")
            for m in POST_RE.finditer(line):
                add("JAVA_WEB_URL", "POST", "/" + m.group(1).lstrip("/"), source=f"{rel}:{i + 1}")

    endpoints = []
    for n, row in enumerate(sorted(rows.values(), key=lambda r: (r["service"], r["path"])), 1):
        resolved = sym_method.get(row.get("javaSymbol", ""), set())
        row["method"] = "/".join(sorted(resolved)) if resolved else "GET|POST"
        row["methods"] = sorted(row["methods"])
        path = row["path"]
        row["id"] = f"EP-{n:03d}"
        row["module"] = next((s for s in path.split("/") if s), "root")
        row["sources"] = sorted(set(s for s in row["sources"] if s))
        if not row.get("javaSymbol"):
            row["javaSymbol"] = ""
        endpoints.append(row)

    OUT.mkdir(exist_ok=True)
    (OUT / "endpoints.json").write_text(
        json.dumps({"app": "com.kiyo.mobile 1.2.8.2", "count": len(endpoints), "endpoints": endpoints},
                   ensure_ascii=False, indent=1), encoding="utf-8")

    with (OUT / "endpoints.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["id", "service", "method", "path", "baseUrl", "javaSymbol", "module", "sources"])
        for r in endpoints:
            w.writerow([r["id"], r["service"], r["method"], r["path"], r["baseUrl"],
                        r["javaSymbol"], r["module"], "; ".join(r["sources"][:2])])

    by_module: dict[str, list[dict]] = defaultdict(list)
    for r in endpoints:
        by_module[r["module"]].append(r)

    md = ["# كتالوج نقاط النهاية (API) — مستخرج من الكود المفكوك", "",
          f"عدد النقاط: **{len(endpoints)}** — المصدر: `android/java/sources` (jadx 1.5.7) و`apktool`.",
          "", "| إجمالي | GET أو POST | WebSocket | CDN |", "|---|---|---|---|",
          f"| {len(endpoints)} | {sum(1 for r in endpoints if r['service'] != 'im')} | "
          f"{sum(1 for r in endpoints if r['service'] == 'im')} | "
          f"{sum(1 for r in endpoints if r['service'] == 'cdn')} |", ""]
    for mod in sorted(by_module, key=lambda m: (-len(by_module[m]), m)):
        md += [f"## {mod} ({len(by_module[mod])})", "",
               "| ID | الطريقة | المسار | الدالة في الكود | المصدر |", "|---|---|---|---|---|"]
        for r in by_module[mod]:
            src = r["sources"][0].replace("com/", "").replace(".java", "") if r["sources"] else ""
            md.append(f"| {r['id']} | {r['method']} | `{r['path']}` | `{r['javaSymbol']}` | {src} |")
        md.append("")
    (OUT / "ENDPOINTS.md").write_text("\n".join(md), encoding="utf-8")

    spec = {
        "openapi": "3.0.3",
        "info": {"title": "Kiyo Mobile API (مستخرج من APK 1.2.8.2)", "version": "1.2.8.2",
                 "description": "عقد الخادم كما يفهمه العميل: كل طلب POST/GET يمر عبر ParamsInterceptor "
                                "ويضيف `ed` (توقيع) و`t` (زمن) و`sn` (توقيع ثانٍ). راجع CRYPTO_AND_SIGNING.md."},
        "servers": [{"url": "https://api.kiyolive.com"}],
        "components": {
            "schemas": {
                "ApiEnvelope": {
                    "type": "object",
                    "properties": {
                        "code": {"type": "integer", "example": 0},
                        "message": {"type": "string"},
                        "data": {"type": "object", "nullable": True},
                    },
                }
            }
        },
        "paths": {},
    }
    for r in endpoints:
        if r["service"] == "im":
            continue
        methods = ["get", "post"] if r["method"] == "GET|POST" else [r["method"].lower()]
        for m in methods:
            spec["paths"].setdefault(r["path"], {})[m] = {
                "summary": r["javaSymbol"] or r["path"],
                "operationId": re.sub(r"\W", "_", f"{m}_{r['path']}").strip("_"),
                "tags": [r["module"]],
                "parameters": [
                    {"name": "t", "in": "query", "required": True, "schema": {"type": "string"},
                     "description": "timestamp (ms)"},
                    {"name": "sn", "in": "query", "required": True, "schema": {"type": "string"},
                     "description": "MD5(موثّق)[7:]"},
                ],
                "responses": {"200": {"description": "ApiEnvelope",
                                      "content": {"application/json": {"schema": {"$ref": "#/components/schemas/ApiEnvelope"}}}}},
            }
    (OUT / "openapi.yaml").write_text(_to_yaml(spec), encoding="utf-8")

    print(f"endpoints: {len(endpoints)}")
    print("modules:", Counter(r["module"] for r in endpoints).most_common(12))


def _to_yaml(obj, indent=0) -> str:
    """مُصدِّر YAML بسيط بلا اعتماديات خارجية."""
    pad = "  " * indent
    if isinstance(obj, dict):
        out = []
        for k, v in obj.items():
            key = json.dumps(k, ensure_ascii=False) if re.search(r"[/:_]", str(k)) else k
            if isinstance(v, (dict, list)) and v:
                out.append(f"{pad}{key}:")
                out.append(_to_yaml(v, indent + 1))
            else:
                out.append(f"{pad}{key}: {json.dumps(v, ensure_ascii=False)}")
        return "\n".join(out)
    if isinstance(obj, list):
        return "\n".join(f"{pad}- {json.dumps(v, ensure_ascii=False) if not isinstance(v, (dict, list)) else ''}".rstrip()
                         + ("\n" + _to_yaml(v, indent + 1) if isinstance(v, (dict, list)) else "") for v in obj)
    return f"{pad}{json.dumps(obj, ensure_ascii=False)}"


if __name__ == "__main__":
    main()
