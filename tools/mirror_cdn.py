"""Emergency mirror of the Kiyo CDN before the servers go offline.

Grabs:
  * every hardcoded res.kiyolive.com URL found in the decompiled tree (smali, java, assets, res)
  * the AR filter bundles (/config/*.bundle)
  * the h5 game bundle on hule.games.kiyolive.com (crawled, depth 2)
  * the marketing site on kiyo.res.wooyavip.com (crawled, depth 2)

Everything lands in mirror/ with a JSON index (sha256 + size + content type) so the replica
can still serve real assets after the origin disappears.

    python3 tools/mirror_cdn.py [--only=cdn|hule|site]
"""
import hashlib
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'mirror')
UA = {'User-Agent': 'Mozilla/5.0 (Linux; Android 12) Kiyo/1.2.8.2'}
ASSET_EXT = ('.js', '.css', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.json', '.mp3',
             '.mp4', '.svga', '.bundle', '.wasm', '.woff', '.woff2', '.ttf', '.ico', '.html',
             '.atlas', '.skel', '.plist', '.bin', '.zip', '.txt', '.xml')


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
        return 'svga-or-zlib'
    if data[:2] == b'PK':
        return 'zip'
    head = data[:400].lstrip().lower()
    if head.startswith(b'<!doctype html') or head.startswith(b'<html'):
        return 'html'
    if head.startswith(b'{') or head.startswith(b'['):
        return 'json'
    return 'bin'


def get(url, timeout=90):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read(), r.headers.get('Content-Type', ''), r.geturl()


def save(url, subdir, name=None):
    """Download one URL into mirror/<subdir>/<name>. Returns an index record or an error record."""
    try:
        data, ctype, final = get(url)
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        return {'url': url, 'error': str(exc)[:90]}
    if not data:
        return {'url': url, 'error': 'empty body'}
    name = name or os.path.basename(urllib.parse.urlparse(url).path) or 'index.html'
    name = re.sub(r'[^A-Za-z0-9._-]', '_', name)[:120]
    dest = os.path.join(OUT, subdir, name)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if os.path.exists(dest) and os.path.getsize(dest) == len(data):
        pass
    else:
        open(dest, 'wb').write(data)
    return {'url': url, 'final': final, 'file': os.path.relpath(dest, OUT).replace(os.sep, '/'),
            'size': len(data), 'format': sniff(data), 'content_type': ctype,
            'sha256': hashlib.sha256(data).hexdigest()}


def cdn_urls():
    """Every res.kiyolive.com URL hardcoded in the decompiled tree, query string stripped."""
    pat = re.compile(r'https?://res\.kiyolive\.com/[A-Za-z0-9._/?=&%~-]+')
    found = set()
    for base, _, files in os.walk(os.path.join(ROOT, 'android')):
        for f in files:
            if not f.endswith(('.java', '.smali', '.json', '.xml', '.js', '.kt', '.txt')):
                continue
            try:
                txt = open(os.path.join(base, f), encoding='utf-8', errors='ignore').read()
            except OSError:
                continue
            for u in pat.findall(txt):
                found.add(u.split('?')[0])
    return sorted(found)


def crawl(start, subdir, same_host, depth=2, limit=400):
    """Breadth-first crawl of static assets on one host."""
    seen, queue, out = set(), [(start, 0)], []
    host = urllib.parse.urlparse(start).netloc
    while queue and len(out) < limit:
        url, d = queue.pop(0)
        if url in seen:
            continue
        seen.add(url)
        rec = save(url, subdir)
        out.append(rec)
        if 'error' in rec or d >= depth:
            continue
        try:
            body = open(os.path.join(OUT, rec['file']), 'rb').read()
        except OSError:
            continue
        text = body.decode('utf-8', 'ignore')
        refs = set(re.findall(r'(?:src|href)\s*=\s*["\']([^"\']+)["\']', text))
        refs |= set(re.findall(r'url\(([^)]+)\)', text))
        refs |= set(re.findall(r'["\']((?:\./)?[A-Za-z0-9_./-]+\.(?:js|css|png|jpg|jpeg|webp|gif|svg|json|mp3|mp4|atlas|skel|plist))["\']', text))
        for ref in refs:
            ref = ref.strip('\'" ')
            if ref.startswith(('data:', 'mailto:', 'javascript:', '#')):
                continue
            full = urllib.parse.urljoin(url, ref)
            p = urllib.parse.urlparse(full)
            if p.scheme not in ('http', 'https') or p.netloc not in same_host:
                continue
            if not p.path.lower().endswith(ASSET_EXT) and p.path not in ('', '/'):
                continue
            if full not in seen:
                queue.append((full.split('?')[0] if not p.path.lower().endswith('.html') else full, d + 1))
    return out


def main():
    only = ''
    for a in sys.argv[1:]:
        if a.startswith('--only='):
            only = a.split('=', 1)[1]
    os.makedirs(OUT, exist_ok=True)
    records = []

    if not only or only == 'cdn':
        urls = cdn_urls()
        print('cdn urls found:', len(urls))
        with ThreadPoolExecutor(max_workers=6) as pool:
            records += list(pool.map(lambda u: save(u, 'res'), urls))

    if not only or only == 'hule':
        print('crawling hule game bundle')
        records += crawl('https://hule.games.kiyolive.com/kiyo-web/betslots/?ver=1.0.2', 'hule',
                         {'hule.games.kiyolive.com'}, depth=2, limit=500)

    if not only or only == 'site':
        print('crawling marketing site')
        records += crawl('https://kiyo.res.wooyavip.com/', 'site', {'kiyo.res.wooyavip.com'},
                         depth=2, limit=120)

    ok = [r for r in records if 'error' not in r]
    bad = [r for r in records if 'error' in r]
    json.dump({'generated': __import__('datetime').datetime.utcnow().isoformat() + 'Z',
               'files': ok, 'failed': bad},
              open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    print('saved %d files, %.1f MB, %d failed' % (len(ok), sum(r['size'] for r in ok) / 1e6, len(bad)))
    for r in bad[:15]:
        print('  FAILED', r['url'][:90], r['error'][:50])


if __name__ == '__main__':
    main()
