import os
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extract_layout import dump

def line(d, ind=0):
    bits = [d['t']]
    if d.get('id'): bits.append('@'+d['id'])
    if d.get('text'): bits.append('"'+d['text']+'"')
    for k, lab in (('w','w'),('h','h'),('ts','size'),('tc','color'),('bg','bg'),('src','src'),
                   ('ms','ms'),('me','me'),('mt','mt'),('mb','mb'),('pl','pl'),('pt','pt'),('pr','pr'),('pb','pb'),
                   ('g','gravity'),('o','orientation'),('ratio','ratio'),('vis','vis'),('hint','hint'),('maxw','maxw')):
        if d.get(k): bits.append(f'{lab}={d[k]}')
    out = ['  '*ind + '- ' + ' '.join(bits)]
    for c in d.get('c', []):
        out += line(c, ind+1)
    return out

names = sys.argv[1:]
OUT = os.environ.get("KIYO_OUT", "analysis/layouts")
os.makedirs(OUT, exist_ok=True)
for n in names:
    try:
        d = dump(n)
    except Exception as e:
        print('skip', n, e); continue
    body = '\n'.join(line(d))
    md = f'# `{n}.xml`\n\n> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).\n\n{body}\n'
    open(f'{OUT}/{n}.md','w').write(md)
    print('wrote', n, len(d.get('c', [])), 'children')
