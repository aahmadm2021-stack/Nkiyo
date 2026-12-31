/*
 * سلوك أدوات Android المخصّصة التي لا يمثّلها ملف التخطيط وحده.
 * كل قاعدة هنا مأخوذة من APK الأصلي (values/colors عبر resources.arsc، أو drawable حقيقي).
 */

import { loadLayout, mountMergeKids, relayout, textWidth } from './xmlscreen.js';

const RES = 'assets/res/';

/* PrettyIDView (com.kiyo.mobile.ui.widget.PrettyIDView.i):
 *   noLevel 0..9   → بلا شارة: النص "ID:<erbanNo>" بلون piv_noLevelColor (#FF1A1A1A هنا)
 *   10..12 → level_1، 13..15 → 2، 16..18 → 3، 19..20 → 4، 21..23 → 5، 24..29 → 6،
 *   30..37 → 7، 38..43 → 8، 44..51 → 9، 52..58 → 10، 59..70 → 11، وما فوق → 12
 *   ومع الشارة يُكتب الرقم وحده (بلا "ID:") بلون أبيض فوق شارة .9.png.
 * isSmall يستخدم pretty_id_small_level_<n>.png بدل pretty_id_level_<n>.png. */
export const PIV_NO_LEVEL_COLOR = 'rgba(26,26,26,1)';
const PLATE_RANGES = [[10, 12, 1], [13, 15, 2], [16, 18, 3], [19, 20, 4], [21, 23, 5],
  [24, 29, 6], [30, 37, 7], [38, 43, 8], [44, 51, 9], [52, 58, 10], [59, 70, 11]];

export function plateForLevel(lv) {
  const n = Number(lv);
  if (!Number.isFinite(n) || n <= 9) return null;
  for (const [from, to, plate] of PLATE_RANGES) if (n >= from && n <= to) return plate;
  return 12;
}

function prettyId(el, { id, level, hasLevel, small }) {
  const value = id == null ? '' : String(id).trim();
  const plate = hasLevel === false ? null : plateForLevel(level);
  el.classList.toggle('x-prettyid', !!plate);
  if (plate) {
    el.textContent = value;
    const file = `${small ? 'pretty_id_small_level' : 'pretty_id_level'}_${plate}.png`;
    /* الشارة 9-patch: الرقم يجلس في الشريط الأيمن بعد شعار ID (47% من العرض)،
       والارتفاع الأصلي 70px@xxhdpi = 23.3dp. */
    el.style.backgroundImage = `url("${RES}${file}")`;
    el.style.backgroundSize = '100% 100%';
    el.style.backgroundRepeat = 'no-repeat';
    el.style.color = 'rgba(255,255,255,1)';
    el.style.height = '23.3px';
    el.style.lineHeight = '23.3px';
    el.style.boxSizing = 'border-box';
    el.style.textAlign = 'left';
    el.style.paddingInlineStart = '';
    el.style.paddingInlineEnd = '';
    el.style.paddingRight = '6px';
    /* شعار ID مرسوم في يسار الشارة حتى 110/232 من عرضها؛ العرض يُحسب ليحيط بالرقم
       مع إبقاء الشعار في مكانه (الخلفية تتمدّد مع العنصر). */
    const BADGE = 110 / 232;
    el.style.paddingLeft = '0px';
    el.style.width = 'auto';
    el.style.minWidth = '0px';
    const textW = Math.ceil(el.getBoundingClientRect().width);
    const total = Math.max(77, Math.round((textW + 8) / (1 - BADGE)));
    el.style.width = total + 'px';
    el.style.paddingLeft = Math.round(total * BADGE) + 'px';
    return;
  }
  el.textContent = value ? `ID:${value}` : '';
  el.style.backgroundImage = 'none';
  el.style.color = PIV_NO_LEVEL_COLOR;
  el.style.width = '';
  el.style.minWidth = '';
  el.style.height = '';
  el.style.lineHeight = '';
  el.style.paddingLeft = '';
  el.style.paddingRight = '';
}

/* WearPreviewView / ImageView للصورة الشخصية: بلا صورة يستخدم التطبيق صورة NIM الافتراضية. */
/* صورة المستخدم في الخادم الوهمي تدرّج {bg,initial} لا رابط؛ الصورة الحقيقية رابط نصّي */
function avatar(el, { src, ring }) {
  if (ring) el.style.boxShadow = '0 0 0 3px #FFFFFF, 0 2px 8px rgba(0,0,0,.18)';
  if (src && typeof src === 'object') {
    el.style.background = src.bg || 'linear-gradient(135deg,#F57495,#7B2D8E)';
    el.style.backgroundSize = 'cover';
    el.style.backgroundPosition = 'center';
    el.style.backgroundRepeat = 'no-repeat';
    el.style.borderRadius = '50%';
    return;
  }
  el.style.backgroundImage = `url("${src || RES + 'nim_avatar_default.webp'}")`;
  el.style.backgroundSize = 'cover';
  el.style.backgroundPosition = 'center';
  el.style.backgroundRepeat = 'no-repeat';
  el.style.borderRadius = '50%';
}

/* RankTopThreeCard: يضخّم layout_rank_top_three_card_view ويضع الصور الثلاث.
 * الخلفية والتاجان والعنوان تأتي من خصائص مخصّصة في fragment_home_popular_pager.xml
 * (app:bgSrc/app:bgCrown1..3/app:title) وهي موارد الحزمة نفسها:
 *   الثروة: icon_wr_bg + icon_wr_crown_1..3 + string/wealth_rank = «قائمة الثروة»
 *   جاذبية: icon_cr_bg + icon_cr_crown_1..3 + string/charm_rank = «قائمة جاذبية» */
const RANK_CARD = {
  wealth: { bg: 'icon_wr_bg.webp', crowns: ['icon_wr_crown_1.webp', 'icon_wr_crown_2.webp', 'icon_wr_crown_3.webp'], title: 'قائمة الثروة' },
  charm: { bg: 'icon_cr_bg.webp', crowns: ['icon_cr_crown_1.webp', 'icon_cr_crown_2.webp', 'icon_cr_crown_3.webp'], title: 'قائمة جاذبية' }
};

async function rankTopThree(el, { kind, avatars }) {
  const conf = RANK_CARD[kind];
  if (!conf) return;
  const tree = await loadLayout('layout_rank_top_three_card_view');
  /* RTL: التطبيق يقلب خلفية البطاقة (ivBg.setScaleX(-1f) في الباني) وتُقلَب مراسي
     start/end، فالتاج والصورة يميناً والخلفية تنعكس */
  mountMergeKids(el, tree, { mirror: true, centerSiblings: true });
  const q = (id) => el.querySelector(`[data-id="${id}"]`);
  const paint = (node, file) => {
    if (!node) return;
    node.style.backgroundImage = `url("${RES}${file}")`;
    node.style.backgroundSize = '100% 100%';
    node.style.backgroundRepeat = 'no-repeat';
  };
  paint(q('iv_bg'), conf.bg);
  if (q('iv_bg')) q('iv_bg').style.transform = 'scaleX(-1)';
  conf.crowns.forEach((file, i) => paint(q(`iv_crown${i + 1}`), file));
  const tv = q('tv');
  if (tv) tv.textContent = conf.title;
  (avatars || []).slice(0, 3).forEach((src, i) => {
    const node = q(`iv${i + 1}`);
    if (!node) return;
    node.style.backgroundImage = `url("${src || RES + 'nim_avatar_default.webp'}")`;
    node.style.backgroundSize = 'cover';
    node.style.backgroundPosition = 'center';
    node.style.borderRadius = '50%';
  });
  relayout(el);
}


/* MagicIndicator: عنصر التبويب هو home_magic_indicator_item من الحزمة (نص 24sp، خطّ 18×4
 * برتقالي للمختار، سهم مخفي يظهر لتبويب له قائمة فرعية). المسافة بين التبويبات هي
 * حشو العنصر 8dp أفقياً. غير المختار رمادي ويفتح لونه عند الاختيار، كما في onPageSelected. */
const TAB_IDLE = '#999999';

async function magicIndicator(el, { tabs, active, variant = 'top' }) {
  const isChip = variant === 'chip';
  const tree = await loadLayout(isChip ? 'home_sub_magic_indicator_item' : 'home_magic_indicator_item');
  const box = (tree.kids || [])[0];
  if (!box) return;
  const ph = parseFloat(box.ph) || 0;
  const pv = parseFloat(box.pv) || 0;
  const h = parseFloat(box.h) || 0;
  const tvNode = (box.kids || []).find((k) => k.id === 'tv_name_ind') || {};
  const iconNode = (box.kids || []).find((k) => k.id === 'iv_start') || {};
  const iconW = parseFloat(iconNode.w) || 0;
  const arrowNode = (box.kids || []).find((k) => k.id === 'iv_arrow') || {};
  el.innerHTML = '';
  el.style.display = 'flex';
  el.style.alignItems = 'flex-start';
  el.style.overflow = 'hidden';
  (tabs || []).forEach((tab) => {
    const cell = document.createElement('div');
    cell.dataset.tab = tab.id;
    if (tab.color) cell.dataset.color = tab.color;
    cell.style.position = 'relative';
    cell.style.flex = '0 0 auto';
    cell.style.boxSizing = 'border-box';
    const labelW = Math.ceil(textWidth(tab.name, tvNode.size, tvNode.bold));
    const iconSpace = tab.icon ? iconW + (parseFloat(tvNode.ms) || 0) : 0;
    const arrowSpace = tab.arrow ? (parseFloat(arrowNode.w) || 16) + (parseFloat(arrowNode.ms) || 4) : 0;
    cell.style.width = labelW + iconSpace + arrowSpace + ph * 2 + 1 + 'px';
    cell.style.height = (h + pv * 2) + 'px';
    cell.style.paddingInline = ph + 'px';
    el.appendChild(cell);
    mountMergeKids(cell, box, { box: { w: 'wrap_content', h: String(h) } });
    const tv = cell.querySelector('[data-id="tv_name_ind"]');
    if (tv) {
      tv.textContent = tab.name || '';
      /* لون الـXML يُحفظ قبل تبديل حالات الاختيار (وإلا فقد المختار لونه) */
      if (tv.style.color) cell.dataset.fg = tv.style.color;
    }
    const icon = cell.querySelector('[data-id="iv_start"]');
    if (icon) {
      if (tab.icon) {
        icon.style.backgroundImage = `url("${tab.icon}")`;
        icon.style.backgroundSize = 'contain';
        icon.style.backgroundRepeat = 'no-repeat';
        icon.style.backgroundPosition = 'center';
      } else {
        icon.style.display = 'none';
        cell.style.paddingInline = ph + 'px';
      }
    }
    const arrow = cell.querySelector('[data-id="iv_arrow"]');
    if (arrow) {
      if (tab.arrow) {
        arrow.style.display = 'block';
        arrow.style.visibility = 'visible';
        arrow.style.width = (parseFloat(arrowNode.w) || 16) + 'px';
        arrow.style.height = (parseFloat(arrowNode.h) || 16) + 'px';
      } else {
        arrow.style.display = 'none';
      }
    }
    if (isChip) {
      /* خلفية الكبسولة تأتي من الخادم مع التصنيف؛ نستخدم اللون نفسه للحالة المختارة */
      const pill = cell.querySelector('[data-id="indicator_bg_ll"]') || cell;
      pill.style.borderRadius = '14px';
      pill.style.background = tab.color || 'transparent';
    }
  });
  setIndicatorActive(el, active);
  relayout(el);
}

/** يُظهر خطّ/لون التبويب المختار ويخفي عن البقية (MagicIndicator.onPageSelected). */
export function setIndicatorActive(host, active) {
  if (!host) return;
  host.dataset.active = active || '';
  [...host.children].forEach((cell) => {
    const on = cell.dataset.tab === active;
    const line = cell.querySelector('[data-id="view_ind"]');
    if (line) line.style.visibility = on ? 'visible' : 'hidden';
    const tv = cell.querySelector('[data-id="tv_name_ind"]');
    if (tv) {
      tv.dataset.active = on ? '1' : '';
      tv.style.color = on ? (cell.dataset.fg || '') : TAB_IDLE;
      tv.style.fontWeight = on ? '700' : '400';
    }
    if (cell.dataset.color) {
      const pill = cell.querySelector('[data-id="indicator_bg_ll"]');
      if (pill) pill.style.opacity = on ? '1' : '.55';
    }
  });
}


/* HomeItemView (item_home_live_room.xml → layout_widget_home_item.xml):
 * الغلاف في avatar_bg_iv، وبلا غلاف يضع التطبيق ic_home_room_item_placeholder؛
 * rl_tag يظهر لـ type 3 (صوتي) و6/8 (بث) مع ic_home_item_audio / ic_home_item_live
 * وcountTv = onlineNum؛ iv_national_flag لعلم الدولة؛ iv_pk لحالة PK. */
function homeItem(el, { cover, roomType, online, flag, pk }) {
  const root = el.parentElement || el;
  const q = (id) => root.querySelector(`[data-id="${id}"]`);
  const iv = q('avatar_bg_iv') || el;
  /* الغلاف في الخادم الوهمي تدرّج CSS لا رابط صورة */
  /* !important لأن applyBg في المحرّك يعيد كتابة الخلفية عند relayout */
  const bgCss = cover && /^(linear-gradient|radial-gradient|#|rgb)/.test(String(cover))
    ? String(cover)
    : `url("${cover || RES + 'ic_home_room_item_placeholder.webp'}") center/cover no-repeat`;
  iv.style.setProperty('background', bgCss, 'important');

  const t = Number(roomType);
  const isAudio = t === 3;
  const isLive = t === 6 || t === 8;
  const rl = q('rl_tag');
  if (rl) rl.style.setProperty('display', 'none', 'important');
  const title = q('tv_user_title');
  if (title) title.style.setProperty('overflow', 'hidden', 'important');

  /* كبسولة النوع/العدد تُبنى كعنصر جديد: عناصر المحرّك يعاد تموضعها بعد الأدوات،
     فما نُنشئه هنا يبقى حيث نضعه. rl_tag يبقى مخفياً. */
  const pill = root.querySelector('.x-home-pill');
  if (pill) pill.remove();
  if (isAudio || isLive) {
    const box = document.createElement('div');
    box.className = 'x-home-pill';
    box.style.cssText = 'position:absolute;left:12px;bottom:11px;display:flex;align-items:center;'
      + 'padding:2px 5px 2px 2px;background:rgba(0,0,0,0.2);border-radius:12px;z-index:3';
    const icon = document.createElement('i');
    icon.style.cssText = 'display:block;width:12px;height:12px;margin-inline-end:3px;background:'
      + `url("${RES}${isAudio ? 'ic_home_item_audio.webp' : 'ic_home_item_live.webp'}") center/contain no-repeat`;
    const num = document.createElement('span');
    num.textContent = online == null ? '' : String(online);
    num.style.cssText = 'font-size:12px;line-height:1;color:#fff';
    box.append(icon, num);
    root.appendChild(box);
    /* عرض العنوان يضبطه المحرّك عند موضع rl_tag المخفي (87px)، فنفرض حداً أدنى
       وحشواً يسارياً بقدر الكبسولة (الحشو لا يمسّه المحرّك). */
    if (title) {
      const cardW = Math.round(root.getBoundingClientRect().width);
      title.style.minWidth = Math.max(0, cardW - 24) + 'px';
      title.style.paddingLeft = (box.offsetWidth + 8) + 'px';
      title.style.boxSizing = 'border-box';
      title.style.overflow = 'hidden';
      title.style.textOverflow = 'ellipsis';
    }
  }
  const fl = q('iv_national_flag');
  if (fl) {
    if (flag) {
      fl.style.display = 'block';
      fl.style.backgroundImage = `url("/api/flag/${encodeURIComponent(flag)}.svg")`;
      fl.style.backgroundSize = 'cover';
      fl.style.backgroundPosition = 'center';
      fl.style.borderRadius = '2px';
    } else {
      fl.style.display = 'none';
    }
  }

  const pkEl = q('iv_pk');
  if (pkEl) {
    pkEl.style.display = pk ? 'block' : 'none';
    if (pk) {
      pkEl.style.backgroundImage = `url("${RES}ic_pk.webp")`;
      pkEl.style.backgroundSize = 'contain';
      pkEl.style.backgroundRepeat = 'no-repeat';
    }
  }
}

/* UserSexView: شارة مستديرة 39×18 تجمع الجنس والعمر (باني الشارة في APK:
   خلفية #FF6FA8 للأنثى و#5AB9F5 للذكر، أيقونة 10dp ثم العمر بخط أبيض 10dp). */
function sexBadge(el, { sex, age }) {
  const female = String(sex || '').toLowerCase().startsWith('f') || sex === 0 || sex === '0';
  el.style.background = female
    ? 'linear-gradient(90deg,#FF8FC0,#FF5C9E)'
    : 'linear-gradient(90deg,#7FD3FF,#3FA9F5)';
  el.style.borderRadius = '9px';
  el.style.display = 'flex';
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';
  el.style.gap = '2px';
  el.style.color = '#FFFFFF';
  el.style.fontSize = '10px';
  el.style.fontWeight = '600';
  el.style.overflow = 'hidden';
  el.textContent = '';
  const icon = document.createElement('span');
  icon.textContent = female ? '♀' : '♂';
  icon.style.fontSize = '11px';
  icon.style.lineHeight = '1';
  const num = document.createElement('span');
  num.textContent = age == null ? '' : String(age);
  num.style.lineHeight = '1';
  el.append(icon, num);
}

/* BannerView: خلفية الغلاف (تدرّج في الخادم الوهمي، أو رابط صورة حقيقي) */
function banner(el, { src }) {
  if (!src) return;
  if (typeof src === 'string' && !src.startsWith('linear-gradient') && !src.startsWith('#')) {
    el.style.backgroundImage = `url("${src}")`;
    el.style.backgroundSize = 'cover';
    el.style.backgroundPosition = 'center';
  } else {
    el.style.background = String(src);
  }
}

/* RecycledImageView لعلم الدولة: 26×18 بزوايا 3dp */
function flag(el, { src }) {
  if (!src) return;
  el.style.backgroundImage = `url("${src}")`;
  el.style.backgroundSize = 'cover';
  el.style.backgroundPosition = 'center';
  el.style.backgroundRepeat = 'no-repeat';
  el.style.borderRadius = '3px';
}

/* AudioMicroView: مقعد الغرفة الصوتية — الإطار يُضبط برمجياً في التطبيق
   (الحجم، ظهور الاسم، إخفاء طبقات الزينة) فلا تكفي مراسي XML */
function seat(el, { avatar: av, nick, boss, muted, empty }) {
  const item = el.closest('.x-rv-item') || el.parentElement;
  const q = (id) => item && item.querySelector(`[data-id="${id}"]`);
  for (const id of ['iv_avatar_transition', 'iv_avatar_background', 'up_image', 'lock_image',
    'svga_wear', 'iv_info_mask', 'iv_close_micro_state', 'iv_micro_dynamic', 'dt_strike',
    'tv_diamond_count', 'rv_contribute', 'video_container', 'group_loading']) {
    const t = q(id);
    if (t) t.style.display = 'none';
  }
  const info = q('group_info');
  if (info) {
    Object.assign(info.style, {
      display: 'block', position: 'absolute', left: '0', right: '0',
      width: 'auto', height: 'auto', top: '62px', margin: '0'
    });
  }
  const img = q('iv_avatar');
  if (img) {
    Object.assign(img.style, {
      display: 'block', width: '57px', height: '57px',
      left: '50%', marginLeft: '-28.5px', top: '2px',
      borderRadius: '50%', backgroundSize: 'cover', backgroundPosition: 'center',
      border: boss ? '2px solid #F7C948' : '2px solid rgba(255,255,255,0.45)',
      background: empty ? 'rgba(255,255,255,0.12)'
        : ((av && av.bg) || 'linear-gradient(135deg,#8E8E93,#5A5A5F)')
    });
  }
  const nk = q('tv_nick');
  if (nk) {
    nk.textContent = nick || '';
    Object.assign(nk.style, {
      display: 'block', color: '#FFFFFF', textAlign: 'center',
      left: '0', right: '0', width: 'auto', marginLeft: '0', marginRight: '0',
      top: '62px', height: 'auto'
    });
  }
  const host = q('dt_host_tab');
  if (host) host.style.display = boss ? 'block' : 'none';
  const guest = q('dt_guest_tab');
  if (guest) guest.style.display = 'none';
  if (muted) el.style.opacity = '0.55';
}

/* فراغ يُقاس برمجياً في التطبيق (Space قبل الرأس) */
function size(el, { h, w }) {
  /* الكتابة على العقدة لا على الستايل: resolveBoxes يعيد حساب wrap_content */
  if (el._node) {
    if (h != null) el._node.h = String(h);
    if (w != null) el._node.w = String(w);
  }
  if (h != null) el.style.height = `${h}px`;
  if (w != null) el.style.width = `${w}px`;
}

/* RechargeView: شبكة حزم الشحن في المحفظة — تُبنى برمجياً في التطبيق لا من XML */
function rechargeGrid(el, { items = [], pick } = {}) {
  if (el._node) el._node.h = 'wrap_content';
  Object.assign(el.style, {
    height: 'auto', display: 'grid', gap: '10px',
    gridTemplateColumns: 'repeat(3, 1fr)', padding: '0 12px 12px', direction: 'rtl'
  });
  el.innerHTML = items.map((p) => `<button class="x-rchg" data-gold="${p.gold}">
      <span class="x-rchg-gold">${Number(p.gold).toLocaleString('en-US')}</span>
      <span class="x-rchg-dia"><bdi dir="ltr">+${Number(p.diamond).toLocaleString('en-US')}</bdi> <i class="x-dia"></i></span>
      ${p.tag ? `<span class="x-rchg-tag">${p.tag}</span>` : ''}
      <span class="x-rchg-price">${p.price} ر.س</span>
    </button>`).join('');
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-gold]');
    if (!b) return;
    const gold = Number(b.dataset.gold);
    if (typeof pick === 'function') pick(gold);
    el.dispatchEvent(new CustomEvent('x-recharge', { bubbles: true, detail: { gold } }));
  });
}

const RULES = { prettyId, avatar, rankTopThree, magicIndicator, homeItem, sexBadge, banner, flag, seat, size, rechargeGrid };

export async function applyWidgets(byId, widgets = {}, data = {}) {
  const get = (path) => (path == null ? undefined
    : String(path).split('.').reduce((o, k) => (o == null ? undefined : o[k]), data));
  /* قيمة تبدأ بـ $ حرفية لا مسار بيانات (مثل $wealth) */
  /* الأرقام وقيم $ حرفية، وما عداها مسار بيانات */
  const arg = (v) => (typeof v === 'number' ? v
    : typeof v === 'string' && v.startsWith('$') ? v.slice(1) : get(v));
  const pending = [];
  for (const [id, spec] of Object.entries(widgets)) {
    const el = byId.get(id);
    const rule = RULES[spec.type];
    if (!el || !rule) continue;
    const args = {};
    for (const [k, v] of Object.entries(spec)) {
      if (k !== 'type') args[k] = arg(v);
    }
    pending.push(rule(el, args));
  }
  await Promise.all(pending);
}
