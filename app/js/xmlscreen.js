/*
 * محرّك عرض تخطيطات Android (XML) داخل المتصفح.
 * يقرأ الشجرة المولّدة من tools/build_screens.py ويعيد بناءها بنفس المقاسات
 * والهوامش والألوان والنصوص والأصول المستخرجة من الحزمة (لا محتوى مُخترع).
 *
 * المدعوم: ConstraintLayout (قيود الوالد/الشقيق، 0dp، bias، النسبة)، LinearLayout (أوزان/gravity)،
 * FrameLayout/merge (تراكب)، RelativeLayout (قواعد أساسية)، ScrollView، RecyclerView (منطقة بيانات)،
 * TextView/Button/EditText، ImageView (webp/png/vector)، الخلفيات shape/selector/layer-list.
 */

import { mountSVGA, stopSVGAIn } from './svga.js';

const TEXTY = new Set(['TextView', 'AppCompatTextView', 'Button', 'AppCompatButton', 'MarqueeTextView',
  'DrawableTextView', 'NickNameView', 'PrettyIDView', 'EditText', 'AppCompatEditText', 'CheckedTextView',
  'SwitchCompat', 'Switch', 'CheckBox', 'RadioButton']);
/* حاويات يقيسها التطبيق الأصلي وقت التشغيل: 0dp بمرساة واحدة تعني «املأ المتبقي» */
const MIRROR_ROOT = /(?:^|[?&])mirror=1/.test(location.search);

const PAGERY = new Set(['ViewPager2', 'BannerViewPager', 'ViewPager', 'RecyclerView',
  'ViewFlipper', 'SmartRefreshLayout', 'VpSwipeRefreshLayout', 'NestedScrollView']);

const IMAGY = new Set(['ImageView', 'AppCompatImageView', 'RecycledImageView', 'RtlImageView', 'SVGAImageView',
  'ShapeableImageView', 'RecycledShapeableImageView', 'CircleImageView', 'SimpleDraweeView',
  'AppCompatImageButton', 'ImageButton']);

let _mctx = null;
function measureTextWidth(t, size, bold) {
  if (!t) return 0;
  if (!_mctx) _mctx = document.createElement('canvas').getContext('2d');
  _mctx.font = `${bold ? '700' : '400'} ${size}px system-ui, "Segoe UI", Roboto, sans-serif`;
  return _mctx.measureText(t).width;
}

const num = (v) => {
  if (v == null) return null;
  const s = String(v);
  if (s.endsWith('%')) return s;
  const f = parseFloat(s);
  return Number.isFinite(f) ? f : null;
};
const isFixed = (v) => typeof num(v) === 'number' && num(v) > 0;
const isMatch = (v) => v === 'match_parent' || v === 'fill_parent';

function margins(n) {
  return {
    ms: num(n.ms) ?? num(n.ml) ?? num(n.mh) ?? num(n.m) ?? 0,
    me: num(n.me) ?? num(n.mr) ?? num(n.mh) ?? num(n.m) ?? 0,
    mt: num(n.mt) ?? num(n.mv) ?? num(n.m) ?? 0,
    mb: num(n.mb) ?? num(n.mv) ?? num(n.m) ?? 0
  };
}

function applyBoxSpacing(el, n) {
  const m = margins(n);
  if (m.mt) el.style.marginTop = m.mt + 'px';
  if (m.mb) el.style.marginBottom = m.mb + 'px';
  if (m.ms) el.style.marginInlineStart = m.ms + 'px';
  if (m.me) el.style.marginInlineEnd = m.me + 'px';
  const pl = num(n.pl) ?? num(n.ps) ?? num(n.ph) ?? num(n.p);
  const pr = num(n.pr) ?? num(n.pe) ?? num(n.ph) ?? num(n.p);
  const pt = num(n.pt) ?? num(n.pv) ?? num(n.p);
  const pb = num(n.pb) ?? num(n.pv) ?? num(n.p);
  if (pl) el.style.paddingInlineStart = pl + 'px';
  if (pr) el.style.paddingInlineEnd = pr + 'px';
  if (pt) el.style.paddingTop = pt + 'px';
  if (pb) el.style.paddingBottom = pb + 'px';
}

/* في التدفّق لا يحسب أحد المقاسات: نأخذها من XML كما هي */
function applyFlowSizes(el, n) {
  /* match_parent مع هوامش: العرض المتاح = عرض الأب ناقص الهوامش (كما يفعل Android) */
  const fm = margins(n);
  const fillW = fm.ms + fm.me ? `calc(100% - ${fm.ms + fm.me}px)` : '100%';
  const fillH = fm.mt + fm.mb ? `calc(100% - ${fm.mt + fm.mb}px)` : '100%';
  const w = n.wp ? `${+n.wp * 100}%` : isFixed(n.w) ? num(n.w) + 'px' : isMatch(n.w) ? fillW : null;
  const h = n.hp ? `${+n.hp * 100}%` : isFixed(n.h) ? num(n.h) + 'px' : isMatch(n.h) ? fillH : null;
  if (w) el.style.width = w;
  if (h) el.style.height = h;
  if (n.ratio && !n.kids) {
    const m = String(n.ratio).match(/([\d.]+)\s*:\s*([\d.]+)/);
    if (m) el.style.aspectRatio = `${m[1]} / ${m[2]}`;
  }
  if (n.maxw) el.style.maxWidth = num(n.maxw) + 'px';
  if (n.maxh) el.style.maxHeight = num(n.maxh) + 'px';
}

/* ألوان Android تُكتب #AARRGGBB والمتصفح يقرأ #RRGGBBAA — نحوّلها لتصحيح أي بيانات قديمة */
export function cssColor(v) {
  if (typeof v !== 'string') return v;
  const m = /^#([0-9a-fA-F]{8})$/.exec(v.trim());
  if (!m) return v;
  const h = m[1];
  const a = parseInt(h.slice(0, 2), 16);
  const r = parseInt(h.slice(2, 4), 16);
  const g = parseInt(h.slice(4, 6), 16);
  const b = parseInt(h.slice(6, 8), 16);
  return `rgba(${r},${g},${b},${(a / 255).toFixed(3)})`;
}

function applyBg(el, n) {
  if (!n.bg) return;
  if (typeof n.bg === 'string') el.style.background = cssColor(n.bg);
  else Object.assign(el.style, n.bg);
}

function applyVisibility(el, n) {
  if (n.vis === 'gone') el.style.display = 'none';
  else if (n.vis === 'invisible') el.style.visibility = 'hidden';
}

function gravityToFlex(g) {
  if (!g) return null;
  const out = { justify: null, align: null };
  if (/center/.test(g)) out.justify = out.align = 'center';
  if (/right|end/.test(g) && !/center/.test(g)) out.justify = 'flex-end';
  if (/left|start/.test(g) && !/center/.test(g)) out.justify = 'flex-start';
  if (/top/.test(g)) out.align = 'flex-start';
  if (/bottom/.test(g)) out.align = 'flex-end';
  return out;
}

/* ---------- نصوص ---------- */
function renderText(n) {
  const el = document.createElement('div');
  el.className = 'x-text';
  el.textContent = n.text ?? n.hint ?? '';
  const size = num(n.size) ?? 14;
  el.style.fontSize = size + 'px';
  if (n.color) el.style.color = cssColor(n.color);
  if (n.bold) el.style.fontWeight = '700';
  el.style.lineHeight = '1.25';
  el.style.wordBreak = 'break-word';
  el.style.whiteSpace = n.lines && n.lines !== '1' ? 'pre-wrap' : 'nowrap';
  const g = gravityToFlex(n.gravity);
  if (g) {
    el.style.display = 'flex';
    el.style.alignItems = g.align || 'center';
    el.style.justifyContent = g.justify || 'flex-start';
    el.style.textAlign = g.justify === 'center' ? 'center' : (g.justify === 'flex-end' ? 'end' : 'start');
  }
  if (n.lines && n.lines !== '1') {
    el.style.display = '-webkit-box';
    el.style.webkitLineClamp = n.lines;
    el.style.webkitBoxOrient = 'vertical';
    el.style.overflow = 'hidden';
  }
  applyBg(el, n);
  return el;
}

/* ---------- صور ---------- */
function renderImage(n) {
  if (n.svg) {
    const box = document.createElement('div');
    box.className = 'x-img x-svg';
    box.innerHTML = n.svg;
    const svg = box.firstElementChild;
    svg.style.width = '100%';
    svg.style.height = '100%';
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    return box;
  }
  if (n.src) {
    const img = document.createElement('img');
    img.className = 'x-img';
    img.src = n.src;
    img.alt = n.id || '';
    img.loading = 'lazy';
    img.style.objectFit = 'contain';
    img.style.display = 'block';
    img.style.width = '100%';
    img.style.height = '100%';
    return img;
  }
  const ph = document.createElement('div');
  ph.className = 'x-img x-missing';
  return ph;
}

/* SVGAImageView: مضيف يشغّل الملف الأصلي عبر مشغّل SVGA (js/svga.js) */
function renderSVGA(n) {
  const host = document.createElement('div');
  host.className = 'x-img x-svgaimageview';
  host.dataset.svgaSrc = n.svga.src;
  if (n.svga.loop) host.dataset.svgaLoop = String(n.svga.loop);
  if (n.svga.auto === false) host.dataset.svgaAuto = 'false';
  if (n.scale && /CENTER_CROP/i.test(n.scale)) host.dataset.svgaMode = 'AspectFill';
  return host;
}

/* سلسلة رأسية بسيطة: كل العناصر مرساتها العلوية parent أو الشقيق السابق، والعرض كامل/تلقائي */
function isSimpleChain(n) {
  const kids = n.kids || [];
  if (!kids.length || kids.length > 40) return false;
  let prev = 'parent';
  for (const k of kids) {
    const c = k.c || {};
    if (c.bb === 'parent' || c.bt) return false;          // مراسي سفلية = ليست سلسلة
    const top = c.tt || c.tb;
    if (!top) return false;
    if (top !== 'parent' && top !== prev) return false;    // يقفز فوق شقيق
    const fullW = isMatch(k.w) || (num(k.w) === 0 && (c.ss || c.ll) === 'parent' && (c.ee || c.rr) === 'parent');
    const autoW = k.w === 'wrap_content' && (c.ss || c.ll) === 'parent' && (c.ee || c.rr) === 'parent';
    if (!fullW && !autoW) return false;
    if (k.ratio) return false;
    prev = k.id;
  }
  return true;
}

/* ---------- بناء العقدة ---------- */
function renderNode(n, ctx) {
  let el;
  const hasKids = !!n.kids;
  if (n.svga) el = renderSVGA(n);
  else if (TEXTY.has(n.t)) el = renderText(n);
  else if ((IMAGY.has(n.t) || n.svg || n.src) && !hasKids) el = renderImage(n);
  else el = document.createElement('div');

  el._node = n;
  el.classList.add('x-' + n.t.toLowerCase().replace(/[^a-z0-9_-]/g, ''));
  if (n.id) el.dataset.id = n.id;
  if (n.cls) el.dataset.cls = n.cls;
  el.dataset.tag = n.t;

  const absolute = ctx.mode === 'absolute' || ctx.mode === 'frame';
  if (absolute) el.style.position = 'absolute';
  /* في الوضع المطلق نحسب الهوامش بأنفسنا؛ تطبيقها في CSS يضاعف الإزاحة */
  if (ctx.mode === 'absolute') {
    const pl = num(n.pl) ?? num(n.ps) ?? num(n.ph) ?? num(n.p);
    const pr = num(n.pr) ?? num(n.pe) ?? num(n.ph) ?? num(n.p);
    const pt = num(n.pt) ?? num(n.pv) ?? num(n.p);
    const pb = num(n.pb) ?? num(n.pv) ?? num(n.p);
    if (pl) el.style.paddingInlineStart = pl + 'px';
    if (pr) el.style.paddingInlineEnd = pr + 'px';
    if (pt) el.style.paddingTop = pt + 'px';
    if (pb) el.style.paddingBottom = pb + 'px';
  } else {
    applyBoxSpacing(el, n);
    applyFlowSizes(el, n);
  }

  if (hasKids) {
    if (n.t === 'LinearLayout' || n.t === 'LinearLayoutCompat' || n.t === 'RadioGroup') {
      const horiz = n.orient === 'horizontal';
      el.classList.add('x-ll');
      el.style.display = 'flex';
      el.style.flexDirection = horiz ? 'row' : 'column';
      const g = gravityToFlex(n.gravity);
      if (g) {
        el.style.justifyContent = horiz ? (g.justify || 'flex-start') : (g.align || 'flex-start');
        el.style.alignItems = horiz ? (g.align || 'stretch') : (g.justify || 'stretch');
      }
      n.kids.forEach((k) => {
        const kEl = renderNode(k, { mode: 'flow' });
        const w = num(k.weight);
        if (w > 0) {
          kEl.style.flex = `${w} 1 0`;
          kEl.style.minWidth = '0';
          kEl.style.minHeight = '0';
        }
        /* layout_gravity="center" في LinearLayout يوسّط على المحور المتعامد */
        const lg = k.lgravity || '';
        if (lg && !kEl.style.flex) {
          const centered = horiz
            ? /center_vertical|^center$/.test(lg)
            : /center_horizontal|^center$/.test(lg);
          if (centered) {
            kEl.style.alignSelf = 'center';
            /* .x-ll الرأسية block لا flex: التوسيط يحتاج هوامش تلقائية */
            if (!horiz) kEl.style.marginInline = 'auto';
          }
        }
        el.appendChild(kEl);
      });
    } else if (n.t === 'ScrollView' || n.t === 'NestedScrollView' || n.t === 'ObservableScrollView' ||
               n.t === 'HorizontalScrollView') {
      el.classList.add('x-scroll');
      el.style.overflowY = 'auto';
      el.style.overflowX = n.t === 'HorizontalScrollView' ? 'auto' : 'hidden';
      n.kids.forEach((k) => el.appendChild(renderNode(k, { mode: 'flow' })));
    } else if (n.t === 'RelativeLayout' && n.kids.some((k) => k.c)) {
      el.classList.add('x-cl');
      if (!absolute) el.style.position = 'relative';
      el._node = n;
      n.kids.forEach((k) => el.appendChild(renderNode(k, { mode: 'absolute' })));
    } else if (n.t === 'ConstraintLayout' || n.t === 'ConstraintLayout2') {
      if (isSimpleChain(n)) {
        el.classList.add('x-chain');
        if (!absolute) el.style.position = 'relative';
        el.style.display = 'flex';
        el.style.flexDirection = 'column';
        n.kids.forEach((k) => {
          const kEl = renderNode(k, { mode: 'flow' });
          if (k.c?.ss === 'parent' && k.c?.ee === 'parent' && k.w === 'wrap_content') kEl.style.alignSelf = 'center';
          el.appendChild(kEl);
        });
      } else {
        el.classList.add('x-cl');
        if (!absolute) el.style.position = 'relative';
        el._node = n;
        n.kids.forEach((k) => el.appendChild(renderNode(k, { mode: 'absolute' })));
      }
    } else if (n.t === 'merge') {
      /* merge شفّاف: أبناؤه يُرتّبون داخل الأب مباشرة */
      el.classList.add('x-merge');
      el.style.display = 'contents';
      n.kids.forEach((k) => el.appendChild(renderNode(k, { mode: 'flow' })));
    } else if (n.t === 'CoordinatorLayout' || n.t === 'AppBarLayout' ||
               n.t === 'VpSwipeRefreshLayout' || n.t === 'SwipeRefreshLayout') {
      el.classList.add('x-coord');
      el.style.display = 'flex';
      el.style.flexDirection = 'column';
      n.kids.forEach((k) => {
        const kEl = renderNode(k, { mode: 'flow' });
        if (isMatch(k.h)) {
          kEl.style.flex = '1 1 auto';
          kEl.style.minHeight = '0';
        }
        if (isMatch(k.w)) kEl.style.width = '100%';
        el.appendChild(kEl);
      });
    } else if (n.t === 'RecyclerView') {
      el.classList.add('x-rv');
      el.dataset.dataArea = '1';
      n.kids.forEach((k) => el.appendChild(renderNode(k, { mode: 'flow' })));
    } else if (n.kids.some((k) => k.c)) {
      /* حاوية مخصّصة (CollapsingToolbarLayout, ViewGroup...) أبناؤها بقيود */
      el.classList.add('x-cl');
      if (!absolute) el.style.position = 'relative';
      el._node = n;
      n.kids.forEach((k) => el.appendChild(renderNode(k, { mode: 'absolute' })));
    } else {
      el.classList.add('x-fl');
      if (!absolute) el.style.position = 'relative';
      /* الطفل المطلق يُقاس على صندوق الحشو لا صندوق المحتوى: 100% تفيض بالحشو */
      const pPl = num(n.pl) ?? num(n.ps) ?? num(n.ph) ?? num(n.p) ?? 0;
      const pPr = num(n.pr) ?? num(n.pe) ?? num(n.ph) ?? num(n.p) ?? 0;
      n.kids.forEach((k) => {
        const kEl = renderNode(k, { mode: 'frame' });
        if (isMatch(k.w) && (pPl || pPr)) {
          kEl.style.width = `calc(100% - ${pPl + pPr}px)`;
          if (!kEl.style.insetInlineStart && !kEl.style.left) kEl.style.insetInlineStart = pPl + 'px';
        }
        const lg = k.lgravity || '';
        if (lg) {
          const tr = [];
          if (/center_horizontal/.test(lg) || lg === 'center') {
            kEl.style.insetInlineStart = '50%';
            tr.push('translateX(50%)');
          }
          if (/center_vertical/.test(lg) || lg === 'center') {
            kEl.style.top = '50%';
            tr.push('translateY(-50%)');
          }
          if (/right|end/.test(lg)) kEl.style.insetInlineEnd = '0';
          if (/left|start/.test(lg)) kEl.style.insetInlineStart = '0';
          if (/bottom/.test(lg)) kEl.style.bottom = '0';
          if (/top/.test(lg)) kEl.style.top = '0';
          if (tr.length) kEl.style.transform = tr.join(' ');
        }
        el.appendChild(kEl);
      });
    }
  }

  applyBg(el, n);
  applyVisibility(el, n);
  if (n.ratio && !hasKids) {
    const [a, b] = String(n.ratio).split(':').map(Number);
    if (a && b) el.style.aspectRatio = `${a}/${b}`;
  }
  return el;
}

/* ---------- حلّ القيود ---------- */
function resolveBoxes(container, n) {
  const kids = Array.from(container.children);
  /* المطابقة بالمعرّف أولاً: الشاشة قد تُضيف عناصر إلى الحاوية فتنزاح الفهارس */
  const byIdNodes = new Map();
  (n.kids || []).forEach((k) => { if (k.id) byIdNodes.set(k.id, k); });
  const nodes = kids.map((el, i) => ({
    el,
    n: (el.dataset.id && byIdNodes.get(el.dataset.id)) || (n.kids || [])[i] || {}
  }));
  const byId = new Map();
  nodes.forEach(({ el, n: kn }) => { if (kn.id) byId.set(kn.id, { el, kn }); });
  const rtl = getComputedStyle(container).direction === 'rtl';
  /* حاوية تريد انعكاس RTL كاملاً (مراسي start/end) مع بقاء بقية الشاشة على LTR */
  const mirror = container.dataset.mirror === '1'
    || !!container.closest('[data-mirror="1"]');
  /* توسيط شقيق على شقيق (تاج فوق صورة) سلوك مقصود في RankTopThreeCard فقط:
     تعميمه على كل التخطيطات قيس فأساء إلى 4 تخطيطات دون مقابل */
  const centerSib = container.dataset.centerSiblings === '1';
  const W = () => {
    const cs = getComputedStyle(container);
    const pl = parseFloat(cs.paddingInlineStart) || 0;
    const pr = parseFloat(cs.paddingInlineEnd) || 0;
    return Math.max(0, (container.clientWidth || 375) - pl - pr);
  };
  const OFF = () => {
    const cs = getComputedStyle(container);
    const pl = parseFloat(cs.paddingInlineStart) || 0;
    const pt = parseFloat(cs.paddingTop) || 0;
    return { x: pl, y: pt };
  };

  const setSize = () => {
    nodes.forEach(({ el, n: kn }) => {
      const m = margins(kn);
      const c = kn.c || {};
      const bothParent = (c.ss || c.ll) === 'parent' && (c.ee || c.rr) === 'parent';
      const bothV = c.tt === 'parent' && c.bb === 'parent';

      let w = null;
      let h = null;
      if (kn.wp) w = Math.round(W() * parseFloat(kn.wp));
      else if (isFixed(kn.w)) w = num(kn.w);
      else if (isMatch(kn.w)) w = W() - m.ms - m.me;
      else if (num(kn.w) === 0 && bothParent) w = W() - m.ms - m.me;

      if (kn.hp) h = Math.round((container.clientHeight || 0) * parseFloat(kn.hp)) || null;
      else if (isFixed(kn.h)) h = num(kn.h);
      else if (num(kn.h) === 0 && bothV && container.clientHeight) h = container.clientHeight - m.mt - m.mb;
      /* match_parent في ConstraintLayout = ملء صندوق الأب (المرساتان إلى الوالد) */
      else if (isMatch(kn.h) && bothV && container.clientHeight) h = container.clientHeight - m.mt - m.mb;
      /* match_parent بلا مراسٍ (خلفية البطاقة) = ملء الأب أيضاً، كما يفعل ConstraintLayout */
      else if (isMatch(kn.h)) h = '100%';
      /* 0dp بلا مرساتَي الطرفين = صفر في ConstraintLayout الحقيقي */
      else if (num(kn.h) === 0) h = 0;

      /* النسبة تحكم البُعد الناقص حتى لو كان 0dp (match_constraint) */
      if (kn.ratio) {
        const rs = String(kn.ratio);
        const mm = rs.match(/([HV])?[^0-9]*([\d.]+)\s*:\s*([\d.]+)/i);
        const vertical = (mm && mm[1] && mm[1].toUpperCase() === 'V');
        const ra = mm ? Number(mm[2]) : 0;
        const rb = mm ? Number(mm[3]) : 0;
        if (ra && rb) {
          if (!vertical) { if (!w) w = W() - m.ms - m.me; h = 'auto'; }
          else { if (!h) h = container.clientHeight ? container.clientHeight - m.mt - m.mb : 'auto'; w = 'auto'; }
          el.style.aspectRatio = `${ra}/${rb}`;
        }
      }

      if (w == null && TEXTY.has(kn.t)) {
        /* النص يُقاس بالمتصفح: قد يكون فارغاً في XML ويُملأ بالربط لاحقاً */
        w = 'max-content';
      }
      /* 0dp صريح = صفر، إلا إذا كان العرض محكوماً بـpercent أو بنسبة أبعاد
         أو بسقف wrap (constraintWidth_max=wrap_content) فيُقاس بالمحتوى */
      else if (num(kn.w) === 0 && !bothParent && !kn.wp && !kn.ratio) w = kn.maxw === 'wrap' ? 'max-content' : 0;
      el.style.width = w == null ? 'auto' : (typeof w === 'number' ? w + 'px' : w);
      /* حاوية بقيود وارتفاع wrap_content: ارتفاعها محسوب من أبنائها في تمريرة سابقة،
         وإعادته إلى auto يُطويها إلى صفر لأن أبناءها مطلقون */
      if (h == null && kn.h === 'wrap_content' && el.classList.contains('x-cl')) {
        const prevH = parseFloat(el.style.height);
        if (prevH > 0) h = prevH;
      }
      if (TEXTY.has(kn.t) && w !== 'max-content') el.style.whiteSpace = 'pre-wrap';
      el.style.height = h == null ? 'auto' : (typeof h === 'number' ? h + 'px' : h);
      /* صورة wrap_content داخل ConstraintLayout تأخذ حجم أصلها لا عرض الحاوية.
         المقاس الطبيعي بالبكسل من نسخة xxhdpi (3x) فيُقسم على 3 ليصير dp. */
      if (IMAGY.has(kn.t) && container.classList.contains('x-cl') &&
          kn.w === 'wrap_content' && kn.h === 'wrap_content') {
        el.style.width = 'auto';
        el.style.height = 'auto';
        el.style.maxWidth = '100%';
        const im = el.tagName === 'IMG' ? el : el.querySelector('img');
        if (im) {
          const fit = () => {
            if (!im.naturalWidth) return;
            const w = Math.ceil(im.naturalWidth / 3);
            const h = Math.ceil(im.naturalHeight / 3);
            if (el.style.width === w + 'px' && el.style.height === h + 'px') return;
            el.style.width = w + 'px';
            el.style.height = h + 'px';
            /* العرض تغيّر بعد وصول الصورة: أعد حلّ القيود كي تُعاد محاذاة جيرانها */
            const rootEl = el.closest('.x-root');
            if (rootEl && !el.__refit) {
              el.__refit = true;
              requestAnimationFrame(() => { el.__refit = false; relayout(rootEl); });
            }
          };
          if (im.complete && im.naturalWidth) fit();
          else im.addEventListener('load', fit, { once: true });
        }
      }
      /* android:minHeight/minWidth (مثل Toolbar minHeight=?attr/actionBarSize) */
      if (kn.minh != null) el.style.minHeight = num(kn.minh) + 'px';
      if (kn.minw != null) el.style.minWidth = num(kn.minw) + 'px';
      /* نسبة الأبعاد تحدّد الارتفاع صراحةً، فلا يملأ القائمة المتبقّي */
      kn.__fill = num(kn.h) === 0 && !kn.ratio && PAGERY.has(kn.t) && !bothV;
      /* صورة زخرفية بارتفاع 0dp ومرساة سفلية فقط: ارتفاعها غير موجود في XML،
         فتأخذ ارتفاع أصلها الطبيعي. نضعها خلف المحتوى كي لا تحجب النصوص. */
      const verticalTop = c.tt || c.tb;
      if (IMAGY.has(kn.t) && num(kn.h) === 0 && !verticalTop && (c.bb || c.bt)) {
        el.style.zIndex = '0';
      }
      /* النص فوق الزخرفة دائماً (الزخرفة تأخذ ارتفاع أصلها الطبيعي فقد تغطي النص) */
      if (TEXTY.has(kn.t)) el.style.zIndex = '1';
      if (kn.maxw) el.style.maxWidth = num(kn.maxw) + 'px';
      if (kn.maxh) el.style.maxHeight = num(kn.maxh) + 'px';
      if (isMatch(kn.w)) el.style.maxWidth = '100%';
    });
  };

  const bothV = (kn) => {
    const c = kn.c || {};
    return c.tt === 'parent' && c.bb === 'parent';
  };

  const setPositions = (H) => {
    const pad0 = OFF();
    /* الحواجز: موضعها مشتق من العناصر المشار إليها (top/bottom/start/end) */
    const barriers = new Map();
    nodes.forEach(({ n: kn }) => {
      if (!kn.barrier || !kn.id) return;
      const dir = String(kn.barrier.dir || 'top');
      let v = null;
      for (const rid of kn.barrier.refs || []) {
        const t = byId.get(rid);
        if (!t) continue;
        const tx = (parseFloat(t.el.style.left || 0) || 0) - pad0.x;
        const ty = (parseFloat(t.el.style.top || 0) || 0) - pad0.y;
        const tw = t.el.offsetWidth;
        const th = t.el.offsetHeight;
        const val = dir === 'bottom' ? ty + th
          : dir === 'top' ? ty
          : (dir === 'right' || dir === 'end') ? tx + tw : tx;
        const pick = /^(top|left|start)$/.test(dir) ? Math.min : Math.max;
        v = v == null ? val : pick(v, val);
      }
      if (v != null) barriers.set(kn.id, { dir, v });
    });

    /* مرشدات: تُحسب أولاً لأن الأشقاء يشيرون إليها */
    const guides = new Map();
    nodes.forEach(({ n: kn }) => {
      if (!kn.guide || !kn.id) return;
      const vertical = kn.orient === 'vertical';
      const g = kn.guide;
      let pos;
      if (g.kind === 'percent') pos = (vertical ? W() : H) * g.v;
      else if (g.kind === 'begin') pos = g.v;
      else pos = (vertical ? W() : H) - g.v;
      guides.set(kn.id, { vertical, pos });
    });

    const placeAll = () => nodes.forEach(({ el, n: kn }) => {
      const c = kn.c || {};
      const m = margins(kn);
      let w = el.offsetWidth;
      let h = el.offsetHeight;
      const biasH = c.hb != null ? parseFloat(c.hb) : 0.5;
      const biasV = c.vb != null ? parseFloat(c.vb) : 0.5;
      /* عنصر فاصل (0 ارتفاع، بلا أبناء) لا يعطي مرساة حقيقية:
         نتبع سلسلة مراساته حتى نصل إلى صندوق له ارتفاع فعلي. */
      const throughSpacer = (id, depth) => {
        const t = byId.get(id);
        if (!t || depth > 4) return null;
        if (t.el.offsetHeight > 0 || t.el.children.length) return null;
        const kc = (t.kn && t.kn.c) || {};
        const up = kc.tb || kc.tt;
        if (!up || up === 'parent') return null;
        return throughSpacer(up, depth + 1) || up;
      };

      /* موضع الفاصل (0 ارتفاع) هو نقطة مرساته هو، لا أسفل أول صندوق فوقه:
         iv_avatar في ملف المستخدم يُثبَّت على أسفل Space بارتفاع 0 فوق dt_content */
      const spacerY = (id, depth = 0) => {
        const t = byId.get(id);
        if (!t || depth > 4) return null;
        const kc = (t.kn && t.kn.c) || {};
        const mt = margins(t.kn || {}).mt || 0;
        if (kc.tt && kc.tt !== 'parent') {
          const b = ref(kc.tt, depth + 1);
          if (b) return b.y + mt;
        }
        if (kc.tb && kc.tb !== 'parent') {
          const b = ref(kc.tb, depth + 1);
          if (b) return b.y + b.h + mt;
        }
        return null;
      };

      const ref = (id, depth = 0) => {
        if (!id || id === 'parent') return null;
        const bar = barriers.get(id);
        if (bar) {
          const vertical = /^(top|bottom)$/.test(bar.dir);
          return vertical
            ? { x: 0, y: bar.v, w: 0, h: 0 }
            : { x: bar.v, y: 0, w: 0, h: 0 };
        }
        const g = guides.get(id);
        if (g) return g.vertical
          ? { x: g.pos, y: 0, w: 0, h: 0 }
          : { x: 0, y: g.pos, w: 0, h: 0 };
        const t = byId.get(id);
        if (!t) return null;
        /* إحداثيات المرجع بالنسبة لمربّع الحشو، لأن placeAll يضيف حشو الحاوية في النهاية */
        /* في الحاوية المعكوسة نُعيد الإحداثي إلى الفضاء المنطقي قبل الحساب */
        const box = (el) => ({
          x: (mirror
            ? W() - (parseFloat(el.style.left || 0) || 0) - el.offsetWidth
            : (parseFloat(el.style.left || 0) || 0)) - pad0.x,
          y: (parseFloat(el.style.top || 0) || 0) - pad0.y,
          w: el.offsetWidth,
          h: el.offsetHeight
        });
        /* الفاصل يفقد ارتفاعه فقط: x وعرضه يبقيان مرجعاً أفقياً صالحاً */
        if (t.el.offsetHeight === 0 && !t.el.children.length) {
          const y = spacerY(id, depth);
          if (y != null) return { ...box(t.el), y, h: 0 };
        }
        return box(t.el);
      };

      let sStart = c.ss || c.ll;
      let sEnd = c.ee || c.rr;
      /* ConstraintLayout: match_parent تُطبَّع إلى قيدَي الوالد وتتجاهل مرساة الشقيق
         (applyConstraintsFromLayoutParams)، وإلا خرج الصندوق عن الحاوية */
      const matchW = isMatch(kn.w);
      if (matchW) {
        sStart = 'parent';
        sEnd = 'parent';
      }

      /* 0dp بين مرساتَي الأب (start→parent و end→parent): العرض = ما تبقّى.
         هذا هو التفسير الوحيد غير الملتبس لـ0dp، فلا نطبّقه على مراسي الأشقاء. */
      if (!isFixed(kn.w) && num(kn.w) === 0 && sStart === 'parent' && sEnd === 'parent') {
        const span = W() - m.ms - m.me;
        if (span > 0) el.style.width = Math.round(span) + 'px';
      }

      /* RelativeLayout: طفل بعرض match_parent مع قاعدة أفقية واحدة يقاس بما تبقّى
         من جهة القاعدة (هذا ما يفعله RelativeLayout.getChildMeasureSpec فعلياً). */
      const ptag = (el.parentElement && el.parentElement.dataset.tag) || '';
      if (/relativelayout/i.test(ptag) && isMatch(kn.w)) {
        const onlyEnd = !sStart && (c.se || c.lr);
        const onlyStart = !sEnd && (c.es || c.rl);
        if (onlyEnd) {
          const b = ref(c.se || c.lr);
          if (b) { const nw = Math.round(W() - (b.x + b.w)); if (nw > 0) el.style.width = nw + 'px'; }
        } else if (onlyStart) {
          const b = ref(c.es || c.rl);
          if (b) { const nw = Math.round(b.x); if (nw > 0) el.style.width = nw + 'px'; }
        }
      }

      w = el.offsetWidth;
      /* المراسي في البيانات منطقية (start/end) لكن الإحداثيات فيزيائية (left)،
         فالعكس الكامل لـRTL جرّب وقيس: 22 تخطيطاً ساءت مقابل 5 تحسّنت (الجزء السادس)،
         فبقي التموضع على أساس LTR مع الاعتماد على اتجاه CSS للنصوص. */
      const atStart = (px0) => px0;
      const atEnd = (px0) => W() - w - px0;
      let x = null;
      if (sStart === 'parent' && sEnd === 'parent') x = matchW ? m.ms : (W() - w) * biasH + m.ms - m.me * biasH;
      else if (sStart === 'parent') x = atStart(m.ms);
      /* سلسلة منطقية: بداية عند نهاية شقيق ثم نهاية عند الوالد — الشقيق هو المرجع */
      else if (c.se && !c.lr && c.ee === 'parent' && !isFixed(kn.w)) {
        const b = ref(c.se);
        if (b) x = b.x + b.w + m.ms; else x = atEnd(m.me);
      }
      /* alignParentEnd في RTL = الحافة اليسرى فيزيائياً (بدون أي مرساة بداية) */
      else if (c.ee === 'parent' && !c.ss && !c.ll && !c.se && !c.lr && rtl) x = m.me;
      else if (sEnd === 'parent') x = atEnd(m.me);
      /* مرساتا البداية والنهاية عند الشقيق نفسه: توسيط عليه (تاج فوق الصورة).
         محصورة في الصور: النصوص بهذا الشكل تُركت على سلوكها القديم بعد قياس الحزام. */
      else if (centerSib && sStart && sStart !== 'parent' && sEnd === sStart) {
        const b = ref(sStart);
        if (b) x = b.x + (b.w - w) * biasH + m.ms - m.me * biasH;
      } else if (c.se || c.lr) {
        const b = ref(c.se || c.lr);
        if (b) x = b.x + b.w + m.ms;
      } else if (c.es || c.rl) {
        const b = ref(c.es || c.rl);
        if (b) x = b.x - w - m.me;
      }
      /* عنصر بعرض ذاتي ومرساة نهاية واحدة عند نهاية شقيق (end→end بلا بداية):
         ConstraintLayout يحاذي حافته اليمنى بحافة الشقيق. ضيّقنا الشرط على wrap_content
         وبلا أي مرساة بداية كي لا يمسّ عناصر 0dp التي يحكمها fixBetweenSiblings. */
      else if (kn.w === 'wrap_content' && sEnd && sEnd !== 'parent'
        && !sStart && !c.se && !c.lr && !c.es && !c.rl) {
        const b = ref(sEnd);
        if (b) x = b.x + b.w - w - m.me;
      }

      /* المرساة العلوية والسفلية تُحسبان منفصلتين ثم يدمجهما معامل الميل الرأسي،
         كما يفعل ConstraintLayout. القوائم تتبع مرساتها العلوية وتمتد بالمحتوى. */
      let yTop = null;
      let yBot = null;
      if (c.tt === 'parent') yTop = m.mt;
      else if (c.tb) { const b = ref(c.tb); if (b) yTop = b.y + b.h + m.mt; }
      else if (c.tt) { const b = ref(c.tt); if (b) yTop = b.y + m.mt; }

      if (c.bb === 'parent') yBot = H - h - m.mb;
      else if (c.bt) { const b = ref(c.bt); if (b) yBot = b.y - h - m.mb; }
      else if (c.bb) { const b = ref(c.bb); if (b) yBot = b.y + b.h - h - m.mb; }

      let y = null;
      if (PAGERY.has(kn.t) && !bothV(kn) && yTop != null) {
        /* القوائم تتبع مرساتها العلوية وتمتد بمحتواها (لا تُوسَّط) */
        y = yTop;
      } else if (c.tt === 'parent' && c.bb === 'parent') y = (H - h) * biasV + m.mt - m.mb * biasV;
      else if (c.tt === 'parent') y = m.mt;
      else if (c.bb === 'parent') y = H - h - m.mb;
      else if (centerSib && c.tt && c.bb && c.tt === c.bb) {
        const b = ref(c.tt);
        if (b) y = b.y + (b.h - h) * biasV + m.mt - m.mb * biasV;
      }
      else if (c.tb) { const b = ref(c.tb); if (b) y = b.y + b.h + m.mt; }
      else if (c.tt) { const b = ref(c.tt); if (b) y = b.y + m.mt; }
      else if (c.bt) { const b = ref(c.bt); if (b) y = b.y - h - m.mb; }
      else if (c.bb) { const b = ref(c.bb); if (b) y = b.y + b.h - h - m.mb; }

      /* 0dp بمرساة واحدة في حاوية يقيسها الأصل وقت التشغيل: تملأ ما تبقّى */
      if (kn.__fill && y != null) {
        const nh = H - y - m.mb;
        if (nh > 0) el.style.height = Math.round(nh) + 'px';
      }

      /* مرجع شقيق لم يُحسم بعد قد يرمي العنصر خارج الحاوية تماماً: أعده لبدايتها */
      if (x != null && w > 0 && (x < -w || x > W())) x = m.ms;
      if (chainPlaced.has(kn.id)) x = null;
      if (vchainPlaced.has(kn.id)) y = null;
      const off = OFF();
      if (x != null) {
        /* الحلّ بإحداثيات منطقية (start) ثم نعكسها لأن left فيزيائي.
           الحاوية المعلَّمة data-mirror تُقلَب أفقياً (Android في RTL). */
        const xl = mirror ? W() - x - el.offsetWidth : x;
        el.style.left = Math.round(xl + off.x) + 'px';
      }
      if (y != null) el.style.top = Math.round(y + off.y) + 'px';
    });

    /* السلاسل: مرجع الشقيق لا يكون محسوماً في التمريرة الأولى، فنكرّر حتى يستقر */
    for (let i = 0; i < 5; i++) placeAll();
  };

  const measureH = () => {
    let maxBottom = 0;
    nodes.forEach(({ el, n: kn }) => {
      if (kn.vis === 'gone') return;
      const c = kn.c || {};
      /* الملتصق بأسفل الوالد لا يحدّد ارتفاع المحتوى، وإلا دار القياس على نفسه */
      if (c.bb === 'parent' && !c.tb && !isFixed(kn.h) && !kn.ratio) return;
      const top = Math.max(0, parseFloat(el.style.top || 0) || 0);
      maxBottom = Math.max(maxBottom, top + el.offsetHeight + margins(kn).mb);
    });
    return Math.ceil(maxBottom);
  };

  /* تمريرة ثالثة: عرض 0dp المحصور بين شقيقين */
  const fixBetweenSiblings = () => {
    nodes.forEach(({ el, n: kn }) => {
      const c = kn.c || {};
      if (num(kn.w) !== 0) return;
      /* layout_constraintWidth_percent يحكم العرض قبل قاعدة 0dp بين مرساتين */
      if (kn.wp) return;
      /* وسقف wrap_content يمنع التمدّد أيضاً */
      if (kn.maxw === 'wrap') return;
      const aId = c.se || c.lr;   // البداية بعد شقيق
      const bId = c.es || c.rl;   // النهاية قبل شقيق
      const sStartParent = (c.ss || c.ll) === 'parent';
      const sEndParent = (c.ee || c.rr) === 'parent';
      const m = margins(kn);
      const A = aId ? byId.get(aId) : null;
      const B = bId ? byId.get(bId) : null;
      const ax = A ? (parseFloat(A.el.style.left || 0) || 0) : 0;
      const bx = B ? (parseFloat(B.el.style.left || 0) || 0) : 0;
      const aw = A ? A.el.offsetWidth : 0;
      const bw = B ? B.el.offsetWidth : 0;
      const ssId = c.ss || c.ll;
      const eeId = c.ee || c.rr;
      const S1 = ssId && ssId !== 'parent' ? byId.get(ssId) : null;
      const E1 = eeId && eeId !== 'parent' ? byId.get(eeId) : null;
      const s1x = S1 ? (parseFloat(S1.el.style.left || 0) || 0) : 0;
      const e1x = E1 ? (parseFloat(E1.el.style.left || 0) || 0) : 0;
      let width = null;
      /* 0dp بين مرساتَي شقيق: العرض = المسافة بينهما ناقص هوامش العنصر نفسه */
      if (S1 && E1) width = (e1x + E1.el.offsetWidth) - s1x - m.ms - m.me;
      else if (A && E1) width = (e1x + E1.el.offsetWidth) - (ax + aw) - m.ms - m.me;
      else if (S1 && sEndParent) width = W() - m.me - s1x;
      else if (E1 && sStartParent) width = (e1x + E1.el.offsetWidth) - m.ms;
      if (width == null) if (A && B) width = (bx - m.me) - (ax + aw + m.ms);
      else if (A && sEndParent) width = W() - m.me - (ax + aw + m.ms);
      else if (A && B === null && !sEndParent) {
        /* ss إلى شقيق وee إلى شقيق غير موجود: لا شيء */
      }
      else if (B && sStartParent) width = (bx - m.me) - m.ms;
      /* التقريب لأسفل: left يُقرَّب لأعلى أحياناً، والكسر الزائد يظهر كتجاوز بكسل واحد */
      if (width > 0) el.style.width = Math.floor(width) + 'px';
    });
  };

  /* السلاسل الأفقية: عناصر 0dp تشير بدايتها/نهايتها إلى بعضها بين حافتَي الوالد.
     Android يوزّع العرض المتاح عليها بالتساوي (spread chain) — نحاكيه هنا. */
  const chainPlaced = new Set();
  const startRef = (g) => { const c = g.c || {}; return c.ss || c.ll || c.se || c.lr; };
  const endRef = (g) => { const c = g.c || {}; return c.ee || c.rr || c.es || c.rl; };
  const placeChains = () => {
    const byIdNode = (id) => nodes.find((x) => x.n && x.n.id === id) || null;
    const seen = new Set();
    nodes.forEach((node) => {
      const kn = node.n;
      if (!kn || !kn.id || seen.has(kn.id)) return;
      if (num(kn.w) !== 0) return;
      /* عضو السلسلة قد يشير إلى جاره بـ(se/es) بدل (ss/ee) */
      if (!startRef(kn) || !endRef(kn)) return;
      /* سقف wrap يعني عرضاً جوهرِياً (intrinsic) لا تمدّداً؛ يبقى عضواً في السلسلة */
      const group = [kn];
      seen.add(kn.id);
      let cur = kn;
      for (;;) {
        const nextId = endRef(cur);
        if (!nextId || nextId === 'parent') break;
        const next = byIdNode(nextId);
        if (!next || !next.n || seen.has(next.n.id)) break;
        group.push(next.n);
        seen.add(next.n.id);
        cur = next.n;
      }
      const back0 = startRef(kn);
      let prev = back0 && back0 !== 'parent' ? byIdNode(back0) : null;
      while (prev && prev.n && !seen.has(prev.n.id)) {
        group.unshift(prev.n);
        seen.add(prev.n.id);
        const l2 = startRef(prev.n);
        prev = l2 && l2 !== 'parent' ? byIdNode(l2) : null;
      }
      const closesStart = startRef(group[0]) === 'parent';
      const closesEnd = endRef(group[group.length - 1]) === 'parent';
      if (group.length < 2 || !closesStart || !closesEnd) return;

      const ms = group.map((g) => margins(g));
      /* العرض الجوهري: عضو 0dp ذو سقف wrap يتقلّص لمحتواه، وعضو wrap_content يعود لطبيعته */
      const intrinsic = (g, flex) => {
        const el = byId.get(g.id).el;
        el.style.width = flex ? 'auto' : '';
        el.style.right = 'auto';
        if (el.tagName === 'IMG' && el.naturalWidth) return Math.ceil(el.naturalWidth * (parseFloat(el.style.height) || 0) / el.naturalHeight) || el.naturalWidth;
        return Math.ceil(el.offsetWidth || el.scrollWidth);
      };
      const fixedSum = group.reduce((a, g, i) => a + (isFixed(g.w) ? num(g.w) : 0) + ms[i].ms + ms[i].me, 0);
      const flexN = group.filter((g) => !isFixed(g.w) && g.maxw !== 'wrap').length;
      const share = flexN ? Math.max(0, Math.floor((W() - fixedSum) / flexN)) : 0;
      const widths = group.map((g) => {
        if (isFixed(g.w)) return num(g.w);
        if (num(g.w) !== 0) return intrinsic(g, false);
        return g.maxw === 'wrap' ? intrinsic(g, true) : share;
      });
      const packed = group.some((g) => g.chain === 'packed');
      const total = widths.reduce((a, w, i) => a + w + ms[i].ms + ms[i].me, 0);
      let x = packed ? Math.round((W() - total) / 2) : 0;
      group.forEach((g, i) => {
        const el = byId.get(g.id).el;
        el.style.width = widths[i] + 'px';
        el.style.maxWidth = 'none';
        /* السلسلة تُحسب منطقياً ثم تُعكس في الحاوية المعكوسة (RTL) */
        const xl = mirror ? W() - (x + ms[i].ms) - widths[i] : x + ms[i].ms;
        el.style.left = Math.round(xl) + 'px';
        x += widths[i] + ms[i].ms + ms[i].me;
        chainPlaced.add(g.id);
      });
    });
  };

  /* سلسلة رأسية (vertical chain): الرأس يحمل vchain=packed، والأعضاء يربطهم
     bt (أسفل→أعلى التالي) و tb (أعلى→أسفل السابق). الوضع packed يوسّط المجموع عمودياً. */
  const vchainPlaced = new Set();
  const placeVChains = () => {
    const H = container.clientHeight;
    if (!H) return;
    const byIdNode = (id) => nodes.find((x) => x.n && x.n.id === id) || null;
    const seen = new Set();
    nodes.forEach(({ n: kn }) => {
      if (!kn || !kn.id || kn.vchain !== 'packed' || seen.has(kn.id)) return;
      const group = [kn];
      seen.add(kn.id);
      for (;;) {
        const nextId = (group[group.length - 1].c || {}).bt;
        if (!nextId || nextId === 'parent') break;
        const next = byIdNode(nextId);
        if (!next || seen.has(next.n.id)) break;
        group.push(next.n);
        seen.add(next.n.id);
      }
      let prev = kn;
      for (;;) {
        const prevId = (prev.c || {}).tb;
        if (!prevId || prevId === 'parent') break;
        const pv = byIdNode(prevId);
        if (!pv || seen.has(pv.n.id)) break;
        group.unshift(pv.n);
        seen.add(pv.n.id);
        prev = pv.n;
      }
      const first = group[0];
      const last = group[group.length - 1];
      if ((first.c || {}).tt !== 'parent' || (last.c || {}).bb !== 'parent') return;
      const ms = group.map((g) => margins(g));
      const hs = group.map((g) => {
        if (isFixed(g.h)) return num(g.h);
        const el2 = byId.get(g.id).el;
        return Math.ceil(el2.offsetHeight || el2.scrollHeight);
      });
      const total = hs.reduce((a, h, i) => a + h + ms[i].mt + ms[i].mb, 0);
      let y = Math.round((H - total) / 2);
      group.forEach((g, i) => {
        const el2 = byId.get(g.id).el;
        el2.style.top = Math.round(y + ms[i].mt) + 'px';
        y += hs[i] + ms[i].mt + ms[i].mb;
        vchainPlaced.add(g.id);
      });
    });
  };

  /* ارتفاع 0dp محصور بين مرساة علوية ومرساة سفلية (شقيق أو الوالد) */
  const fixVerticalBetween = () => {
    const H = container.clientHeight;
    nodes.forEach(({ el, n: kn }) => {
      if (num(kn.h) !== 0 || kn.ratio) return;
      const c = kn.c || {};
      const m = margins(kn);
      const topRef = c.tt || c.tb;
      const botRef = c.bb || c.bt;
      if (!topRef || !botRef) return;
      let top = null;
      let bottom = null;
      if (topRef === 'parent') top = m.mt;
      else {
        const t = byId.get(topRef);
        if (t) top = (parseFloat(t.el.style.top || 0) || 0) + t.el.offsetHeight + m.mt;
      }
      if (botRef === 'parent') bottom = H - m.mb;
      else {
        const b = byId.get(botRef);
        if (b) bottom = (parseFloat(b.el.style.top || 0) || 0) - m.mb;
      }
      if (top != null && bottom != null && bottom > top) el.style.height = Math.round(bottom - top) + 'px';
    });
  };

  setSize();
  placeChains();
  const wrap = !isFixed(n.h) && !isMatch(n.h);
  if (wrap) {
    /* نقطة ثبات: نبدأ من صفر ثم نكبر بالقياس الفعلي بدل رقم مفترض */
    setPositions(0);
    let need = measureH();
    container.style.height = (need || 0) + 'px';
    fixBetweenSiblings();
    fixVerticalBetween();
    placeChains();
    setPositions(need || 0);
    /* داخل حاوية wrap لا معنى لإحداثي سالب: نثبّت عند الهامش */
    nodes.forEach(({ el, n: kn }) => {
      if ((parseFloat(el.style.top || 0) || 0) < 0) el.style.top = (margins(kn).mt || 0) + 'px';
    });
    const need2 = measureH();
    if (need2 && Math.abs(need2 - need) > 2) {
      container.style.height = need2 + 'px';
      setPositions(need2);
    }
    placeVChains();
  } else {
    setPositions(container.clientHeight || 0);
    fixBetweenSiblings();
    fixVerticalBetween();
    setPositions(container.clientHeight || 0);
    placeVChains();
  }
}

/* حاوية wrap_content أبناؤها مطلقون لا تكسب ارتفاعاً منهم (AppBarLayout/CollapsingToolbar
   وخلفها): نمنحها ارتفاع محتواها المقيس. نكبر فقط، ولا نُصغّر حاوية أطفالها في التدفّق. */
function hugWrapHeights(scope) {
  const els = [...scope.querySelectorAll('*')].filter((el) => el._node
    && el._node.h === 'wrap_content' && !el.classList.contains('x-rv-fill'));
  els.reverse().forEach((el) => {
    const base = el.getBoundingClientRect();
    const padTop = parseFloat(getComputedStyle(el).paddingTop) || 0;
    let bottom = 0;
    for (const ch of el.children) {
      const r = ch.getBoundingClientRect();
      if (!r.height && !r.width) continue;
      bottom = Math.max(bottom, r.bottom - base.top);
    }
    const need = Math.ceil(bottom + padTop);
    /* نتدخّل فقط في الحاوية المطويّة فعلاً، لا في كل حاوية wrap سليمة */
    if (need > 0 && el.clientHeight < 2) el.style.height = need + 'px';
  });
}

/* حاوية wrap_content عرضاً أبناؤها مطلقون لا تكسب عرضاً منهم: نمنحها اتحاد أبنائها
   (نفس منطق hugWrapHeights، ولا نتدخّل إلا في الحاوية المطويّة فعلاً). */
function hugWrapWidths(scope) {
  const els = [...scope.querySelectorAll('*')].filter((el) => el._node
    && el._node.w === 'wrap_content' && !el.classList.contains('x-rv-fill'));
  els.reverse().forEach((el) => {
    if (el.clientWidth >= 2) return;
    const base = el.getBoundingClientRect();
    const padStart = parseFloat(getComputedStyle(el).paddingInlineStart) || 0;
    let edge = 0;
    for (const ch of el.children) {
      const r = ch.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      edge = Math.max(edge, r.right - base.left);
    }
    let need = Math.ceil(edge + padStart);
    /* لا ابن بوضع صالح (الأب نفسه بعرض صفر): نأخذ أعرض ابن + هامش بدايته */
    if (need <= 0) {
      let widest = 0;
      for (const ch of el.children) {
        const cs = getComputedStyle(ch);
        widest = Math.max(widest, ch.offsetWidth + (parseFloat(cs.marginInlineStart) || 0));
      }
      need = Math.ceil(widest + padStart);
    }
    if (need > 0) el.style.width = need + 'px';
  });
}

/* إعادة حلّ القيود بعد تغيّر المحتوى (نص مربوط، صورة وصلت) */
export function relayout(scope) {
  /* من الأعمق إلى الأعلى: ارتفاع الحاوية wrap يُقاس بعد أن يستقرّ ارتفاع أبنائها */
  const roots = [...scope.querySelectorAll('.x-cl')].reverse();
  if (scope.classList.contains('x-cl')) roots.push(scope);
  roots.forEach((el) => { if (el._node) resolveBoxes(el, el._node); });
  hugWrapWidths(scope);
  hugWrapHeights(scope);
  mountSVGA(scope);
  return roots.length;
}

export function renderLayout(n, mount) {
  const root = renderNode(n, { mode: 'flow' });
  root.classList.add('x-root');
  /* القاعدة المعتمدة: المحلّل يحلّ الإحداثيات المنطقية (start) فيزيائياً،
     فلا نعكس الجذر افتراضياً — العكس الكامل مُقاسًا أسوأ (639 مقابل 653 سليماً)
     ويكسر صفوف القوائم المضبوطة. ?mirror=1 يشغّل العكس للمقارنة. */
  if (MIRROR_ROOT) root.dataset.mirror = '1';
  /* الانعكاس يتم بخصائص الاتجاه المنطقية (start/end) لا بقلب الصندوق،
     لأن قلب الصندوق يقلب النص والعناصر التي تُضاف لاحقاً (عناصر القوائم). */
  root.style.direction = 'inherit';
  const rm = margins(n);
  if (rm.ms || rm.me) root.style.width = `calc(100% - ${rm.ms + rm.me}px)`;
  else root.style.width = '100%';
  /* merge لا صندوق له في Android، والجذر ذو ارتفاع ثابت يحتفظ بارتفاعه */
  root.style.height = isFixed(n.h) ? num(n.h) + 'px' : (n.t === 'merge' ? 'auto' : '100%');
  mount.appendChild(root);
  const run = () => {
    mount.querySelectorAll('.x-cl').forEach((el) => {
      if (el._node) resolveBoxes(el, el._node);
    });
    hugWrapWidths(mount);
    hugWrapHeights(mount);
  };
  run();
  mountSVGA(mount);
  requestAnimationFrame(() => { run(); requestAnimationFrame(run); });
  return root;
}

/** يرسم أبناء تخطيط جذرُه merge داخل حاوية قائمة (مثل RankTopThreeCard الممتدّ من
 *  ConstraintLayout): لا يُضاف صندوق شفّاف، بل يصبح المضيف هو الأب الذي تُحلّ به القيود. */
/** عرض نصّ بنفس خطّ المحرّك (لقياس عناصر wrap_content خارج شجرة محلولة). */
export function textWidth(text, size, bold = false) {
  return measureTextWidth(text || '', Number(size) || 14, !!bold);
}

export function mountMergeKids(host, mergeNode, { mirror = false, box = {}, centerSiblings = false } = {}) {
  host.innerHTML = '';
  /* box: أبعاد الحاوية نفسها (ارتفاع ثابت يمنع قياس wrap من طيّها) */
  const node = { ...(host._node || {}), ...box, t: 'ConstraintLayout', kids: mergeNode.kids };
  host._node = node;
  host.classList.add('x-cl');
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  if (mirror) host.dataset.mirror = '1';
  if (centerSiblings) host.dataset.centerSiblings = '1';
  mergeNode.kids.forEach((k) => host.appendChild(renderNode(k, { mode: 'absolute' })));
  resolveBoxes(host, node);
  hugWrapHeights(host);
  mountSVGA(host);
  return node;
}

/* عرض مخصّص ينفخ تخطيطاً في وقت التشغيل: نُدرج تخطيطه مكانه كي يظهر محتواه */
const CUSTOM_VIEWS = {
  'com.kiyo.mobile.ui.me.user.widget.UserInfoHeadView': 'item_user_info_head',
  'com.kiyo.mobile.ui.me.user.widget.UserInfoGuildView': 'layout_widget_user_info_guild',
  'com.kiyo.mobile.ui.me.user.widget.SupporterRankView': 'layout_widget_user_info_supporter'
};

const layoutCache = new Map();

/* Group في ConstraintLayout يفرض وضوحه على العناصر المشار إليها */
function applyGroups(root) {
  const byId = new Map();
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (n.id) byId.set(n.id, n);
    (n.kids || []).forEach(walk);
  };
  walk(root);
  const set = (n) => {
    if (!n || typeof n !== 'object') return;
    if (n.group && n.vis === 'gone') {
      n.group.forEach((id) => { const t = byId.get(id.trim()); if (t) t.vis = 'gone'; });
    }
    (n.kids || []).forEach(set);
  };
  set(root);
  return root;
}

async function expandCustom(n, level = 0) {
  if (!n || typeof n !== 'object') return n;
  const lay = n.cls && CUSTOM_VIEWS[n.cls];
  if (lay && level < 2) {
    const sub = await loadLayout(lay, level + 1);
    if (sub && sub.kids) n.kids = sub.kids;
    else if (sub) n.kids = [sub];
  }
  if (n.kids) for (const k of n.kids) await expandCustom(k, level);
  return n;
}

export async function loadLayout(name, level = 0) {
  if (layoutCache.has(name)) return applyGroups(await expandCustom(structuredClone(layoutCache.get(name)), level));
  const res = await fetch(`data/layouts/${encodeURIComponent(name)}.json`);
  if (!res.ok) throw new Error('لا يوجد تخطيط: ' + name);
  const tree = await res.json();
  layoutCache.set(name, tree);
  return applyGroups(await expandCustom(structuredClone(tree), level));
}
