#!/bin/bash
# يطبع DOM بعد التشغيل (لقياس الأنماط الفعلية بلا واجهة)
url="$1"
prof="$(mktemp -d)"
chromium --headless --no-sandbox --disable-gpu --window-size=428,862 \
  --user-data-dir="$prof" --disk-cache-size=1 \
  --virtual-time-budget=6000 --dump-dom "$url" 2>/dev/null
rm -rf "$prof"
