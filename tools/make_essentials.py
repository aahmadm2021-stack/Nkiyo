"""Build a small, phone-friendly archive with the files you actually read:
layouts, values (incl. Arabic), shape drawables, manifest and analysis notes.
"""
import os
import sys
import zipfile

SRC = 'android/apktool'
OUT = 'downloads/parts/kiyo-layouts-and-values.zip'


PREFIXES = ('res/layout', 'res/values', 'res/drawable', 'res/anim', 'res/xml',
            'res/color', 'res/menu', 'res/interpolator')


def wanted(rel):
    if rel == 'AndroidManifest.xml':
        return True
    if not rel.endswith('.xml'):
        return False
    return rel.startswith(PREFIXES)


def main():
    extra = ['README.md', 'AGENTS.md']
    count = 0
    with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as out:
        for root, dirs, files in os.walk(SRC):
            for f in files:
                path = os.path.join(root, f)
                rel = os.path.relpath(path, SRC).replace(os.sep, '/')
                if not wanted(rel):
                    continue
                out.write(path, rel)
                count += 1
        for f in extra:
            if os.path.exists(f):
                out.write(f, f)
                count += 1
        for d in ('analysis',):
            for root, dirs, files in os.walk(d):
                for f in files:
                    path = os.path.join(root, f)
                    out.write(path, os.path.relpath(path).replace(os.sep, '/'))
                    count += 1
        with zipfile.ZipFile('downloads/kiyo-android-backend.zip') as src:
            names = sorted(n for n in src.namelist() if n.startswith('android/apktool/res/layout'))
        out.writestr('LAYOUTS.txt', '\n'.join(n.split('/')[-1][:-4] for n in names) + '\n')
        count += 1
    print('files:', count, 'size: %.1f MB' % (os.path.getsize(OUT) / 1e6))


if __name__ == '__main__':
    sys.exit(main())
