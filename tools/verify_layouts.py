#!/usr/bin/env python3
"""يتحقّق من مطابقة ملفات app/data/layouts/*.json للتخطيطات الحقيقية داخل APK.

يفكّ ترميز AXML الثنائي (androguard) ويقارن: الوسم، المعرّف، العرض/الارتفاع،
القيود، الهوامش، الحشو، الرؤية، النسبة — ثم يطبع تقريراً مقاساً.

    python3 tools/verify_layouts.py --apk /tmp/kiyo.apk [--only item_mine_one] [--limit 20]
"""
import argparse
import json
import logging
import os
import sys
import zipfile
import xml.etree.ElementTree as ET

logging.disable(logging.CRITICAL)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAYOUT_DIR = os.path.join(ROOT, 'app', 'data', 'layouts')
ANDROID = '{http://schemas.android.com/apk/res/android}'
APP = '{http://schemas.android.com/apk/res-auto}'

CONSTRAINTS = {
    'layout_constraintTop_toTopOf': 'tt',
    'layout_constraintTop_toBottomOf': 'tb',
    'layout_constraintBottom_toTopOf': 'bt',
    'layout_constraintBottom_toBottomOf': 'bb',
    'layout_constraintStart_toStartOf': 'ss',
    'layout_constraintStart_toEndOf': 'se',
    'layout_constraintEnd_toStartOf': 'es',
    'layout_constraintEnd_toEndOf': 'ee',
    'layout_constraintLeft_toLeftOf': 'll',
    'layout_constraintLeft_toRightOf': 'lr',
    'layout_constraintRight_toLeftOf': 'rl',
    'layout_constraintRight_toRightOf': 'rr',
}
MARGINS = {'layout_marginTop': 'mt', 'layout_marginBottom': 'mb', 'layout_marginStart': 'ms',
           'layout_marginEnd': 'me', 'layout_marginLeft': 'ml', 'layout_marginRight': 'mr'}
PADDING = {'paddingTop': 'pt', 'paddingBottom': 'pb', 'paddingStart': 'ps', 'paddingEnd': 'pe',
           'paddingLeft': 'pl', 'paddingRight': 'pr'}


class Resolver:
    def __init__(self, apk_path):
        from androguard.core.apk import APK
        self.apk = APK(apk_path)
        self.arsc = self.apk.get_android_resources()
        self.zip = zipfile.ZipFile(apk_path)
        self._dims = None

    def name(self, ref):
        """@7F090536 → iv_mine_icon (أو None)."""
        try:
            rid = int(ref.lstrip('@'), 16)
        except ValueError:
            return None
        try:
            full = self.arsc.get_resource_xml_name(rid)
        except Exception:
            return None
        return full.split('/')[-1] if full else None

    def dim(self, value):
        """40.000000dip → '40'؛ @7F07xxxx → الرقم المستنبط من اسم المورد (dp_14 → 14)."""
        if value is None:
            return None
        v = value.strip()
        if v in ('-1', '-2'):
            return {'-1': 'match_parent', '-2': 'wrap_content'}[v]
        for suf in ('dip', 'dp', 'px', 'sp'):
            if v.endswith(suf):
                num = v[:-len(suf)]
                try:
                    f = float(num)
                    if f >= 0xFFFF00:
                        f -= 0x1000000
                    return str(int(f)) if f == int(f) else str(f)
                except ValueError:
                    return None
        if v.isdigit():
            n = int(v)
            # قيمة مركّبة (COMPLEX_DIMENSION): 0x1000000 + القيمة، وقد تكون سالبة
            # القيم السالبة تُرمَّز كـ 0x1000000 + القيمة (16777208 = ‎-8)
            return str(n - 0x1000000) if n >= 0xFFFF00 else v
        if v.startswith('@'):
            val = self.dimen_value(v)
            if val is not None:
                return val
            nm = self.name(v) or ''
            digits = ''.join(ch for ch in nm if ch.isdigit())
            return digits or f'res:{nm}'
        return v

    def dimen_value(self, ref):
        """@7F07xxxx → قيمة المورد من resources.arsc (المانتيسا في البتات 8+)."""
        if self._dims is None:
            self._dims = {}
        if ref in self._dims:
            return self._dims[ref]
        val = None
        try:
            rid = int(ref.lstrip('@'), 16)
            for _cfg, entry in self.arsc.get_res_configs(rid):
                ref_obj = getattr(entry, 'key', None)
                if ref_obj is None or not hasattr(ref_obj, 'data'):
                    continue
                data = ref_obj.data
                if isinstance(data, str) and data.startswith('0x'):
                    raw = int(data, 16)
                elif isinstance(data, int):
                    raw = data
                else:
                    continue
                kind = getattr(ref_obj, 'type', '') or ''
                if kind in ('int_dec', 'int_hex'):
                    val = str(raw)
                    break
                if kind == 'float':
                    import struct
                    val = str(round(struct.unpack('<f', struct.pack('<I', raw))[0], 2))
                    break
                mant = raw >> 8
                if mant & 0x800000:            # إشارة 24 بت
                    mant -= 0x1000000
                radix = (raw >> 4) & 0xF
                mult = (1.0, 1 / 256.0, 1 / 32768.0, 1 / 8388608.0)[radix] if radix < 4 else 1.0
                f = mant * mult
                val = str(int(f)) if abs(f - int(f)) < 0.005 else str(round(f, 2))
                break
        except Exception:
            val = None
        self._dims[ref] = val
        return val

    def axml(self, layout_name):
        data = self.zip.read(f'res/layout/{layout_name}.xml')
        from androguard.core.axml import AXMLPrinter
        return ET.fromstring(AXMLPrinter(data).get_xml())


def tag_of(el):
    t = el.tag.split('}')[-1]
    return t.split('.')[-1]


def norm(el, rv):
    """يحوّل عنصر AXML إلى الشكل نفسه المستخدم في JSON عندنا."""
    attrs = {}
    for k, v in el.attrib.items():
        attrs[k.replace(ANDROID, 'a:').replace(APP, 'p:')] = v
    out = {'t': tag_of(el)}
    rid = attrs.get('a:id')
    if rid:
        out['id'] = rv.name(rid) if rid.startswith('@') else rid.split('/')[-1]
    for key, jkey in (('a:layout_width', 'w'), ('a:layout_height', 'h')):
        if key in attrs:
            out[jkey] = rv.dim(attrs[key])
    for key, jkey in MARGINS.items():
        if 'a:' + key in attrs:
            out[jkey] = rv.dim(attrs['a:' + key])
    for key, jkey in PADDING.items():
        if 'a:' + key in attrs:
            out[jkey] = rv.dim(attrs['a:' + key])
    c = {}
    for key, jkey in CONSTRAINTS.items():
        val = attrs.get('p:' + key)
        if val is None:
            continue
        c[jkey] = 'parent' if val.strip() == '0' else (rv.name(val) or val)
    for key, jkey in (('layout_constraintHorizontal_bias', 'hb'), ('layout_constraintVertical_bias', 'vb')):
        if 'p:' + key in attrs:
            c[jkey] = attrs['p:' + key]
    if c:
        out['c'] = c
    ratio = attrs.get('p:layout_constraintDimensionRatio')
    if ratio:
        out['ratio'] = ratio
    vis = attrs.get('a:visibility')
    if vis == '2':
        out['vis'] = 'gone'
    elif vis == '1':
        out['vis'] = 'invisible'
    kids = [norm(k, rv) for k in el if isinstance(k.tag, str)]
    if kids:
        out['kids'] = kids
    return out


def flat(node, path='0', acc=None):
    acc = {} if acc is None else acc
    acc[path] = node
    for i, k in enumerate(node.get('kids') or []):
        flat(k, f'{path}/{i}', acc)
    return acc


COMPARE = ('t', 'w', 'h', 'mt', 'mb', 'ms', 'me', 'ml', 'mr', 'pt', 'pb', 'ps', 'pe', 'pl', 'pr',
           'vis', 'ratio')


def same(a, b):
    """مقارنة رقمية متسامحة مع تقريب الفاصلة العائمة."""
    try:
        return abs(float(a) - float(b)) < 0.05
    except (TypeError, ValueError):
        return str(a) == str(b)


def compare(jnode, anode, path, diffs):
    for f in COMPARE:
        jv = jnode.get(f)
        av = anode.get(f)
        if jv is None or av is None:
            continue
        if not same(jv, av):
            diffs.append(f'{path}.{f}: json={jv} apk={av}')
    jc = jnode.get('c') or {}
    ac = anode.get('c') or {}
    for k in jc:
        if k in ('hb', 'vb'):
            continue
        if k in ac and str(jc[k]) != str(ac[k]):
            diffs.append(f'{path}.c.{k}: json={jc[k]} apk={ac[k]}')
    for k in ac:
        if k in ('hb', 'vb'):
            continue
        if k not in jc:
            diffs.append(f'{path}.c.{k}: json=— apk={ac[k]}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--apk', default='/tmp/kiyo.apk')
    ap.add_argument('--only')
    ap.add_argument('--limit', type=int, default=12)
    ap.add_argument('--json-out', default='/tmp/verify_layouts.json')
    args = ap.parse_args()

    rv = Resolver(args.apk)
    names = sorted(args.only.split(',') if args.only else
                   [f[:-5] for f in os.listdir(LAYOUT_DIR) if f.endswith('.json')])
    report = {}
    for nm in names:
        jpath = os.path.join(LAYOUT_DIR, nm + '.json')
        if not os.path.exists(jpath):
            continue
        try:
            jroot = json.load(open(jpath, encoding='utf-8'))
            aroot = norm(rv.axml(nm), rv)
        except Exception as exc:  # تخطيط تالف أو غير موجود في APK
            report[nm] = [f'تعذّر الفكّ: {type(exc).__name__}']
            continue
        jf, af = flat(jroot), flat(aroot)
        diffs = []
        for path in jf:
            if path in af:
                compare(jf[path], af[path], path, diffs)
            else:
                diffs.append(f'{path}: موجود في JSON وغائب في APK')
        for path in af:
            if path not in jf:
                diffs.append(f'{path}: موجود في APK وغائب في JSON ({af[path].get("t")})')
        report[nm] = diffs

    clean = [n for n, d in report.items() if not d]
    dirty = {n: d for n, d in report.items() if d}
    fields = {}
    for d in dirty.values():
        for line in d:
            key = line.split(':')[0].split('.')[-1]
            fields[key] = fields.get(key, 0) + 1

    print(f'تخطيطات مقارَنة: {len(report)}')
    print(f'مطابقة تامة: {len(clean)}')
    print(f'فيها فروق: {len(dirty)}')
    top = sorted(fields.items(), key=lambda kv: -kv[1])[:10]
    print('أكثر الحقول اختلافاً:', ', '.join(f'{k}={v}' for k, v in top))
    for nm, d in list(dirty.items())[:args.limit]:
        print(f'\n{nm} ({len(d)}):')
        for line in d[:6]:
            print('  -', line)
    json.dump({'summary': {'total': len(report), 'clean': len(clean), 'dirty': len(dirty),
                           'fields': fields}, 'layouts': report},
              open(args.json_out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'\nتقرير كامل: {args.json_out}')
    return 0 if not dirty else 1


if __name__ == '__main__':
    sys.exit(main())
