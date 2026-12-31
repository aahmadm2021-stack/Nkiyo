"""يستخرج رسومات 9-patch من APK ويحوّلها إلى PNG عادي + مناطق التمدّد لاستخدامها في CSS.

    python3 tools/extract_ninepatch.py --apk /tmp/kiyo.apk --out app/assets/res \
        --name pretty_id_level_ --json app/data/ninepatch.json

AAPT يحوّل حدّ 9-patch إلى مقطع npTc ويمسح بكسلات الحدّ، وصيغة npTc تختلف بين إصدارات aapt،
لذلك تُشتقّ مناطق التمدّد من الصورة نفسها: أطول شريط أعمدة/أسطر متساوية البكسل داخل الصورة
هو الجزء القابل للتمدّد، وما قبله/بعده زوايا ثابتة تُبتر ولا تُمدّ.
"""

import argparse
import io
import json
import os
import zipfile

from PIL import Image


def uniform_runs(values, min_len=3):
    """أطول مقطع متّصل من القيم المتساوية، مع تجاهل المقاطع الأقصر من min_len."""
    best = None
    start = 0
    for i in range(1, len(values) + 1):
        if i == len(values) or values[i] != values[start]:
            if i - start >= min_len and (best is None or (i - start) > (best[1] - best[0])):
                best = (start, i)
            start = i
    return best


def derive_slice(img):
    """يعيد [top, right, bottom, left] من تحليل البكسلات، أو None."""
    img = img.convert('RGBA')
    w, h = img.size
    px = img.load()

    cols = [tuple(px[x, y] for y in range(h)) for x in range(w)]
    rows = [tuple(px[x, y] for x in range(w)) for y in range(h)]

    hr = uniform_runs(cols)
    vr = uniform_runs(rows)
    if not hr or not vr:
        return None
    return [vr[0], w - hr[1], h - vr[1], hr[0]]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--apk', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--name', required=True, help='بادئة اسم الملف داخل APK، مثل pretty_id_level_')
    ap.add_argument('--json', default='', help='ملف JSON ناتج (اختياري)')
    args = ap.parse_args()

    os.makedirs(args.out, exist_ok=True)
    report = []
    with zipfile.ZipFile(args.apk) as z:
        for entry in sorted(z.namelist()):
            base = os.path.basename(entry)
            if not (base.startswith(args.name) and base.endswith('.9.png')):
                continue
            img = Image.open(io.BytesIO(z.read(entry)))
            w, h = img.size
            inner = img.convert('RGBA').crop((1, 1, w - 1, h - 1))
            slice_ = derive_slice(inner)
            target = base.replace('.9.png', '.png')
            inner.save(os.path.join(args.out, target))
            report.append({
                'file': target,
                'source': entry,
                'w': inner.size[0],
                'h': inner.size[1],
                'slice': slice_,
            })
            print(target, inner.size, 'slice', slice_)

    if args.json:
        with open(args.json, 'w', encoding='utf-8') as f:
            json.dump(report, f, ensure_ascii=False, indent=2)
        print('كتب', args.json, len(report), 'سجلاً')


if __name__ == '__main__':
    main()
