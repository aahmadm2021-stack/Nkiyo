import { tabbar, bindTabs, go } from '../nav.js';
import { icon, esc, avatar, toast } from '../ui.js';
import { Api } from '../api.js';

/* MessageListFragment (NIM RecentContact) */
export default {
  html: () => `
    <div class="page">
      <div class="page-head" style="display:flex;align-items:center;gap:10px">
        <h1 style="margin:0;flex:1">رسالة</h1>
        <button class="icon-btn" data-read>${icon('check')}</button>
      </div>
      <div style="flex:1;overflow-y:auto" data-list><div class="empty">جارٍ التحميل…</div></div>
      ${tabbar('messages')}
    </div>`,

  async mount(root) {
    bindTabs(root);
    const list = root.querySelector('[data-list]');
    try {
      const data = await Api.messages();
      list.innerHTML = data.list.map((c) => `
        <div class="conv" data-uid="${c.uid}">
          ${avatar({ nick: c.nick, avatar: c.avatar }, { size: 48 })}
          <div class="mid"><b>${esc(c.nick)}</b><span>${esc(c.lastMsg)}</span></div>
          <div class="right"><small>${esc(c.time)}</small>
            ${c.unread ? `<span class="badge">${c.unread}</span>` : ''}</div>
        </div>`).join('');
      list.querySelectorAll('[data-uid]').forEach((row) => row.addEventListener('click', () => {
        go('profile', { uid: row.dataset.uid });
      }));
    } catch (e) {
      toast('تعذر تحميل الرسائل');
      list.innerHTML = '<div class="empty">لا توجد محادثات</div>';
    }
    root.querySelector('[data-read]')?.addEventListener('click', () => {
      list.querySelectorAll('.badge').forEach((b) => b.remove());
      toast('تم تعليم الكل كمقروء');
    });
  }
};
