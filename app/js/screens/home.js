import { go, tabbar, bindTabs } from '../nav.js';
import { icon, esc, num, avatar, toast, sheet, coins } from '../ui.js';
import { Api } from '../api.js';

/* LivePagerFragment + layout_widget_home_item.xml (159:180, زوايا dp_7) */
let cache = { basic: null, tab: 'hot', rooms: [] };

export function roomCard(room) {
  const isVideo = room.type !== 3;
  return `
    <article class="room-card" data-room="${room.id}">
      <div class="rc-cover" style="background:${room.cover}"></div>
      <div class="rc-top">
        <span class="rc-badge ${isVideo ? 'live' : 'audio'}">
          ${icon(isVideo ? 'play' : 'mic')}${isVideo ? 'بث' : 'صوتي'}
        </span>
        <span class="rc-viewers">${icon('eye')}${num(room.onlineNum)}</span>
      </div>
      ${room.isPkRunning ? `<span class="pill pk rc-pk">PK</span>` : ''}
      <div class="rc-bottom">
        <span class="rc-nick ${room.vipGrade >= 5 ? 'vip' : ''}">${esc(room.nick)}</span>
        <span class="rc-title">${esc(room.title)}</span>
        <span class="rc-meta">
          <span class="rc-flag">${room.country.code}</span>
          <span class="rc-tag">${esc(room.country.name)} · ${esc(room.tag)}</span>
        </span>
      </div>
    </article>`;
}

function startLiveSheet() {
  sheet({
    title: 'بدء البث',
    body: `
      <div style="padding:4px 16px 14px;display:grid;gap:10px">
        <div style="font-size:11px;color:var(--text-3)">اختر نوع الغرفة (live_prepare_*)</div>
        <div class="menu-grid" style="padding:0">
          ${[
            ['mic', 'بث صوتي'],
            ['play', 'بث فيديو'],
            ['user', 'متعدد الضيوف'],
            ['dice', 'غرفة ألعاب']
          ].map(([ic, label]) => `
            <button class="menu-item" data-live="${label}">
              <span class="icbox">${icon(ic)}</span><span>${label}</span>
            </button>`).join('')}
        </div>
        <div class="section-title" style="margin:6px 0 0">عدد المقاعد</div>
        <div class="chips" style="padding:0">
          ${['4 مقاعد', '6 مقاعد', '9 مقاعد'].map((s, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-seat="${s}">${s}</button>`).join('')}
        </div>
        <input class="chat-input" style="height:44px" placeholder="اكتب عنواناً للبث" data-title>
        <p style="font-size:10px;color:var(--text-3);margin:0">البث يعني الموافقة على اتفاقية البث لكيو لايف</p>
      </div>`,
    footer: `<button class="btn btn-gold btn-lg" style="flex:1" data-start>بدأ البث</button>`,
    onMount(wrap, close) {
      let type = 'بث صوتي';
      wrap.querySelectorAll('[data-live]').forEach((b) => b.addEventListener('click', () => {
        type = b.dataset.live;
        wrap.querySelectorAll('[data-live]').forEach((x) => x.querySelector('.icbox').style.borderColor = '');
        b.querySelector('.icbox').style.borderColor = 'var(--gold)';
      }));
      wrap.querySelectorAll('[data-seat]').forEach((b) => b.addEventListener('click', () => {
        wrap.querySelectorAll('[data-seat]').forEach((x) => x.classList.remove('on'));
        b.classList.add('on');
      }));
      wrap.querySelector('[data-start]').addEventListener('click', () => {
        const title = wrap.querySelector('[data-title]').value.trim() || 'غرفتي الجديدة';
        close();
        toast(`جارٍ تجهيز «${title}» (${type})…`);
      });
    }
  });
}

export default {
  html() {
    const b = cache.basic;
    const banners = b?.banners || [];
    return `
    <div class="home">
      <div class="home-head">
        <div class="home-row">
          <div class="home-tabs" id="htabs">
            ${(b?.tabs || [{ id: 'follow', name: 'متابع' }]).map((t) => `
              <button class="htab ${t.id === cache.tab ? 'on' : ''}" data-htab="${t.id}">${esc(t.name)}</button>`).join('')}
          </div>
          <div class="home-act">
            <button data-search title="بحث">${icon('search')}</button>
            <button data-golive class="live-dot" title="بدء بث">${icon('plus')}</button>
          </div>
        </div>
      </div>

      <div class="home-body">
        <div class="banner" style="background:${banners[0]?.bg || 'linear-gradient(120deg,#7B2D8E,#F57495)'}">
          <h3>${esc(banners[0]?.title || 'مهرجان الهدايا')}</h3>
          <p>${esc(banners[0]?.sub || 'هدايا مضاعفة')}</p>
          <div class="dots"><i class="on"></i><i></i><i></i></div>
        </div>
        <div class="room-grid" id="grid">${cache.rooms.map(roomCard).join('')}</div>
        ${cache.rooms.length ? '' : '<div class="empty">لا توجد غرفة بعد ~ نذهب الأخري！</div>'}
      </div>

      ${tabbar('home')}
    </div>`;
  },

  async mount(root) {
    bindTabs(root);

    const renderGrid = () => {
      const grid = root.querySelector('#grid');
      if (grid) grid.innerHTML = cache.rooms.map(roomCard).join('') || '<div class="empty">لا توجد غرفة بعد ~ نذهب الأخري！</div>';
      bindCards();
    };

    const bindCards = () => {
      root.querySelectorAll('[data-room]').forEach((card) => {
        card.addEventListener('click', () => go('room', { id: card.dataset.room }));
      });
    };

    if (!cache.basic) {
      try {
        const [basic, rooms] = await Promise.all([Api.homeBasic(), Api.homeRooms(cache.tab)]);
        cache.basic = basic;
        cache.rooms = rooms.list;
      } catch (e) {
        toast('تعذر الاتصال بالخادم');
      }
      const tabsEl = root.querySelector('#htabs');
      if (tabsEl && cache.basic) {
        tabsEl.innerHTML = cache.basic.tabs.map((t) => `
          <button class="htab ${t.id === cache.tab ? 'on' : ''}" data-htab="${t.id}">${esc(t.name)}</button>`).join('');
        bindTabsRow();
      }
      renderGrid();
    } else {
      bindCards();
    }

    function bindTabsRow() {
      root.querySelectorAll('[data-htab]').forEach((b) => {
        b.addEventListener('click', async () => {
          if (b.dataset.htab === cache.tab) return;
          cache.tab = b.dataset.htab;
          root.querySelectorAll('[data-htab]').forEach((x) => x.classList.toggle('on', x === b));
          const rooms = await Api.homeRooms(cache.tab).catch(() => ({ list: [] }));
          cache.rooms = rooms.list;
          renderGrid();
        });
      });
    }
    bindTabsRow();

    root.querySelector('[data-golive]').addEventListener('click', startLiveSheet);
    root.querySelector('[data-search]').addEventListener('click', () => go('discover', { focus: true }));
  }
};
