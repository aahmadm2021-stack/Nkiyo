"""Mirror the app's server-hosted resources (room borders, gift effects, VIP backgrounds).

Sources the manifest bundled with the APK (assets/local_resource.json) and downloads every
entry from the CDN into app/assets/remote/, so the replica has no missing assets.

    python3 tools/fetch_remote_resources.py [--force]
"""
import hashlib
import json
import os
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, 'android', 'apktool', 'assets', 'local_resource.json')
OUT = os.path.join(ROOT, 'app', 'assets', 'remote')
UA = {'User-Agent': 'Mozilla/5.0 (Linux; Android 12) Kiyo/1.2.8.2'}


def sniff(data):
    if data[:4] == b'\x89PNG':
        return 'png'
    if data[:3] == b'\xff\xd8\xff':
        return 'jpg'
    if data[:4] == b'RIFF' and data[8:12] == b'WEBP':
        return 'webp'
    if data[:3] == b'GIF':
        return 'gif'
    if data[:2] in (b'\x78\x9c', b'\x78\x01', b'\x78\xda'):
        return 'svga'
    if data[:2] == b'PK':
        return 'zip'
    return 'bin'


def fetch(item, force=False):
    rid = item['resourceId']
    url = item['url'].split('?')[0]
    dest_dir = os.path.join(OUT, 'svga' if item['type'] == 4 else 'img')
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=120) as r:
                data = r.read()
            break
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            if attempt == 2:
                return {'resourceId': rid, 'error': str(exc)[:80]}
    fmt = sniff(data)
    os.makedirs(dest_dir, exist_ok=True)
    path = os.path.join(dest_dir, '%s.%s' % (rid, fmt))
    if force or not os.path.exists(path) or os.path.getsize(path) != len(data):
        open(path, 'wb').write(data)
    return {
        'resourceId': rid,
        'name': item.get('name', '').strip(),
        'type': item['type'],
        'format': fmt,
        'file': os.path.relpath(path, os.path.join(ROOT, 'app')).replace(os.sep, '/'),
        'size': len(data),
        'sha256': hashlib.sha256(data).hexdigest(),
        'source': url,
    }


def main():
    force = '--force' in sys.argv
    items = json.load(open(MANIFEST, encoding='utf-8'))['clientResourceVOs']
    os.makedirs(OUT, exist_ok=True)
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda i: fetch(i, force), items))
    ok = [r for r in results if 'error' not in r]
    bad = [r for r in results if 'error' in r]
    index = os.path.join(OUT, 'index.json')
    json.dump(sorted(ok, key=lambda r: (r['type'], r['resourceId'])),
              open(index, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    total = sum(r['size'] for r in ok)
    print('downloaded %d/%d, %.1f MB, index %s' % (len(ok), len(results), total / 1e6,
                                                   os.path.relpath(index, ROOT)))
    for r in bad:
        print('  FAILED', r['resourceId'], r['error'])
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
