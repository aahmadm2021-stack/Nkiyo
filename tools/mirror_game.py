"""Mirror the Cocos Creator h5 game hosted on hule.games.kiyolive.com.

A Cocos 2.4 web build ships `src/settings.<ver>.js` (bundle list + versions), then per bundle
`index.<ver>.js` and `config.<ver>.json`. Asset URLs are:

    assets/<bundle>/import/<pack[:2]>/<pack>.<hash>.json          packed scene/prefab JSON
    assets/<bundle>/native/<uuid[:2]>/<uuid>.<hash>.<ext>         textures, audio, fonts

uuids in config.json are 22-char compressed; native files use the 36-char form.

    python3 tools/mirror_game.py
"""
import hashlib
import json
import os
import re
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'mirror', 'hule')
BASE = 'https://hule.games.kiyolive.com/kiyo-web/betslots/'
UA = {'User-Agent': 'Mozilla/5.0 (Linux; Android 12) Kiyo/1.2.8.2'}
B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
HEX = '0123456789abcdef'
EXTS = ('png', 'jpg', 'json', 'mp3', 'plist', 'atlas', 'fnt', 'ttf', 'mp4', 'webp', 'bin', 'skel')


def decode_uuid(u):
    if len(u) != 22:
        return u
    out = u[:2]
    for i in range(2, 22, 2):
        a, b = B64.index(u[i]), B64.index(u[i + 1])
        out += HEX[a >> 2] + HEX[((a & 3) << 2) | (b >> 4)] + HEX[b & 0xF]
    return '%s-%s-%s-%s-%s' % (out[:8], out[8:12], out[12:16], out[16:20], out[20:])


def fetch(path, timeout=90):
    try:
        req = urllib.request.Request(BASE + path, headers=UA)
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read()
    except (urllib.error.URLError, TimeoutError, OSError):
        return None


def write(path, data):
    dest = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if not os.path.exists(dest) or os.path.getsize(dest) != len(data):
        open(dest, 'wb').write(data)
    return {'path': path, 'size': len(data), 'sha256': hashlib.sha256(data).hexdigest()}


def bundle(name, ver, records):
    cfg_path = 'assets/%s/config.%s.json' % (name, ver)
    idx_path = 'assets/%s/index.%s.js' % (name, ver)
    cfg = fetch(cfg_path)
    idx = fetch(idx_path)
    if idx:
        records.append(write(idx_path, idx))
    if not cfg:
        print('  no config for', name)
        return
    records.append(write(cfg_path, cfg))
    conf = json.loads(cfg.decode('utf-8', 'ignore'))

    pack_id, pack_hash = conf['versions']['import'][:2]
    jobs = [('import/%s/%s.%s.json' % (pack_id[:2], pack_id, pack_hash), None)]
    native = conf['versions']['native']
    for i in range(0, len(native) - 1, 2):
        jobs.append((None, (decode_uuid(conf['uuids'][native[i]]), native[i + 1])))
    print('  bundle %-9s %d native assets' % (name, len(jobs) - 1))

    def one(job):
        rel, nat = job
        if rel:
            data = fetch('assets/%s/%s' % (name, rel))
            return write('assets/%s/%s' % (name, rel), data) if data else None
        uuid, h = nat
        for ext in EXTS:
            rel = 'native/%s/%s.%s.%s' % (uuid[:2], uuid, h, ext)
            data = fetch('assets/%s/%s' % (name, rel))
            if data:
                return write('assets/%s/%s' % (name, rel), data)
        return None

    with ThreadPoolExecutor(max_workers=8) as pool:
        for rec in pool.map(one, jobs):
            if rec:
                records.append(rec)


def main():
    os.makedirs(OUT, exist_ok=True)
    records = []
    settings_path = 'src/settings.527a9.js'
    settings = fetch(settings_path) or b''
    records.append(write(settings_path, settings))
    text = settings.decode('utf-8', 'ignore').split('bundleVers:')[1]
    vers = dict(re.findall(r'(\w+):"([0-9a-f]+)"', text))
    print('bundles:', vers)
    for name, ver in vers.items():
        bundle(name, ver, records)
    json.dump(records, open(os.path.join(OUT, 'game_index.json'), 'w', encoding='utf-8'), indent=1)
    print('saved %d files, %.1f MB' % (len(records), sum(r['size'] for r in records) / 1e6))
    return 0


if __name__ == '__main__':
    sys.exit(main())
