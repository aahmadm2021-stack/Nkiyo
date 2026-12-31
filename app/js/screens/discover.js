import { go, tabbar, bindTabs } from '../nav.js';
import { icon, esc, avatar, toast } from '../ui.js';
import { Api } from '../api.js';

/* FindInfomationFragment — «اكتشاف» */
export default {
  html() {
    return `
    <div class="page">
      <div class="page-head">
        <h1>اكتشاف</h1>
        <label class="search">${icon('search')}
          <input data-search placeholder="ابحث عن غرفة أو مستخدم" autofocus>
        </label>
      </div>
      <div class="chips" data-types></div>
      <div class="feed" data-feed><div class="empty">جارٍ التحميل…</div></div>
      ${tabbar('discover')}
    </div>`;
  },

  async mount(root, params) {
    bindTabs(root);
    const feed = root.querySelector('[data-feed]');
    const typesEl = root.querySelector('[data-types]');
    let data = { types: [], list: [] };
    let active = 'all';

    const render = () => {
      const list = data.list.filter((x) => active === 'all' || x.type === active);
      feed.innerHTML = list.map((x) => `
        <div class="feed-row" data-go="${x.roomId}">
          ${avatar({ nick: x.nick, avatar: { bg: 'linear-gradient(135deg,#7B2D8E,#F57495)' } }, { size: 44 })}
          <div class="txt"><b>${esc(x.nick)}</b><span>${esc(x.text)}</span></div>
          <span class="time">${esc(x.time)}</span>
        </div>`).join('') || '<div class="empty">لا توجد نتائج</div>';
      feed.querySelectorAll('[data-go]').forEach((row) => row.addEventListener('click', () => {
        go('room', { id: row.dataset.go });
      }));
    };

    try {
      data = await Api.discover();
      typesEl.innerHTML = data.types.map((t) => `
        <button class="chip ${t.id === active ? 'on' : ''}" data-type="${t.id}">${esc(t.name)}</button>`).join('');
      typesEl.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => {
        active = b.dataset.type;
        typesEl.querySelectorAll('[data-type]').forEach((x) => x.classList.toggle('on', x === b));
        render();
      }));
      render();
    } catch (e) {
      toast('تعذر تحميل الاكتشاف');
      feed.innerHTML = '<div class="empty">لا توجد نتائج</div>';
    }

    const input = root.querySelector('[data-search]');
    if (params?.focus) setTimeout(() => input?.focus(), 260);
    input?.addEventListener('input', () => {
      const q = input.value.trim();
      if (!q) return render();
      const list = data.list.filter((x) => (x.nick + x.text).includes(q));
      feed.innerHTML = list.map((x) => `
        <div class="feed-row" data-go="${x.roomId}">
          ${avatar({ nick: x.nick, avatar: { bg: 'linear-gradient(135deg,#41C7E8,#7B2D8E)' } }, { size: 44 })}
          <div class="txt"><b>${esc(x.nick)}</b><span>${esc(x.text)}</span></div>
        </div>`).join('') || '<div class="empty">لا توجد نتائج</div>';
      feed.querySelectorAll('[data-go]').forEach((row) => row.addEventListener('click', () => go('room', { id: row.dataset.go })));
    });
  }
};
