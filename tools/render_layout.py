"""Render Android res/layout XML into HTML+inline CSS, 1:1 with the decompiled sources.

Used to generate the remaining screens of the web rebuild so that every screen
traces back to its layout file instead of being invented.
"""
import os
import re
import sys
import json
import html
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, 'android', 'apktool', 'res')

ANDROID = '{http://schemas.android.com/apk/res/android}'
APP = '{http://schemas.android.com/apk/res-auto}'

LAYOUTS = [os.path.join(RES, d) for d in sorted(os.listdir(RES)) if d.startswith('layout')]

DP = 1.0  # 1dp == 1px, the web shell is built on a 375dp wide canvas

# screen layout -> (item layout, how many rows to render)
REPEAT = {
    'activity_bill': ('fragment_list_bill_record_item', 6),
    'activity_medal_list': ('fragment_medal_list_item', 6),
    'activity_gift_broadcast_list': ('fragment_gift_broadcast_list', 6),
    'activity_gift_broadcast_record_list': ('item_gift_broadcast_record', 6),
    'activity_ranking_chat_list': ('fragment_ranking_chat_list', 6),
    'activity_video_rank_list': ('fragment_video_rank_list_item', 6),
    'activity_rank_contribute_list': ('fragment_rank_contribute_list_item_wealth', 6),
    'activity_layout_attention_list': ('item_rv_friend_black_list', 6),
    'activity_layout_select_country': ('activity_select_country_item', 6),
    'activity_my_visitors_list': ('item_visitor_list_who_visit', 6),
    'activity_layout_fans_list': ('item_rv_friend_black_list', 6),
    'activity_layout_friends_list': ('item_rv_friend_black_list', 6),
    'activity_music_player_list': ('activity_local_music_list_item', 6),
    'activity_scan_local_music_list': ('activity_local_music_list_item', 6),
    'activity_gift_wall_state_eidt': ('activity_gift_wall_state_edit_list_item', 6),
    'activity_wallet_halfscreen': ('activity_my_wallet_half_layout_list_item', 6),
    'activity_give_goods': ('activity_gift_good_list_item', 6),
    'activity_lucky_bag_record_list_item': ('activity_lucky_bag_record_list_item_header', 1),
    'fragment_bill_base': ('fragment_list_bill_record_item', 6),
    'fragment_rank_game_list': ('fragment_layout_rank_list_item', 6),
    'fragment_rank_list': ('fragment_layout_rank_list_item', 6),
    'fragment_rank_contribute_list': ('fragment_rank_contribute_list_item_wealth', 6),
    'fragment_visitor_list': ('item_visitor_list_who_visit', 6),
    'fragment_gift_broadcast_list': ('fragment_gift_broadcast_list', 6),
    'fragment_medal_list_item': ('fragment_medal_list_item', 1),
    'fragment_dress_up_mall': ('fragment_dress_up_mall_list_item', 6),
}

CURRENT = {'name': ''}


def read_maps():
    dimen, strings, colors = {}, {}, {}

    def add_dict(path, target):
        if not os.path.exists(path):
            return
        try:
            tree = ET.parse(path)
        except ET.ParseError:
            return
        for el in tree.getroot():
            name = el.get('name')
            if name:
                target[name] = (el.text or '').strip()

    for base in ('values', 'values-ar'):
        add_dict(os.path.join(RES, base, 'dimens.xml'), dimen)
        add_dict(os.path.join(RES, base, 'colors.xml'), colors)
    add_dict(os.path.join(RES, 'values', 'strings.xml'), strings)
    ar = {}
    add_dict(os.path.join(RES, 'values-ar', 'strings.xml'), ar)
    strings.update(ar)
    return dimen, strings, colors


DIMEN, STRINGS, COLORS = read_maps()


def res_name(value):
    if not isinstance(value, str):
        return None
    m = re.match(r'^@\+?(?:android:)?(\w+)/(.+)$', value.strip())
    return (m.group(1), m.group(2)) if m else None


def dim(value, default=None):
    """Resolve a dp/sp/dimen value to a pixel number."""
    if value is None:
        return default
    v = value.strip()
    kind = res_name(v)
    if kind:
        t, n = kind
        if t == 'dimen':
            v = DIMEN.get(n, '')
        else:
            return default
    m = re.match(r'^-?([\d.]+)(dp|dip|sp|px|pt|in|mm)?$', v)
    if not m:
        return default
    num = float(m.group(1))
    unit = m.group(2) or 'dp'
    if unit in ('dp', 'dip', 'sp', 'px', 'pt'):
        return round(num * DP, 2)
    if unit == 'in':
        return round(num * 160 * DP, 2)
    return round(num * 6.3 * DP, 2)


def text_of(value):
    if not value:
        return ''
    kind = res_name(value)
    if kind and kind[0] == 'string':
        v = STRINGS.get(kind[1], '')
        return '' if v.startswith('[') else v
    if value.startswith('[') or any('\ue000' <= ch <= '\uf8ff' for ch in value):
        # decompiler placeholder / icon-font glyph, not real copy
        return ''
    return value


def color(value, default=''):
    if not value:
        return default
    v = value.strip()
    kind = res_name(v)
    if kind:
        t, n = kind
        if t == 'color':
            v = COLORS.get(n, '')
        else:
            return default
        if not v:
            return default
    if re.match(r'^#[0-9a-fA-F]{8}$', v):
        # Android uses #AARRGGBB
        return '#' + v[3:] if v[1:3].lower() == 'ff' else 'rgba(%d,%d,%d,%.2f)' % (
            int(v[3:5], 16), int(v[5:7], 16), int(v[7:9], 16), int(v[1:3], 16) / 255)
    if re.match(r'^#[0-9a-fA-F]{6}$', v):
        return v
    if v in ('@android:color/transparent', 'transparent'):
        return 'transparent'
    return default


# Material icons the APK references but ships under a different name (same icon set).
DRAWABLE_ALIAS = {
    'material_ic_keyboard_arrow_previous_black_24dp': 'material_ic_keyboard_arrow_left_black_24dp',
    'material_ic_keyboard_arrow_next_black_24dp': 'material_ic_keyboard_arrow_right_black_24dp',
}


def find_file(name):
    name = DRAWABLE_ALIAS.get(name, name)
    for d in ('drawable-xxhdpi', 'mipmap-xxhdpi', 'drawable', 'mipmap', 'drawable-xhdpi',
              'mipmap-xhdpi', 'drawable-hdpi', 'mipmap-hdpi'):
        p = os.path.join(RES, d, name)
        if os.path.exists(p):
            return p
        for ext in ('.webp', '.png', '.jpg', '.9.png', '.xml'):
            p = os.path.join(RES, d, name + ext)
            if os.path.exists(p):
                return p
    return None


SHAPE_CACHE = {}


def shape_css(path):
    """Turn a shape/selector drawable into a CSS background value."""
    if path in SHAPE_CACHE:
        return SHAPE_CACHE[path]
    SHAPE_CACHE[path] = None
    try:
        tree = ET.parse(path)
    except ET.ParseError:
        return None
    root = tree.getroot()
    tag = root.tag.split('}')[-1]
    if tag == 'selector':
        for item in root:
            d = item.get(ANDROID + 'drawable') or item.get('drawable')
            if d:
                sub = res_name(d)
                f = find_file(sub[1]) if sub else None
                if f:
                    val = shape_css(f) if f.endswith('.xml') else \
                        "background:url('assets/res/%s') center/cover no-repeat" % os.path.basename(f)
                    if val:
                        SHAPE_CACHE[path] = val
                        return val
        return None
    if tag == 'layer-list':
        for item in root:
            d = item.get(ANDROID + 'drawable') or item.get('drawable')
            if d:
                sub = res_name(d)
                f = find_file(sub[1]) if sub else None
                if f and f.endswith('.xml'):
                    val = shape_css(f)
                    if val:
                        SHAPE_CACHE[path] = val
                        return val
        return None
    if tag != 'shape':
        return None
    solid = root.find('solid')
    grad = root.find('gradient')
    corners = root.find('corners')
    stroke = root.find('stroke')
    css = []
    if solid is not None:
        c = color(solid.get(ANDROID + 'color'))
        if c:
            css.append('background:%s' % c)
    elif grad is not None:
        start = color(grad.get(ANDROID + 'startColor'))
        end = color(grad.get(ANDROID + 'endColor'))
        center = color(grad.get(ANDROID + 'centerColor'))
        if start and end:
            angle = grad.get(ANDROID + 'angle')
            a = float(angle) if angle else 0.0
            deg = (450 - a) % 360  # Android 0 = left->right, 90 = bottom->top
            stops = [start] + ([center] if center else []) + [end]
            css.append('background:linear-gradient(%gdeg,%s)' % (deg, ','.join(stops)))
    if corners is not None:
        r = dim(corners.get(ANDROID + 'radius'))
        tl = dim(corners.get(ANDROID + 'topLeftRadius'))
        tr = dim(corners.get(ANDROID + 'topRightRadius'))
        bl = dim(corners.get(ANDROID + 'bottomLeftRadius'))
        br = dim(corners.get(ANDROID + 'bottomRightRadius'))
        if r:
            css.append('border-radius:%gpx' % r)
        elif any(v for v in (tl, tr, bl, br)):
            css.append('border-radius:%gpx %gpx %gpx %gpx' % (tl or 0, tr or 0, br or 0, bl or 0))
    if stroke is not None:
        w = dim(stroke.get(ANDROID + 'width'), 1)
        c = color(stroke.get(ANDROID + 'color'), 'transparent')
        css.append('border:%gpx solid %s' % (w, c))
    if not css:
        return None
    val = ';'.join(css)
    SHAPE_CACHE[path] = val
    return val


NINE_CACHE = {}


def nine_patch(path):
    """Crop the 1px 9-patch guide border and stretch the body."""
    base = os.path.basename(path)
    out = os.path.join('app/assets/res', base.replace('.9.png', '.png'))
    if os.path.exists(out):
        return out
    try:
        from PIL import Image
        im = Image.open(path).convert('RGBA')
        w, h = im.size
        body = im.crop((1, 1, w - 1, h - 1))
        body.save(out)
        return out
    except Exception:
        return None


def asset_url(path):
    base = os.path.basename(path)
    dst = os.path.join('app/assets/res', base.replace('.9.png', '.png'))
    if not os.path.exists(dst):
        try:
            if path.endswith('.9.png'):
                nine_patch(path)
            else:
                import shutil
                shutil.copyfile(path, dst)
        except Exception:
            return None
    return 'assets/res/' + os.path.basename(dst)


def unwrap_drawable(path, depth=0):
    """<nine-patch>/<bitmap>/single-item <layer-list> wrappers point at a real asset."""
    if not path or not path.endswith('.xml') or depth > 3:
        return path
    try:
        root = ET.parse(path).getroot()
    except Exception:
        return path
    tag = root.tag.split('}')[-1]
    if tag in ('nine-patch', 'bitmap'):
        src = root.get(ANDROID + 'src')
        kind = res_name(src)
        if kind:
            inner = find_file(kind[1])
            if inner:
                return unwrap_drawable(inner, depth + 1)
    if tag == 'layer-list':
        items = [i for i in root if i.tag.split('}')[-1] == 'item']
        if len(items) == 1:
            kind = res_name(items[0].get(ANDROID + 'drawable'))
            if kind:
                inner = find_file(kind[1])
                if inner:
                    return unwrap_drawable(inner, depth + 1)
    return path


def background(value):
    if not value:
        return None
    kind = res_name(value)
    if not kind:
        c = color(value)
        return 'background:%s' % c if c else None
    t, n = kind
    if t == 'color':
        c = color(value)
        return 'background:%s' % c if c else None
    f = find_file(n)
    if not f:
        return None
    if f.endswith('.xml'):
        return shape_css(f)
    url = asset_url(f)
    if not url:
        return None
    return "background:url('%s') center/cover no-repeat" % url


def image_src(value):
    if not value:
        return None
    kind = res_name(value)
    if not kind:
        return None
    f = find_file(kind[1])
    f = unwrap_drawable(f) if f else None
    if not f or f.endswith('.xml'):
        return None
    return asset_url(f)


def size(value):
    if value is None:
        return None
    v = value.strip()
    if v == 'match_parent':
        return '100%'
    if v == 'wrap_content':
        return 'auto'
    if v in ('0.0dp', '0dp'):
        return '0px'
    if dim(v) == 0:
        return '0px'
    d = dim(v)
    return '%gpx' % d if d is not None else None


def margins(el):
    out = []
    pairs = [('layout_marginTop', 'margin-top'), ('layout_marginBottom', 'margin-bottom'),
             ('layout_marginStart', 'margin-inline-start'),
             ('layout_marginEnd', 'margin-inline-end'),
             ('layout_marginLeft', 'margin-left'), ('layout_marginRight', 'margin-right'),
             ('layout_margin', 'margin')]
    for attr, prop in pairs:
        v = el.get(ANDROID + attr)
        if v:
            d = dim(v)
            if d is not None:
                out.append('%s:%gpx' % (prop, d))
    return out


def paddings(el):
    out = []
    pairs = [('paddingStart', 'padding-inline-start'), ('paddingEnd', 'padding-inline-end'),
             ('paddingLeft', 'padding-left'), ('paddingRight', 'padding-right'),
             ('paddingTop', 'padding-top'), ('paddingBottom', 'padding-bottom'),
             ('padding', 'padding')]
    for attr, prop in pairs:
        v = el.get(ANDROID + attr)
        if v:
            d = dim(v)
            if d is not None:
                out.append('%s:%gpx' % (prop, d))
    return out


# sample data for views that Android fills from the server
SAMPLE = [
    ('sure', 'تأكيد'), ('confirm', 'تأكيد'), ('ok', 'حسناً'), ('cancel', 'إلغاء'),
    ('nick', 'سارة'), ('name', 'سارة'), ('user_name', 'سارة'), ('tv_title', ''),
    ('time', '10:24'), ('date', '2026/01/01'), ('count', '12'), ('num', '12'),
    ('money', '1,280'), ('coin', '1,280'), ('desc', 'مرحباً بكم في كيو'),
    ('content', 'مرحباً بكم في كيو'), ('tip', ''), ('phone', '+20 100 000 0000'),
    ('id', '10001'), ('level', '12'), ('rank', '3'), ('score', '980'),
    ('status', ''), ('remark', ''), ('version', 'v1.0.0'),
]


def sample_text(el):
    i = (el.get(ANDROID + 'id') or '').lower()
    for key, val in SAMPLE:
        if key in i and val:
            return val
    return ''


TEXT_TAGS = {'TextView', 'AppCompatTextView', 'DrawableTextView', 'Button', 'AppCompatButton',
             'EditText', 'AppCompatEditText', 'EmojiTextView', 'SwitchButton', 'CheckBox'}
IMAGE_TAGS = {'ImageView', 'AppCompatImageView', 'RecycledImageView', 'RtlImageView',
              'CircleImageView', 'ShapeImageView', 'RoundImageView', 'SVGAImageView',
              'AnimationPlayerView', 'AnimationImageView'}
ROW_TAGS = {'LinearLayout', 'LinearLayoutCompat', 'RadioGroup'}
SKIP_TAGS = {'Space', 'Guideline', 'Barrier', 'requestFocus'}


def tag_of(el):
    return el.tag.split('}')[-1].split('.')[-1]


def is_row(el):
    return tag_of(el) in ROW_TAGS and el.get(ANDROID + 'orientation') == 'horizontal'


def children(el):
    return [c for c in el if tag_of(c) not in SKIP_TAGS]



# ─────────── ConstraintLayout solver ───────────
SCREEN_W, SCREEN_H = 375.0, 812.0


def _num(px):
    if not px:
        return None
    try:
        return float(px.replace('px', ''))
    except ValueError:
        return None


DIMS_CACHE = {}


def drawable_dims(path):
    """Intrinsic size of a drawable in dp (xxhdpi assets are 3x)."""
    if path in DIMS_CACHE:
        return DIMS_CACHE[path]
    try:
        from PIL import Image
        with Image.open(path) as im:
            px = im.size
        res = (round(px[0] / 3.0, 1), round(px[1] / 3.0, 1))
    except Exception:
        res = None
    DIMS_CACHE[path] = res
    return res


def intrinsic(el):
    """Approximate measured size of a wrap_content element."""
    w = size(el.get(ANDROID + 'layout_width'))
    h = size(el.get(ANDROID + 'layout_height'))
    tag = tag_of(el)
    iw = _num(w) if w not in ('auto', None, '100%') else None
    ih = _num(h) if h not in ('auto', None, '100%') else None
    if iw is not None and ih is not None:
        return iw, ih
    if tag in TEXT_TAGS:
        txt = text_of(el.get(ANDROID + 'text')) or sample_text(el) or text_of(el.get(ANDROID + 'hint'))
        ts = dim(el.get(ANDROID + 'textSize'), 14)
        pad = sum(dim(el.get(ANDROID + a), 0) or 0 for a in
                  ('paddingStart', 'paddingEnd', 'paddingLeft', 'paddingRight'))
        ww = len(txt) * ts * 0.56 + pad
        hh = ts * 1.45 + sum(dim(el.get(ANDROID + a), 0) or 0 for a in
                             ('paddingTop', 'paddingBottom'))
        return iw if iw is not None else round(ww, 1), ih if ih is not None else round(hh, 1)
    if tag == 'AppToolBar':
        pass
        return SCREEN_W, 44.0
    if tag in IMAGE_TAGS:
        return iw if iw is not None else 0.0, ih if ih is not None else 0.0
    return iw if iw is not None else 0.0, ih if ih is not None else 0.0


def constraint_boxes(el, box):
    """Resolve every child of a ConstraintLayout into an absolute rectangle."""
    bx, by, bw, bh = box
    rects = {}
    boxes = {}

    def resolve_ref(ref):
        ref = (ref or '').replace('@id/', '').replace('@+id/', '')
        return ref

    def anchor_x(ref, side):
        ref = resolve_ref(ref)
        if ref in ('', 'parent'):
            return bx if side in ('start', 'left') else bx + bw
        b = boxes.get(ref, {})
        if 'h' not in b:
            return bx if side in ('start', 'left') else bx + bw
        x, w = b['h']
        return x if side in ('start', 'left') else x + w

    def anchor_y(ref, side):
        ref = resolve_ref(ref)
        if ref in ('', 'parent'):
            return by if side == 'top' else by + bh
        b = boxes.get(ref, {})
        if 'v' not in b:
            return by if side == 'top' else by + bh
        y, h = b['v']
        return y if side == 'top' else y + h

    def get(c, *names):
        for n in names:
            v = c.get(APP + n) or c.get(n)
            if v:
                return v
        return None

    def deps(c):
        out = set()
        for n in ('layout_constraintStart_toEndOf', 'layout_constraintStart_toStartOf',
                  'layout_constraintLeft_toRightOf', 'layout_constraintLeft_toLeftOf',
                  'layout_constraintEnd_toStartOf', 'layout_constraintEnd_toEndOf',
                  'layout_constraintRight_toLeftOf', 'layout_constraintRight_toRightOf',
                  'layout_constraintTop_toBottomOf', 'layout_constraintTop_toTopOf',
                  'layout_constraintBottom_toTopOf', 'layout_constraintBottom_toBottomOf'):
            v = get(c, n)
            if v:
                r = resolve_ref(v)
                if r not in ('', 'parent'):
                    out.add(r)
        return out

    kids = children(el)

    def refs(c, names):
        out = set()
        for n in names:
            v = get(c, n)
            if v:
                r = resolve_ref(v)
                if r not in ('', 'parent'):
                    out.add(r)
        return out

    V_NAMES = ('layout_constraintTop_toBottomOf', 'layout_constraintTop_toTopOf',
               'layout_constraintBottom_toTopOf', 'layout_constraintBottom_toBottomOf')
    H_NAMES = ('layout_constraintStart_toEndOf', 'layout_constraintStart_toStartOf',
               'layout_constraintLeft_toRightOf', 'layout_constraintLeft_toLeftOf',
               'layout_constraintEnd_toStartOf', 'layout_constraintEnd_toEndOf',
               'layout_constraintRight_toLeftOf', 'layout_constraintRight_toRightOf')

    vdone, hdone = set(), set()

    for _pass in range(12):
        if len(vdone) == len(kids):
            break
        for c in kids:
            cid = resolve_ref(c.get(ANDROID + 'id'))
            if cid in vdone:
                continue
            if refs(c, V_NAMES) - vdone:
                continue
            mw, mh = intrinsic(c)
            lh = c.get(ANDROID + 'layout_height')
            fill_h = lh in ('match_parent', '0.0dp', '0dp') or dim(lh) == 0
            t_ = get(c, 'layout_constraintTop_toBottomOf', 'layout_constraintTop_toTopOf')
            t_kind = 'bottom' if get(c, 'layout_constraintTop_toBottomOf') else 'top'
            b_ = get(c, 'layout_constraintBottom_toTopOf', 'layout_constraintBottom_toBottomOf')
            b_kind = 'top' if get(c, 'layout_constraintBottom_toTopOf') else 'bottom'
            mt = dim(c.get(ANDROID + 'layout_marginTop')) or 0
            mb = dim(c.get(ANDROID + 'layout_marginBottom')) or 0
            top_edge = anchor_y(t_, t_kind) + mt if t_ else None
            bot_edge = anchor_y(b_, b_kind) - mb if b_ else None
            if top_edge is not None and bot_edge is not None and fill_h:
                y, h = top_edge, max(bot_edge - top_edge, 0)
            elif top_edge is not None and bot_edge is not None:
                h = mh
                y = top_edge + max(bot_edge - top_edge - h, 0) / 2
            elif top_edge is not None:
                y, h = top_edge, mh
            elif bot_edge is not None:
                h = mh
                y = bot_edge - h
            elif fill_h:
                y, h = by, bh
            else:
                y, h = by, mh
            boxes.setdefault(cid, {})['v'] = (y, h)
            vdone.add(cid)

    for _pass in range(12):
        if len(hdone) == len(kids):
            break
        for c in kids:
            cid = resolve_ref(c.get(ANDROID + 'id'))
            if cid in hdone:
                continue
            if refs(c, H_NAMES) - hdone:
                continue
            mw, mh = intrinsic(c)
            lw = c.get(ANDROID + 'layout_width')
            fill_w = lw in ('match_parent', '0.0dp', '0dp') or dim(lw) == 0
            s_ = get(c, 'layout_constraintStart_toEndOf', 'layout_constraintStart_toStartOf',
                     'layout_constraintLeft_toRightOf', 'layout_constraintLeft_toLeftOf')
            s_kind = 'end' if get(c, 'layout_constraintStart_toEndOf',
                                  'layout_constraintLeft_toRightOf') else 'start'
            e_ = get(c, 'layout_constraintEnd_toStartOf', 'layout_constraintEnd_toEndOf',
                     'layout_constraintRight_toLeftOf', 'layout_constraintRight_toRightOf')
            e_kind = 'start' if get(c, 'layout_constraintEnd_toStartOf',
                                    'layout_constraintRight_toLeftOf') else 'end'
            ms = dim(c.get(ANDROID + 'layout_marginStart')) or \
                dim(c.get(ANDROID + 'layout_marginLeft')) or 0
            me = dim(c.get(ANDROID + 'layout_marginEnd')) or \
                dim(c.get(ANDROID + 'layout_marginRight')) or 0
            left_edge = anchor_x(s_, s_kind) + ms if s_ else None
            right_edge = anchor_x(e_, e_kind) - me if e_ else None
            if left_edge is not None and right_edge is not None and fill_w:
                x, w = left_edge, max(right_edge - left_edge, 0)
            elif left_edge is not None and right_edge is not None:
                w = mw
                x = left_edge + max(right_edge - left_edge - w, 0) / 2
            elif left_edge is not None:
                x, w = left_edge, mw
            elif right_edge is not None:
                w = mw
                x = right_edge - w
            elif fill_w:
                x, w = bx, bw
            else:
                x, w = bx, mw
            boxes.setdefault(cid, {})['h'] = (x, w)
            hdone.add(cid)

    for c in kids:
        cid = resolve_ref(c.get(ANDROID + 'id'))
        b = boxes.get(cid, {})
        y, h = b.get('v', (by, intrinsic(c)[1]))
        x, w = b.get('h', (bx, intrinsic(c)[0]))
        rects[cid] = (x, y, w, h)
        c.set('data-rect', '%s|%s|%s|%s' % (round(x, 1), round(y, 1), round(w, 1), round(h, 1)))
    return rects




def relative_boxes(el, box):
    """Resolve RelativeLayout children (align/toEndOf/below/centerInParent ...)."""
    bx, by, bw, bh = box
    boxes = {}
    kids = children(el)

    def rid(c):
        return (c.get(ANDROID + 'id') or '').replace('@id/', '').replace('@+id/', '')

    def anchor_x(ref, side):
        if ref in ('', 'parent'):
            return bx if side == 'start' else bx + bw
        b = boxes.get(ref, {})
        if 'h' not in b:
            return bx if side == 'start' else bx + bw
        x, w = b['h']
        return x if side == 'start' else x + w

    def anchor_y(ref, side):
        if ref in ('', 'parent'):
            return by if side == 'top' else by + bh
        b = boxes.get(ref, {})
        if 'v' not in b:
            return by if side == 'top' else by + bh
        y, h = b['v']
        return y if side == 'top' else y + h

    def deps(c, axis):
        out = set()
        if axis == 'h':
            for a in ('layout_toEndOf', 'layout_toStartOf', 'layout_alignStart',
                      'layout_alignEnd', 'layout_alignLeft', 'layout_alignRight'):
                v = c.get(ANDROID + a)
                if v:
                    out.add(v.replace('@id/', ''))
        else:
            for a in ('layout_below', 'layout_above', 'layout_alignTop',
                      'layout_alignBottom', 'layout_alignBaseline'):
                v = c.get(ANDROID + a)
                if v:
                    out.add(v.replace('@id/', ''))
        return out

    def val(c, a):
        return c.get(ANDROID + a)

    vdone, hdone = set(), set()
    for _ in range(16):
        if len(vdone) == len(kids):
            break
        for c in kids:
            cid = rid(c)
            if cid in vdone or deps(c, 'v') - vdone:
                continue
            mw, mh = intrinsic(c)
            lh = val(c, 'layout_height')
            fill_h = lh in ('match_parent', '0.0dp', '0dp') or dim(lh) == 0
            mt = dim(val(c, 'layout_marginTop')) or 0
            mb = dim(val(c, 'layout_marginBottom')) or 0
            top = bot = None
            if val(c, 'layout_alignParentTop') == 'true':
                top = by + mt
            if val(c, 'layout_alignParentBottom') == 'true':
                bot = by + bh - mb
            if val(c, 'layout_below'):
                top = anchor_y(val(c, 'layout_below').replace('@id/', ''), 'bottom') + mt
            if val(c, 'layout_above'):
                bot = anchor_y(val(c, 'layout_above').replace('@id/', ''), 'top') - mb
            if val(c, 'layout_alignTop'):
                top = anchor_y(val(c, 'layout_alignTop').replace('@id/', ''), 'top') + mt
            if val(c, 'layout_alignBottom'):
                bot = anchor_y(val(c, 'layout_alignBottom').replace('@id/', ''), 'bottom') - mb
            center_v = val(c, 'layout_centerVertical') == 'true' or \
                val(c, 'layout_centerInParent') == 'true'
            if center_v and val(c, 'layout_alignParentTop') != 'true' and \
                    val(c, 'layout_alignParentBottom') != 'true':
                top = bot = None
                y = by + (bh - mh) / 2
                h = mh
            elif top is not None and bot is not None and fill_h:
                y, h = top, max(bot - top, 0)
            elif top is not None:
                y, h = top, (mh if not fill_h else mh)
            elif bot is not None:
                h = mh
                y = bot - h
            elif fill_h:
                y, h = by, bh
            else:
                y, h = by, mh
            boxes.setdefault(cid, {})['v'] = (y, h)
            vdone.add(cid)

    for _ in range(16):
        if len(hdone) == len(kids):
            break
        for c in kids:
            cid = rid(c)
            if cid in hdone or deps(c, 'h') - hdone:
                continue
            mw, mh = intrinsic(c)
            lw = val(c, 'layout_width')
            fill_w = lw in ('match_parent', '0.0dp', '0dp') or dim(lw) == 0
            ms = dim(val(c, 'layout_marginStart')) or dim(val(c, 'layout_marginLeft')) or 0
            me = dim(val(c, 'layout_marginEnd')) or dim(val(c, 'layout_marginRight')) or 0
            left = right = None
            if val(c, 'layout_alignParentStart') == 'true' or \
                    val(c, 'layout_alignParentLeft') == 'true':
                left = bx + ms
            if val(c, 'layout_alignParentEnd') == 'true' or \
                    val(c, 'layout_alignParentRight') == 'true':
                right = bx + bw - me
            if val(c, 'layout_toEndOf') or val(c, 'layout_toRightOf'):
                ref = (val(c, 'layout_toEndOf') or val(c, 'layout_toRightOf')).replace('@id/', '')
                left = anchor_x(ref, 'end') + ms
            if val(c, 'layout_toStartOf') or val(c, 'layout_toLeftOf'):
                ref = (val(c, 'layout_toStartOf') or val(c, 'layout_toLeftOf')).replace('@id/', '')
                right = anchor_x(ref, 'start') - me
            if val(c, 'layout_alignStart') or val(c, 'layout_alignLeft'):
                ref = (val(c, 'layout_alignStart') or val(c, 'layout_alignLeft')).replace('@id/', '')
                left = anchor_x(ref, 'start') + ms
            if val(c, 'layout_alignEnd') or val(c, 'layout_alignRight'):
                ref = (val(c, 'layout_alignEnd') or val(c, 'layout_alignRight')).replace('@id/', '')
                right = anchor_x(ref, 'end') - me
            center_h = val(c, 'layout_centerHorizontal') == 'true' or \
                val(c, 'layout_centerInParent') == 'true'
            if center_h and left is None and right is None:
                x = bx + (bw - mw) / 2
                w = mw
            elif left is not None and right is not None and fill_w:
                x, w = left, max(right - left, 0)
            elif left is not None:
                x, w = left, mw
            elif right is not None:
                w = mw
                x = right - w
            elif fill_w:
                x, w = bx, bw
            else:
                x, w = bx, mw
            boxes.setdefault(cid, {})['h'] = (x, w)
            hdone.add(cid)

    rects = {}
    for c in kids:
        cid = rid(c)
        b = boxes.get(cid, {})
        y, h = b.get('v', (by, intrinsic(c)[1]))
        x, w = b.get('h', (bx, intrinsic(c)[0]))
        rects[cid] = (x, y, w, h)
        c.set('data-rect', '%s|%s|%s|%s' % (round(x, 1), round(y, 1), round(w, 1), round(h, 1)))
    return rects


def render_absolute(el, ctx='col'):
    lw = size(el.get(ANDROID + 'layout_width'))
    lh = size(el.get(ANDROID + 'layout_height'))
    bw_est = _num(lw) if lw not in (None, 'auto', '100%') else SCREEN_W
    if lh not in (None, 'auto', '100%') and _num(lh):
        bh_est = _num(lh)
    else:
        # wrap_content: stack the children to estimate the item height
        est = 0.0
        for c in children(el):
            mw, mh = intrinsic(c)
            est = max(est, mh + (dim(c.get(ANDROID + 'layout_marginTop')) or 0)
                      + (dim(c.get(ANDROID + 'layout_marginBottom')) or 0))
            est2 = sum(intrinsic(x)[1] for x in children(el))
        bh_est = max(est, est2 if 'est2' in dir() else est)
    box = CURRENT.get('box') or (0.0, 0.0, bw_est, bh_est)
    rects = constraint_boxes(el, box) if tag_of(el) == 'ConstraintLayout' \
        else relative_boxes(el, box)
    styles = ['position:relative']
    bg = background(el.get(ANDROID + 'background'))
    if bg:
        styles.append(bg)
    styles += margins(el)
    styles += paddings(el)
    if ctx == 'abs':
        styles += ['width:100%', 'height:100%']
    else:
        styles.append('align-self:stretch')
        if lh not in (None, '100%', 'auto'):
            styles.append('height:%s' % lh)
        else:
            maxy = max([r[1] + r[3] for r in rects.values()] or [0])
            styles.append('height:%gpx' % max(maxy, 0))
    parts = []
    for c in children(el):
        rect = c.get('data-rect')
        if not rect:
            continue
        x, y, w, h = [float(v) for v in rect.split('|')]
        if tag_of(c) in TEXT_TAGS and (w < 6 or h < 6):
            txt = text_of(c.get(ANDROID + 'text')) or sample_text(c)
            if txt:
                fs = dim(c.get(ANDROID + 'textSize'), 14) or 14
                if w < 6:
                    w = min(box[2] - x, max(fs, len(txt) * fs * 0.62))
                if h < 6:
                    h = fs * 1.5
        inner = render(c, 'abs')
        if not inner:
            continue
        parts.append('<div style="position:absolute;left:%gpx;top:%gpx;width:%gpx;height:%gpx">%s</div>'
                     % (box[2] - x - w, y, w, h, inner))
    return '<div style="%s">%s</div>' % (';'.join(styles), ''.join(parts))


def render_constraint(el, ctx='col'):
    tag = tag_of(el)
    lw = size(el.get(ANDROID + 'layout_width'))
    lh = size(el.get(ANDROID + 'layout_height'))
    box = (0.0, 0.0, SCREEN_W, SCREEN_H)
    bw = box[2]
    rects = constraint_boxes(el, box)
    styles = ['position:relative']
    bg = background(el.get(ANDROID + 'background'))
    solid = el.get(APP + 'solidColor')
    radius = el.get(APP + 'd_radius')
    if not bg and solid:
        c = color(solid)
        if c:
            styles.append('background:%s' % c)
    if radius:
        r = dim(radius)
        if r:
            styles.append('border-radius:%gpx' % r)
    if bg:
        styles.append(bg)
    styles += margins(el)
    styles += paddings(el)
    if ctx == 'abs':
        styles.append('width:100%;height:100%')
    elif lw in (None, '100%'):
        styles.append('align-self:stretch')
    else:
        styles.append('width:%s' % lw)
    if ctx != 'abs' and lh in (None, '100%'):
        styles.append('height:%gpx' % box[3])
    elif lh == 'auto':
        styles.append('height:auto')
    else:
        styles.append('height:%s' % lh)
    parts = []
    for c in children(el):
        rect = c.get('data-rect')
        if not rect:
            continue
        x, y, w, h = [float(v) for v in rect.split('|')]
        if tag_of(c) in TEXT_TAGS and (w < 6 or h < 6):
            txt = text_of(c.get(ANDROID + 'text')) or sample_text(c)
            if txt:
                fs = dim(c.get(ANDROID + 'textSize'), 14) or 14
                if w < 6:
                    w = min(box[2] - x, max(fs, len(txt) * fs * 0.62))
                if h < 6:
                    h = fs * 1.5
        inner = render(c, 'abs')
        if not inner:
            continue
        parts.append('<div style="position:absolute;left:%gpx;top:%gpx;width:%gpx;height:%gpx">%s</div>'
                     % (bw - x - w, y, w, h, inner))
    return '<div style="%s">%s</div>' % (';'.join(styles), ''.join(parts))


def render(el, ctx='col'):
    tag = tag_of(el)
    if tag in ('ConstraintLayout', 'RelativeLayout') and el.get('data-rect') is None:
        return render_absolute(el, ctx)
    if tag in SKIP_TAGS:
        return ''
    styles = []
    w = size(el.get(ANDROID + 'layout_width'))
    h = size(el.get(ANDROID + 'layout_height'))
    weight = el.get(ANDROID + 'layout_weight')
    ratio = el.get(APP + 'layout_constraintDimensionRatio') or \
        el.get('layout_constraintDimensionRatio')

    bg = background(el.get(ANDROID + 'background'))
    solid = el.get(APP + 'solidColor')
    radius = el.get(APP + 'd_radius')
    if not bg and solid:
        c = color(solid)
        if c:
            styles.append('background:%s' % c)
    if radius:
        r = dim(radius)
        if r:
            styles.append('border-radius:%gpx' % r)
    if bg:
        styles.append(bg)
    styles += margins(el)
    styles += paddings(el)

    if ctx == 'abs':
        styles = [x for x in styles if not x.startswith(('margin-', 'margin:'))]
        styles += ['width:100%', 'height:100%', 'box-sizing:border-box']
        w = h = None
    elif w == '100%':
        # Android match_parent already excludes margins; stretch instead of width:100%
        if ctx == 'row':
            styles += ['flex:1 1 auto', 'min-width:0']
        else:
            styles.append('align-self:stretch')
    elif w:
        styles.append('width:%s' % w)
        styles.append('flex:0 0 auto' if ctx == 'row' else 'flex-shrink:0')
    if h == '100%':
        if ctx == 'col':
            styles += ['flex:1 1 auto', 'min-height:0']
        else:
            styles.append('align-self:stretch')
    elif h:
        styles.append('height:%s' % h)
    if ratio and w == '100%' and h in ('auto', '0px'):
        styles.append('aspect-ratio:%s' % ratio.replace(':', '/'))
    if weight:
        try:
            styles.append('flex:%s 1 0' % float(weight))
        except ValueError:
            pass

    alpha = el.get(ANDROID + 'alpha')
    if alpha:
        styles.append('opacity:%s' % alpha)
    vis = el.get(ANDROID + 'visibility')
    if vis == 'gone':
        return ''
    if vis == 'invisible':
        styles.append('visibility:hidden')

    if tag in TEXT_TAGS:
        txt = text_of(el.get(ANDROID + 'text')) or sample_text(el)
        ts = dim(el.get(ANDROID + 'textSize'))
        tc = color(el.get(ANDROID + 'textColor'), '#333333')
        if ts:
            styles.append('font-size:%gpx' % ts)
        if tc:
            styles.append('color:%s' % tc)
        g = el.get(ANDROID + 'gravity') or ''
        if 'center' in g:
            styles.append('text-align:center')
            styles.append('justify-content:center')
        elif 'end' in g or 'right' in g:
            styles.append('text-align:end')
            styles.append('justify-content:flex-end')
        if 'bold' in (el.get(ANDROID + 'textStyle') or ''):
            styles.append('font-weight:700')
        if el.get(ANDROID + 'singleLine') == 'true' or el.get(ANDROID + 'maxLines') == '1':
            styles += ['white-space:nowrap', 'overflow:hidden', 'text-overflow:ellipsis']
        ls = dim(el.get(ANDROID + 'lineSpacingExtra'))
        if ls:
            styles.append('line-height:%.2f' % (1.35 + ls / 20.0))
        styles += ['display:flex', 'align-items:center', 'flex-wrap:wrap',
                   'overflow-wrap:anywhere']
        if tag in ('EditText', 'AppCompatEditText'):
            styles += ['outline:none', 'border:0', 'background:transparent', 'padding:0',
                       'font-family:inherit', 'min-width:0']
            hint = text_of(el.get(ANDROID + 'hint'))
            return '<input style="%s" placeholder="%s" value="%s">' % (
                ';'.join(styles), html.escape(hint), html.escape(txt))
        return '<div style="%s">%s</div>' % (';'.join(styles),
                                             html.escape(txt).replace('\n', '<br>'))

    if tag == 'AppToolBar':
        title = text_of(el.get(APP + 'title')) or text_of(el.get('title'))
        arrow = image_src(el.get(APP + 'leftImgRes') or '@drawable/bitmap_icon_arrow_left_black')
        img = ('<img src="%s" style="width:20px;height:20px;object-fit:contain">' % arrow) \
            if arrow else ''
        right = ''
        if el.get(APP + 'hasRightTitle') == 'true':
            rtext = text_of(el.get(APP + 'rightTitle'))
            rcolor = color(el.get(APP + 'rightTitleColor')) or '#999999'
            rsize = dim(el.get(APP + 'rightTitleSize'), 16)
            if rtext:
                right = ('<span style="position:absolute;inset-inline-end:12px;font-size:%gpx;'
                         'color:%s">%s</span>' % (rsize, rcolor, html.escape(rtext)))
        line = ';border-bottom:0.5px solid #EEEEEE' if el.get(APP + 'hasLine') == 'true' else ''
        return ('<div style="display:flex;align-items:center;justify-content:center;'
                'position:relative;height:44px;width:100%;background:#fff;flex:0 0 auto%s">'
                '<span style="font-size:18px;color:#252525;font-weight:600">{}</span>'
                '<span style="position:absolute;inset-inline-start:12px;display:flex">{}</span>{}'
                '</div>').format(html.escape(title), img, right, line)

    if tag == 'MagicIndicator':
        return ('<div style="display:flex;align-items:center;justify-content:center;gap:28px;'
                'height:40px;width:100%;flex:0 0 auto"></div>')

    if tag == 'SwitchButton':
        on = el.get(APP + 'checked') == 'true'
        return ('<div style="width:44px;height:26px;border-radius:13px;background:{};position:relative">'
                '<i style="position:absolute;top:3px;{}:3px;width:20px;height:20px;border-radius:50%;'
                'background:#fff"></i></div>').format('#E8A15A' if on else '#DDD',
                                                     'right' if on else 'left')

    if tag in ('RecyclerView', 'ViewPager2', 'RtlViewPagerFixed', 'GiftPagerSelector'):
        item = REPEAT.get(CURRENT['name'])
        if item and CURRENT.get('repeat_depth', 0) < 1:
            ipath = layout_path(item[0])
            row = None
            if ipath:
                CURRENT['repeat_depth'] = CURRENT.get('repeat_depth', 0) + 1
                try:
                    row = render(ET.parse(ipath).getroot(), 'col')
                except ET.ParseError:
                    row = None
                finally:
                    CURRENT['repeat_depth'] -= 1
            if row:
                body = ''.join(row for _ in range(item[1]))
                base = ';'.join(styles)
                return '<div style="%s;overflow:auto">%s</div>' % (base, body)
        return '<div style="%s"></div>' % ';'.join(styles)

    if tag in IMAGE_TAGS:
        src = image_src(el.get(ANDROID + 'src'))
        styles.append('object-fit:contain')
        if src:
            return '<img style="%s" src="%s" alt="">' % (';'.join(styles), src)
        return '<div style="%s"></div>' % ';'.join(styles)

    if is_row(el):
        styles += ['display:flex', 'flex-direction:row', 'align-items:center']
    else:
        styles += ['display:flex', 'flex-direction:column']
    g = el.get(ANDROID + 'gravity') or ''
    if 'center_horizontal' in g or g == 'center':
        styles.append('align-items:center')
    if 'center_vertical' in g:
        styles.append('justify-content:center')
    if 'end' in g and 'center' not in g:
        styles.append('align-items:flex-end')
    if 'bottom' in g:
        styles.append('justify-content:flex-end')
    if tag in ('ScrollView', 'NestedScrollView', 'SwipeRefreshLayout', 'RecyclerView'):
        styles.append('overflow:auto')
    cctx = 'row' if is_row(el) else 'col'
    inner = ''.join(render(c, cctx) for c in children(el))
    return '<div style="%s">%s</div>' % (';'.join(styles), inner)


def layout_path(name):
    for d in LAYOUTS:
        p = os.path.join(d, name + '.xml')
        if os.path.exists(p):
            return p
    return None


def render_layout(name):
    CURRENT['name'] = name
    path = layout_path(name)
    if not path:
        return None
    try:
        tree = ET.parse(path)
    except ET.ParseError:
        return None
    is_dialog = name.startswith('dialog_')
    CURRENT['box'] = (0.0, 0.0, 300.0, 600.0) if is_dialog else None
    root = tree.getroot()
    body = render(root)
    if is_dialog or name.startswith('layout_'):
        maxy = 0.0
        for e in list(root):
            r = e.get('data-rect')
            if r:
                maxy = max(maxy, float(r.split('|')[1]) + float(r.split('|')[3]))
        if maxy > (600 if is_dialog else 0):
            for e in root.iter():
                if e.get('data-rect') is not None:
                    del e.attrib['data-rect']
            CURRENT['box'] = (0.0, 0.0, 300.0 if is_dialog else SCREEN_W, round(maxy))
            body = render(root)
    if name.startswith('dialog_'):
        return ('<div class="gen" style="width:100%%;min-height:100%%;background:rgba(0,0,0,.45);'
                'direction:rtl;display:flex;align-items:center;justify-content:center">'
                '<div style="width:300px;max-height:90%%;overflow:hidden;display:flex;'
                'flex-direction:column">%s</div></div>') % body
    return '<div class="gen" style="width:100%%;min-height:100%%;background:#fff;direction:rtl;' \
           'display:flex;flex-direction:column">%s</div>' % body


def main():
    names = sys.argv[1:]
    out = {}
    for n in names:
        h = render_layout(n)
        if h:
            out[n] = h
    print(json.dumps(out, ensure_ascii=False))


if __name__ == '__main__':
    main()
