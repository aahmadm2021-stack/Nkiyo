/*
 * شاشة حيّة: تخطيط أصلي + بيانات الخادم + ملاحة.
 * كل شاشة من الجزء الثاني تُبنى من XML الحقيقي عبر bind.js، ولا تُكتب يدوياً.
 */

import { go, back, tabbar, bindTabs } from '../nav.js';
import { mountLive, loadScreenSpec } from '../bind.js';
import { loadLayout, renderLayout } from '../xmlscreen.js';
import { Api } from '../api.js';
import { toast } from '../ui.js';

const apiFor = {
  /* القائمة الأولى تأتي من أول تبويب في MagicIndicator لا من كل الغرف */
  homeBasic: async () => {
    const basic = await Api.homeBasic();
    const first = (basic.tabs && basic.tabs[0] && basic.tabs[0].id) || 'follow';
    const list = await Api.homeRooms(first).catch(() => ({ list: basic.rooms || [] }));
    return { ...basic, tabRooms: list.list };
  },
  discover: () => Api.discover(),
  messages: () => Api.messages(),
  me: () => Api.me(),
  purse: () => Api.purse(),
  room: (params) => Api.room(params.id),
  user: (params) => Api.user(params.uid)
};

/* تبويبات activity_main: main_fragment فوق، و TabView بارتفاع 77/375 أسفل الشاشة */
const TAB_SCREENS = ['home', 'discover', 'messages', 'me'];

export default {
  html(params = {}) {
    const tab = TAB_SCREENS.includes(params.screen) ? params.screen : '';
    return `<div class="live" data-live>
      <header class="live-bar"><button data-back aria-label="رجوع">‹</button>
        <span data-live-name></span>
        <button data-measure>قياسات</button>
      </header>
      <div class="live-stage" data-stage dir="rtl"></div>
      ${tab ? tabbar(tab) : ''}
      <div class="live-specs" data-specs hidden></div>
    </div>`;
  },

  async mount(root, params = {}) {
    /* الاسم من الوسائط، ثم من المسار المركّب نفسه (يلتقط حالة الجذر بلا هاش) */
    const name = params.screen || root.closest('.screen')?.dataset.route
      || location.hash.replace(/^#\/?/, '').split('/')[0];
    const stage = root.querySelector('[data-stage]');
    root.querySelector('[data-live-name]').textContent = name;
    root.querySelector('[data-back]').addEventListener('click', () => back());
    if (TAB_SCREENS.includes(name)) bindTabs(root);
    const specs = root.querySelector('[data-specs]');
    root.querySelector('[data-measure]').addEventListener('click', () => {
      const rows = [...stage.querySelectorAll('[data-id]')].map((el) => {
        const r = el.getBoundingClientRect();
        const sr = stage.getBoundingClientRect();
        return `<div class="lvs-row"><b>${el.dataset.id}</b><code>${Math.round(r.left - sr.left)},${Math.round(r.top - sr.top)} · ${Math.round(r.width)}×${Math.round(r.height)}</code></div>`;
      }).join('');
      specs.innerHTML = `<div class="lvs-row"><b>الحاوية</b><code>${Math.round(stage.clientWidth)}×${Math.round(stage.clientHeight)}</code></div>${rows}`;
      specs.hidden = false;
    });

    let spec;
    try {
      spec = await loadScreenSpec(name);
    } catch (e) {
      stage.innerHTML = `<p class="live-err">${e.message}</p>`;
      return;
    }

    stage.style.background = spec.bg || '#FFFFFF';

    let data = {};
    try {
      data = await (apiFor[spec.api] || (() => Promise.resolve({})))(params);
    } catch (e) {
      stage.innerHTML = `<p class="live-err">تعذّر جلب البيانات: ${e.message}</p>`;
      return;
    }

    const resolveArg = (path) => {
      if (path == null) return undefined;
      if (typeof path === 'number') return path;
      return String(path).split('.').reduce((o, k) => (o == null ? undefined : o[k]), data);
    };

    /* قناع دخول الغرفة: view_room_loading_mask كما في RoomFrameActivity،
       وفيه SVGAImageView يشغّل loading/loading_kiyo.svga الحقيقي */
    let joinMask = null;
    let joinBorn = 0;
    if (name === 'room') {
      joinBorn = performance.now();
      try {
        const maskTree = await loadLayout('view_room_loading_mask');
        joinMask = document.createElement('div');
        joinMask.className = 'live-join-mask';
        /* فوق المسرح لا داخله: mountLive يفرّغ المسرح عند التركيب */
        root.appendChild(joinMask);
        renderLayout({ ...maskTree, t: 'ConstraintLayout' }, joinMask);
      } catch (e) { joinMask = null; }
    }

    try {
      await mountLive(stage, spec, data, {
        /* تبويبات MagicIndicator: نفس مسار التطبيق /api/home/v4/videoRoom */
        onTab: async (tab, conf = {}) => {
          const list = await Api.homeRooms(conf.cat ? 'hot' : tab, conf.cat ? tab : '');
          return list.list;
        },
        go: (step) => go(step.to, step.arg ? { id: resolveArg(step.arg), uid: resolveArg(step.arg), screen: resolveArg(step.arg) } : {}),
        toast: (step) => toast(step.text || ''),
        recharge: async () => {
          await Api.recharge(600);
          const fresh = await Api.purse();
          const el = stage.querySelector('[data-id="tv_diamond_count"]');
          if (el) el.textContent = String(fresh.diamond);
          toast('تم الشحن');
        }
      });
    } catch (e) {
      stage.innerHTML = `<p class="live-err">${e.message}</p>`;
    }

    /* القناع يبقى زمناً كافياً لظهور الرسم (كما في انتظار الاتصال بالقناة) */
    if (joinMask) {
      const wait = Math.max(0, 1200 - (performance.now() - joinBorn));
      setTimeout(() => joinMask && joinMask.remove(), wait);
    }

    /* RechargeView: بطاقات الشحن تُطلق حدثاً صاعداً بدل ربط مباشر */
    stage.addEventListener('x-recharge', async (e) => {
      await Api.recharge(e.detail.gold);
      const fresh = await Api.purse();
      const el = stage.querySelector('[data-id="tv_diamond_count"]');
      if (el) el.textContent = String(fresh.diamond);
      toast('تم الشحن');
    });

    /* SplashActivity: شاشة البداية تنتقل تلقائياً إلى الرئيسية بعد عدّاد «تخطي» */
    if (name === 'splash') {
      setTimeout(() => {
        if (document.body.contains(root)) go('home', { screen: 'home' });
      }, 2200);
    }
  }
};
