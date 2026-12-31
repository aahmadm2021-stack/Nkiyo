"""Split a large zip into self-contained parts that are safe to download.

Each part is a normal zip (deflate, explicit directory entries) that can be
extracted on its own into the same destination folder. Parts are grouped by
top-level directory so the tree stays coherent.
"""
import collections
import hashlib
import os
import sys
import zipfile

MAX_PART = 9 * 1000 * 1000
MAX_FILES = 2500


def top_key(name):
    parts = name.split('/')
    if name.startswith('android/java/sources/') and len(parts) > 5:
        return '/'.join(parts[:5])
    if name.startswith('android/apktool/') and len(parts) > 4:
        return '/'.join(parts[:4])
    if parts[0] == 'android' and len(parts) > 2:
        return '/'.join(parts[:2])
    return parts[0]


def group_entries(zf):
    groups = collections.OrderedDict()
    for info in zf.infolist():
        if info.is_dir():
            continue
        groups.setdefault(top_key(info.filename), []).append(info)
    return groups


def pack(src, outdir, prefix):
    os.makedirs(outdir, exist_ok=True)
    zf = zipfile.ZipFile(src)
    groups = group_entries(zf)
    sizes = {k: sum(i.compress_size for i in v) for k, v in groups.items()}

    order = sorted(groups, key=lambda k: -sizes[k])
    buckets, current, current_size, current_files = [], [], 0, 0
    for key in order:
        files = len(groups[key])
        if current and (current_size + sizes[key] > MAX_PART
                        or current_files + files > MAX_FILES):
            buckets.append(current)
            current, current_size, current_files = [], 0, 0
        current.append(key)
        current_size += sizes[key]
        current_files += files
    if current:
        buckets.append(current)

    manifest = []
    for idx, keys in enumerate(buckets, 1):
        name = '%s-part%d.zip' % (prefix, idx)
        path = os.path.join(outdir, name)
        seen_dirs = set()
        with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as out:
            for key in keys:
                for info in sorted(groups[key], key=lambda i: i.filename):
                    parts = info.filename.split('/')[:-1]
                    for depth in range(1, len(parts) + 1):
                        d = '/'.join(parts[:depth]) + '/'
                        if d not in seen_dirs:
                            out.writestr(zipfile.ZipInfo(d), b'')
                            seen_dirs.add(d)
                    out.writestr(info, zf.read(info.filename))
        size = os.path.getsize(path)
        digest = hashlib.sha256(open(path, 'rb').read()).hexdigest()
        files = sum(len(groups[k]) for k in keys)
        manifest.append((name, size, digest, files, keys))
        print('%-34s %6.1f MB  %6d files  %s' % (name, size / 1e6, files, ', '.join(keys[:3])))
    return manifest


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else 'downloads/kiyo-android-backend.zip'
    outdir = sys.argv[2] if len(sys.argv) > 2 else 'downloads/parts'
    prefix = os.path.splitext(os.path.basename(src))[0]
    manifest = pack(src, outdir, prefix)

    with open(os.path.join(outdir, 'SHA256SUMS.txt'), 'w') as f:
        for name, _, digest, _, _ in manifest:
            f.write('%s  %s\n' % (digest, name))

    with open(os.path.join(outdir, 'MANIFEST.txt'), 'w') as f:
        f.write('المصدر: %s\n' % os.path.basename(src))
        f.write('عدد الأجزاء: %d\n\n' % len(manifest))
        for name, size, digest, files, keys in manifest:
            f.write('%s\n  الحجم: %.1f MB | الملفات: %d\n  المجلدات: %s\n  sha256: %s\n\n'
                    % (name, size / 1e6, files, ', '.join(keys), digest))
    print('parts:', len(manifest))


if __name__ == '__main__':
    main()
