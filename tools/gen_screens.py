"""Generate app/gen.js: every remaining res/layout screen rendered to HTML."""
import os
import re
import sys
import json
import xml.etree.ElementTree as ET

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render_layout as R

ROOT = R.ROOT
APP = os.path.join(ROOT, 'app')

# layouts that are not screens (list items, headers, tiny helpers, debug)
SKIP_PREFIX = ('item_', 'list_item_', 'layout_msg_view_holder', 'layout_widget_',
               'layout_base_list', 'layout_item_',
               'debug_', 'activity_local_music', 'activity_scan_local',
               'activity_select_country_item', 'activity_share_to_list_item',
               'activity_watch_live_list_item', 'activity_my_wallet_layout_list_item',
               'activity_my_wallet_half_layout_list_item', 'activity_gift_good_list_item',
               'activity_gift_wall_state_edit_list_item',
               'activity_lucky_bag_record_list_item',
               'activity_layout_base_list', 'activity_debug')
SKIP_EXACT = {'activity_debug_tool', 'activity_debug_play_lottie', 'activity_debug_lazy_fragment',
              'activity_test_domain', 'activity_common_web_view', 'activity_main_splash'}

DONE = {'room', 'search_room', 'room_setting', 'message_setting',
        'feedback', 'lucky_bag_receive', 'room_topic', 'user_info',
       
        'settings', 'about', 'wallet_normal',
       
        'dress_up_mall',
        'pwd_login',
       
       
        'invitation_people'}


def camel(name):
    parts = name.split('_')
    return parts[0] + ''.join(p.capitalize() for p in parts[1:])


def label_of(path):
    """Arabic toolbar title of the layout, else a readable fallback."""
    try:
        tree = ET.parse(path)
    except ET.ParseError:
        return None
    for el in tree.iter():
        t = el.get(R.APP + 'title') or el.get('android:title')
        if t:
            txt = R.text_of(t)
            if txt:
                return txt
    for el in tree.iter():
        txt = R.text_of(el.get(R.ANDROID + 'text'))
        if txt and len(txt) < 40:
            return txt
    return None


def screens():
    out = []
    for d in R.LAYOUTS:
        for f in sorted(os.listdir(d)):
            if not f.endswith('.xml'):
                continue
            name = f[:-4]
            if not name.startswith(('activity_', 'dialog_', 'fragment_', 'layout_')):
                continue
            if name.startswith(SKIP_PREFIX) or name in SKIP_EXACT:
                continue
            out.append(name)
    return sorted(set(out))


def main():
    names = screens()
    existing = open(os.path.join(APP, 'app2.js'), encoding='utf-8').read()
    gen, index, skipped = {}, [], []
    for n in names:
        base = n.split('_', 1)[1] if '_' in n else n
        if base in DONE:
            skipped.append(n)
            continue
        html = R.render_layout(n)
        if not html:
            skipped.append(n)
            continue
        key = 'gen' + camel(base)[0].upper() + camel(base)[1:]
        if key in gen:
            c = camel(base)
            key = 'gen' + n.split('_', 1)[0].capitalize() + c[0].upper() + c[1:]
        gen[key] = {'html': html}
        index.append([key, label_of(R.layout_path(n)) or n, n + '.xml', 'gen'])
    js = '/* شاشات مولّدة آلياً من res/layout — لا تُحرّر يدوياً. */\nwindow.GEN = '
    js += json.dumps(gen, ensure_ascii=False, indent=0)
    js += ';\n'
    open(os.path.join(APP, 'gen.js'), 'w', encoding='utf-8').write(js)
    json.dump(index, open(os.path.join(ROOT, 'tools', 'gen_index.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    print('generated', len(gen), 'skipped', len(skipped))


if __name__ == '__main__':
    main()
