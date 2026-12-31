#!/usr/bin/env python3
"""خادم تنزيل بسيط يدعم الاستئناف (HTTP Range) لعرض حزمة التفكيك على الجوال."""
import html
import os
import re
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlparse

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "downloads")


def human(n: int) -> str:
    for unit in ("B", "KB", "MB", "GB"):
        if n < 1024 or unit == "GB":
            return f"{n:.0f} {unit}" if unit == "B" else f"{n:.1f} {unit}"
        n /= 1024
    return f"{n:.1f} GB"


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self) -> None:
        path = unquote(urlparse(self.path).path).lstrip("/")
        full = os.path.normpath(os.path.join(ROOT, path))
        if not full.startswith(ROOT):
            return self.send_error(403)
        if os.path.isdir(full):
            return self._index()
        if not os.path.isfile(full):
            return self.send_error(404)
        self._send_file(full)

    def do_HEAD(self) -> None:
        path = unquote(urlparse(self.path).path).lstrip("/")
        full = os.path.normpath(os.path.join(ROOT, path))
        if not os.path.isfile(full):
            return self.send_error(404)
        size = os.path.getsize(full)
        self.send_response(200)
        self.send_header("Content-Type", "application/zip")
        self.send_header("Content-Length", str(size))
        self.send_header("Accept-Ranges", "bytes")
        self.end_headers()

    def _index(self) -> None:
        rows = []
        for name in sorted(os.listdir(ROOT)):
            p = os.path.join(ROOT, name)
            if os.path.isfile(p):
                rows.append(
                    f'<li><a href="/{html.escape(name)}">{html.escape(name)}</a>'
                    f' <span>{human(os.path.getsize(p))}</span></li>'
                )
        body = (
            "<!doctype html><html lang=ar dir=rtl><meta charset=utf-8>"
            "<meta name=viewport content='width=device-width,initial-scale=1'>"
            "<title>تنزيل حزمة Kiyo المفكوكة</title>"
            "<style>body{font-family:system-ui;background:#111;color:#eee;padding:24px;line-height:1.7}"
            "a{color:#f5a623}li{margin:12px 0}span{color:#8a8a8a;font-size:13px}"
            "code{background:#222;padding:2px 6px;border-radius:4px;word-break:break-all}</style>"
            "<h3>حزمة التفكيك — Kiyo 1.2.8.2</h3><ul>" + "".join(rows) + "</ul>"
            "<p>بصمة التحقق (SHA-256) موجودة في <code>SHA256SUMS.txt</code>.</p></html>"
        ).encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _send_file(self, full: str) -> None:
        size = os.path.getsize(full)
        start, end = 0, size - 1
        status = 200
        rng = self.headers.get("Range")
        if rng:
            m = re.match(r"bytes=(\d*)-(\d*)", rng)
            if m:
                if m.group(1):
                    start = int(m.group(1))
                    end = int(m.group(2)) if m.group(2) else size - 1
                elif m.group(2):
                    start = max(0, size - int(m.group(2)))
                status = 206
        length = max(0, end - start + 1)
        self.send_response(status)
        self.send_header("Content-Type", "application/zip")
        self.send_header("Content-Disposition", f'attachment; filename="{os.path.basename(full)}"')
        self.send_header("Content-Length", str(length))
        self.send_header("Accept-Ranges", "bytes")
        if status == 206:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.end_headers()
        with open(full, "rb") as fh:
            fh.seek(start)
            remaining = length
            while remaining > 0:
                chunk = fh.read(min(1 << 20, remaining))
                if not chunk:
                    break
                try:
                    self.wfile.write(chunk)
                except (BrokenPipeError, ConnectionResetError):
                    return
                remaining -= len(chunk)

    def log_message(self, fmt: str, *args) -> None:
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "12001"))
    print(f"serving {ROOT} on :{port}", flush=True)
    ThreadingHTTPServer(("0.0.0.0", port), Handler).serve_forever()
