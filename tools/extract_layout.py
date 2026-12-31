import os, sys, json, re
import xml.etree.ElementTree as ET

RES = os.environ.get("KIYO_RES", "/tmp/kiyo_x/02-decompiled/gradle-scaffold/app/src/main/res")
# التخطيطات/الرسوم من الأرشيف، وقيم values من الـscaffold (الأرشيف لا يحتوي values/*.xml عدا ids)
LAYOUT_RES = os.environ.get("KIYO_RES_LAYOUT", RES)
VALUES_RES = os.environ.get("KIYO_RES_VALUES", RES)
NS = '{http://schemas.android.com/apk/res/android}'
A = lambda n: NS + n

def load_values(path, tag, key='name'):
    out = {}
    if not os.path.exists(path): return out
    try: root = ET.parse(path).getroot()
    except Exception: return out
    for el in root:
        if el.tag == tag:
            k = el.get(key)
            v = (el.text or '').strip()
            if k: out[k] = v
    return out

STR_DEFAULT = load_values(f'{VALUES_RES}/values/strings.xml', 'string')
STR_AR = load_values(f'{VALUES_RES}/values-ar/strings.xml', 'string')
DIM = load_values(f'{VALUES_RES}/values/dimens.xml', 'dimen')
COL = load_values(f'{VALUES_RES}/values/colors.xml', 'color')
STY = load_values(f'{VALUES_RES}/values/styles.xml', 'style')

def res_str(v):
    if v is None: return None
    m = re.fullmatch(r'@string/(\w+)', v)
    if m: return STR_AR.get(m.group(1)) or STR_DEFAULT.get(m.group(1)) or v
    m = re.fullmatch(r'@dimen/(\w+)', v)
    if m: return DIM.get(m.group(1), v)
    m = re.fullmatch(r'@color/(\w+)', v)
    if m: return COL.get(m.group(1), v)
    m = re.fullmatch(r'@\+?id/(\w+)', v)
    if m: return m.group(1)
    m = re.fullmatch(r'@(?:drawable|mipmap|style|layout|array|plurals|integer|bool)/(\w+)', v)
    if m: return '#' + m.group(1)
    return v

SKIP = {'android:layout_marginHorizontal','android:paddingHorizontal','android:paddingVertical'}

def attr(el, name):
    v = el.get(A(name))
    if v is None:
        v = el.get('app:' + name) or el.get(name)
    return res_str(v)

def node(el, depth=0):
    tag = el.tag.replace('androidx.constraintlayout.widget.', '').replace('android.widget.', '') \
                 .replace('androidx.appcompat.widget.', '').replace('com.tongdaxing.erban.libcommon.widget.image.', '') \
                 .replace('com.juxiao.androidx.international.widget.video.', '').replace('com.kiyo.mobile.ui.widget.', '')
    d = {'t': tag}
    for k, kk in (('id','id'),('text','text'),('w','layout_width'),('h','layout_height'),
                  ('bg','background'),('src','src'),('ts','textSize'),('tc','textColor'),
                  ('ms','layout_marginStart'),('me','layout_marginEnd'),('mt','layout_marginTop'),
                  ('mb','layout_marginBottom'),('pl','paddingLeft'),('pt','paddingTop'),
                  ('pr','paddingRight'),('pb','paddingBottom'),('g','gravity'),
                  ('o','orientation'),('ratio','layout_constraintDimensionRatio'),
                  ('vis','visibility'),('hint','hint'),('weight','layout_weight'),
                  ('maxw','layout_constraintWidth_max'),('drawableStart','drawableStart')):
        v = attr(el, kk)
        if v: d[k] = v
    kids = [node(c, depth+1) for c in el if isinstance(c.tag, str)]
    if kids: d['c'] = kids
    return d

def dump(name):
    p = f'{LAYOUT_RES}/layout/{name}.xml'
    root = ET.parse(p).getroot()
    return node(root)

if __name__ == '__main__':
    name = sys.argv[1]
    print(json.dumps(dump(name), ensure_ascii=False, indent=1))
