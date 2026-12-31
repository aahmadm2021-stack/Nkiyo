#!/usr/bin/env python3
"""Extract every localized string from the decompiled APK into app/i18n/<code>.json.

Codes follow the app's own LanguageActivity list (h6.b.*): en, ar, vi, in, es,
pt, th, tr, fa, cn, tw.
"""
import html
import json
import os
import re
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, 'android', 'apktool', 'res')
OUT = os.path.join(ROOT, 'app', 'i18n')

LOCALES = {
    'en': 'values',
    'ar': 'values-ar',
    'vi': 'values-vi',
    'in': 'values-in',
    'es': 'values-es',
    'pt': 'values-pt',
    'th': 'values-th',
    'tr': 'values-tr',
    'fa': 'values-fa',
    'cn': 'values-zh-rCN',
    'tw': 'values-zh-rTW',
}


def clean(text: str) -> str:
    text = re.sub(r'<[^>]+>', '', text)
    text = html.unescape(text)
    text = text.replace('\\n', '\n').replace("\\'", "'").replace('\\"', '"')
    return text.strip()


def load(path: str) -> dict:
    if not os.path.exists(path):
        return {}
    tree = ET.parse(path)
    out = {}
    for el in tree.getroot():
        name = el.get('name')
        if not name:
            continue
        value = ''.join(el.itertext())
        if value:
            out[name] = clean(value)
    return out


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    base = load(os.path.join(RES, 'values', 'strings.xml'))
    for code, folder in LOCALES.items():
        data = dict(base) if code != 'en' else {}
        data.update(load(os.path.join(RES, folder, 'strings.xml')))
        data = {k: v for k, v in data.items() if v}
        with open(os.path.join(OUT, f'{code}.json'), 'w', encoding='utf-8') as fh:
            json.dump(data, fh, ensure_ascii=False, separators=(',', ':'))
        print(f'{code:3s} {len(data):5d} strings -> app/i18n/{code}.json')


if __name__ == '__main__':
    main()
