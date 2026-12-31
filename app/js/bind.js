/*
 * ربط التخطيطات الأصلية بالبيانات الحيّة.
 * الشاشة تُعرَّف في app/data/screens/<name>.json كقواعد ربط على معرّفات XML الحقيقية:
 *   { "layout": "fragment_me_main", "api": "me",
 *     "bind": { "tv_nick_name": { "text": "user.nick" } },
 *     "repeat": { "rv_list_1": { "layout": "layout_widget_home_item", "from": "rooms", "map": {...} } },
 *     "actions": { "iv_start_live": { "go": "room", "arg": "rooms.0.id" } } }
 */

import { renderLayout, loadLayout, relayout } from './xmlscreen.js';
import { applyWidgets, setIndicatorActive } from './widgets.js';

const get = (obj, path) => {
  if (!path) return undefined;
  return String(path).split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
};

const fmt = (value) => {
  if (value == null) return '';
  if (typeof value === 'number') return value.toLocaleString('en-US');
  return String(value);
};

/** يطبّق قيمة من البيانات على عقدة مرسومة بحسب نوع الحقل. */
function applyField(el, field, value) {
  if (field === 'text') {
    /* نص XML هو النص الحقيقي من الحزمة؛ غياب الحقل في الاستجابة لا يمحوه */
    if (value == null) return;
    el.textContent = fmt(value);
    return;
  }
  if (field === 'src') {
    if (!value) return;
    if (el.tagName === 'IMG') el.src = value;
    else {
      el.style.backgroundImage = `url("${value}")`;
      el.style.backgroundSize = 'contain';
      el.style.backgroundRepeat = 'no-repeat';
      el.style.backgroundPosition = 'center';
    }
    return;
  }
  if (field === 'vis') {
    el.style.display = value ? '' : 'none';
    return;
  }
  if (field === 'bg') {
    if (value) el.style.background = value;
    return;
  }
  if (field === 'width') {
    if (value) el.style.width = typeof value === 'number' ? value + 'px' : value;
    return;
  }
  if (field === 'height') {
    if (value) el.style.height = typeof value === 'number' ? value + 'px' : value;
  }
}

/** يطبّق قواعد الربط على شجرة مرسومة، ويعيد خريطة id → عنصر. */
export function bindTree(root, data, rules = {}) {
  const byId = new Map();
  root.querySelectorAll('[data-id]').forEach((el) => byId.set(el.dataset.id, el));
  for (const [id, spec] of Object.entries(rules)) {
    const el = byId.get(id);
    if (!el) continue;
    for (const [field, path] of Object.entries(spec)) {
      const value = typeof path === 'string' && path.startsWith('$') ? path.slice(1) : get(data, path);
      applyField(el, field, value);
    }
  }
  return byId;
}

/** يملأ RecyclerView بعناصر من تخطيطه الأصلي. */
export async function fillRecycler(byId, id, items, itemLayout, rules = {}, onItem, grid = 0, widgets = null) {
  const host = byId.get(id);
  if (!host || !items || !items.length) return;
  const tree = await loadLayout(itemLayout);
  host.classList.add('x-rv-fill');
  if (grid) {
    host.dataset.grid = String(grid);
    host.style.display = 'grid';
    host.style.gridTemplateColumns = `repeat(${grid}, 1fr)`;
    host.style.gap = '8px';
    host.style.alignContent = 'start';
  }
  host.innerHTML = '';
  /* الـRecyclerView لا يقيس نفسه خارج Android؛ نمنح الحاوية صندوقاً يعرض محتواها */
  if (host.offsetWidth < 50) host.style.width = '100%';
  if (host.offsetHeight < 20) host.style.height = 'auto';
  host.style.position = host.style.position === 'absolute' ? 'absolute' : 'relative';
  for (const item of items) {
    const cell = document.createElement('div');
    cell.className = 'x-rv-item';
    host.appendChild(cell);
    renderLayout(tree, cell);
    const cellIds = bindTree(cell, item, rules);
    if (widgets) await applyWidgets(cellIds, widgets, item);
    if (onItem) onItem(cell, item);
  }
  relayout(host);
  /* الأبناء المطلقون لا يمنحون الخلية ارتفاعاً؛ نأخذه من جذر العنصر */
  [...host.querySelectorAll('.x-rv-item')].forEach((cell) => {
    /* جذر merge شفّاف: نأخذ أول صندوق حقيقي داخله */
    const root = cell.querySelector('.x-cl, .x-ll, .x-fl, .x-root > *') || cell.firstElementChild;
    if (root) cell.style.height = Math.max(root.offsetHeight, 1) + 'px';
  });
  relayout(host);
  /* ارتفاع القائمة تغيّر بعد الملء: أعِد حلّ قيود الأب كي تنزاح العناصر التالية تحتها */
  const scope = host.closest('.x-cl');
  if (scope) relayout(scope);
}


/* تبويبات MagicIndicator: النقر يجلب القائمة من نفس مسار التطبيق ويعيد ملء الـRecyclerView،
 * ثم ينقل الخطّ البرتقالي إلى التبويب المختار. */
function wireTabs(byId, spec, handlers) {
  const host = byId.get(spec.tabs.indicator);
  const rule = (spec.repeat || {})[spec.tabs.list];
  if (!host || !rule) return;
  host.addEventListener('click', async (ev) => {
    const cell = ev.target.closest('[data-tab]');
    if (!cell || cell.dataset.tab === host.dataset.active) return;
    const tab = cell.dataset.tab;
    setIndicatorActive(host, tab);
    if (!handlers.onTab) return;
    try {
      const items = await handlers.onTab(tab, spec.tabs);
      if (items) {
        await fillRecycler(byId, spec.tabs.list, items, rule.layout, rule.map,
          handlers.onItem, rule.grid || 0, rule.widgets);
      }
    } catch (e) {
      handlers.toast && handlers.toast({ text: 'تعذّر تحديث القائمة' });
    }
  });
}

/* صفحات RtlViewPagerFixed: كل تبويب في الشريط العلوي يبدّل التخطيط المركَّب كاملاً
 * (fragment_home_attention لـ«متابع»، fragment_home_popular_pager لـ«هوت»...). */
async function wirePages(byId, spec, data, handlers) {
  const conf = spec.pages;
  const bar = byId.get(conf.indicator);
  const host = byId.get(conf.host);
  if (!bar || !host) return;
  const mountPage = async (tab) => {
    const name = (conf.map || {})[tab] || conf.default;
    if (!name) return;
    const child = await loadScreenSpec(name);
    const box = document.createElement('div');
    box.style.position = 'absolute';
    box.style.inset = '0';
    host.innerHTML = '';
    host.appendChild(box);
    await mountLive(box, child, data, handlers);
  };
  bar.addEventListener('click', async (ev) => {
    const cell = ev.target.closest('[data-tab]');
    if (!cell || cell.dataset.tab === bar.dataset.active) return;
    setIndicatorActive(bar, cell.dataset.tab);
    try {
      await mountPage(cell.dataset.tab);
    } catch (e) {
      handlers.toast && handlers.toast({ text: 'تعذّر عرض الصفحة' });
    }
  });
  await mountPage(bar.dataset.active || conf.default);
}

/** يربط الأحداث بالعناصر الحقيقية. */
export function bindActions(byId, actions = {}, handlers = {}) {
  for (const [id, spec] of Object.entries(actions)) {
    const el = byId.get(id);
    if (!el) continue;
    const list = Array.isArray(spec) ? spec : [spec];
    el.style.cursor = 'pointer';
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      for (const step of list) {
        const handler = handlers[step.type || 'go'];
        if (handler) handler(step);
      }
    });
  }
}

/** تركيب شاشة كاملة من تخطيطها الأصلي + قواعد الربط + بيانات الخادم. */
export async function mountLive(mount, spec, data, handlers = {}) {
  mount.innerHTML = '';
  const tree = await loadLayout(spec.layout);
  const root = renderLayout(tree, mount);
  /* عروض مخصّصة (AudioBottomView, AudioMicroView...) تنفخ تخطيطاتها داخلياً */
  if (spec.inflate) {
    for (const [id, conf] of Object.entries(spec.inflate)) {
      const layoutName = typeof conf === 'string' ? conf : conf.layout;
      const host = root.querySelector(`[data-id="${id}"]`);
      if (!host) continue;
      host.innerHTML = '';
      host.classList.add('x-inflated');
      const tree = await loadLayout(layoutName);
      /* جذر merge لا صندوق له في Android: أبناؤه يُضافون للمضيف نفسه،
         فنعطيه صندوقاً من نوع ConstraintLayout كي تُحسب مراسيه */
      const node = tree.t === 'merge' ? { ...tree, t: 'ConstraintLayout' } : tree;
      const inner = renderLayout(node, host);
      /* شريط أدوات أفقي: انعكاس RTL كامل يعطي ترتيب أيقونات التطبيق */
      if (conf && conf.mirror) inner.dataset.mirror = '1';
    }
  }
  const byId = bindTree(root, data, spec.bind);
  await applyWidgets(byId, spec.widgets, data, handlers);
  if (spec.repeat) {
    for (const [id, rule] of Object.entries(spec.repeat)) {
      const items = get(data, rule.from) || [];
      await fillRecycler(byId, id, items, rule.layout, rule.map, handlers.onItem,
        rule.grid || 0, rule.widgets);
    }
  }
  bindActions(byId, spec.actions, handlers);
  if (spec.nested) {
    for (const [id, childSpec] of Object.entries(spec.nested)) {
      const host = byId.get(id);
      if (!host) continue;
      const child = typeof childSpec === 'string' ? await loadScreenSpec(childSpec) : childSpec;
      const box = document.createElement('div');
      box.style.position = 'absolute';
      box.style.inset = '0';
      host.innerHTML = '';
      host.appendChild(box);
      await mountLive(box, child, data, handlers);
    }
  }
  if (spec.pages) await wirePages(byId, spec, data, handlers);
  else if (spec.tabs) wireTabs(byId, spec, handlers);
  if (spec.timeline) applyTimeline(byId, spec.timeline, mount);
  relayout(mount);
  const imgs = [...mount.querySelectorAll('img')];
  Promise.all(imgs.map((im) => new Promise((res) => {
    if (im.complete) return res();
    im.addEventListener('load', res, { once: true });
    im.addEventListener('error', res, { once: true });
  }))).then(() => relayout(mount));
  return { root, byId };
}

/* خط زمني للظهور/الإخفاء: التطبيق يبدّل مجموعات التحميل بعد وصول البيانات
   (مثل g_load_discoveries ← b_discoveries_1/n_discoveries في FindInfomationFragment) */
function applyTimeline(byId, steps, mount) {
  steps.forEach((step) => {
    setTimeout(() => {
      (step.show || []).forEach((id) => {
        const el = byId.get(id);
        if (el) el.style.display = '';
      });
      (step.hide || []).forEach((id) => {
        const el = byId.get(id);
        if (el) el.style.display = 'none';
      });
      relayout(mount);
    }, step.at || 0);
  });
}

export async function loadScreenSpec(name) {
  const res = await fetch(`data/screens/${name}.json`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`لا توجد مواصفات شاشة: ${name}`);
  return res.json();
}
