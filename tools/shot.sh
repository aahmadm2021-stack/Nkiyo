#!/bin/bash
# لقطة شاشة حقيقية عبر Chromium بلا واجهة (بديل موثوق عن أداة المتصفح)
url="$1"; out="$2"; w="${3:-428}"; h="${4:-862}"
prof="$(mktemp -d)"
chromium --headless --no-sandbox --disable-gpu --hide-scrollbars \
  --user-data-dir="$prof" --disk-cache-size=1 \
  --window-size="$w,$h" --virtual-time-budget=6000 \
  --screenshot="$out" "$url" >/dev/null 2>&1
rm -rf "$prof"
echo "$out"
