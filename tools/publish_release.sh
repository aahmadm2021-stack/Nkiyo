#!/usr/bin/env bash
# نشر حزم Kiyo كمرفقات Release في مستودع GitHub.
#
#   GH_PAT=ghp_xxx ./tools/publish_release.sh [owner/repo]
#
# لماذا Release وليس ملفات في الشجرة؟
#   GitHub يرفض أي ملف يتجاوز 100 ميجابايت في الشجرة، أما مرفقات الـRelease فحدّها 2 جيجابايت.
set -euo pipefail

REPO="${1:-aahmadm2021-stack/Nkiyo}"
TAG="${TAG:-v1.0.0-data}"
NAME="${NAME:-حزم Kiyo المفكوكة — 138 م.ب و66.8 م.ب}"
DIR="${DIR:-downloads}"
DOCS="${DOCS:-.}"
API="https://api.github.com"

: "${GH_PAT:?ضع رمز وصول بصلاحية repo في GH_PAT}"

auth=(-H "Authorization: Bearer ${GH_PAT}" -H "Accept: application/vnd.github+json")

files=("${DIR}/kiyo-decompiled.zip" "${DIR}/kiyo-android-backend.zip")
for f in "${files[@]}"; do
  [ -f "$f" ] || { echo "مفقود: $f" >&2; exit 1; }
  printf '%s  %s\n' "$(sha256sum "$f" | cut -d' ' -f1)" "$(basename "$f")"
done

body=$(printf 'شجرة تطبيق Kiyo 1.2.8.2 المفكوكة.\n\n| الملف | الحجم |\n|---|---|\n| kiyo-decompiled.zip | 138 م.ب (470 م.ب بعد الفك، 70,576 ملفاً) |\n| kiyo-android-backend.zip | 66.8 م.ب (187 م.ب بعد الفك، 27,628 ملفاً) |\n\nبصمات SHA-256 في SHA256SUMS.txt داخل المستودع.')

payload=$(python3 - "$TAG" "$NAME" "$body" <<'PY'
import json, sys
tag, name, body = sys.argv[1:4]
print(json.dumps({"tag_name": tag, "name": name, "body": body, "draft": False, "prerelease": False}, ensure_ascii=False))
PY
)

echo "→ إنشاء الإصدار ${TAG} في ${REPO}"
resp=$(curl -sS -X POST "${auth[@]}" "${API}/repos/${REPO}/releases" -d "$payload")
upload_url=$(printf '%s' "$resp" | python3 -c "import json,sys;print(json.load(sys.stdin).get('upload_url',''))")
if [ -z "$upload_url" ]; then
  printf '%s\n' "$resp" | head -20
  echo "فشل إنشاء الإصدار (تحقّق من صلاحية الرمز: repo / contents:write)" >&2
  exit 1
fi
upload_url="${upload_url%%\{*}"

for f in "${files[@]}"; do
  name=$(basename "$f")
  size=$(stat -c%s "$f")
  echo "→ رفع ${name} ($(numfmt --to=iec "$size"))"
  code=$(curl -sS -o /tmp/asset.json -w '%{http_code}' -X POST \
    -H "Authorization: Bearer ${GH_PAT}" \
    -H "Content-Type: application/zip" \
    -H "Content-Length: ${size}" \
    --data-binary "@${f}" \
    "${upload_url}?name=${name}")
  if [ "$code" != "201" ]; then
    echo "فشل الرفع (${code}):" >&2
    head -20 /tmp/asset.json >&2
    exit 1
  fi
  python3 - /tmp/asset.json <<'PY'
import json, sys
d = json.load(open(sys.argv[1]))
print('   تم: %s (%s بايت)' % (d.get('name'), d.get('size')))
PY
done

echo "→ رفع README و SHA256SUMS إلى الشجرة"
for name in README.md SHA256SUMS.txt; do
  path="${DOCS}/${name}"
  [ -f "$path" ] || { echo "   تخطّي ${name} (غير موجود في ${DOCS})"; continue; }
  sha=$(curl -sS "${auth[@]}" "${API}/repos/${REPO}/contents/${name}" \
        | python3 -c "import json,sys;print(json.load(sys.stdin).get('sha','') or '')")
  python3 - "$name" "$path" "$sha" > /tmp/put.json <<'PYEOF'
import base64, json, sys
name, path, sha = sys.argv[1:4]
body = {"message": "Add %s" % name, "content": base64.b64encode(open(path, 'rb').read()).decode()}
if sha:
    body["sha"] = sha
print(json.dumps(body))
PYEOF
  code=$(curl -sS -o /tmp/put.out -w '%{http_code}' -X PUT "${auth[@]}" \
         "${API}/repos/${REPO}/contents/${name}" -d @/tmp/put.json)
  echo "   ${name}: HTTP ${code}"
  [ "$code" = "200" ] || [ "$code" = "201" ] || head -5 /tmp/put.out
done

echo "تم. الصفحة: https://github.com/${REPO}/releases/tag/${TAG}"
