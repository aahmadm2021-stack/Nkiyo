import { back, go } from '../nav.js';
import { icon, esc, avatar, toast, sheet, coins, giftIcon } from '../ui.js';
import { Api } from '../api.js';

/* UserInfoActivity — منظور الزائر (Visitor) مقابل Self */
export default {
  html() {
    return `
    <div class="profile">
      <div class="pf-cover" data-cover style="background:linear-gradient(135deg,#3B1E63,#7B2D8E 55%,#F57495)">
        <div class="pf-bar">
          <button class="icon-btn" data-back>${icon('back')}</button>
          <span style="flex:1"></span>
          <button class="icon-btn" data-share>${icon('send')}</button>
        </div>
      </div>
      <div class="pf-body">
        <div class="pf-id">
          <div data-avatar></div>
          <div class="who">
            <b data-nick>—</b>
            <span data-meta>—</span>
          </div>
        </div>
        <div class="pf-actions">
          <button class="btn btn-gold" data-follow style="height:38px">+ متابعة</button>
          <button class="btn btn-ghost" data-msg style="height:38px">${icon('msg')} رسالة</button>
          <button class="btn btn-ghost" data-gift style="height:38px;flex:0 0 46px">${icon('gift')}</button>
        </div>
        <div class="pf-stats">
          <div><b data-followers>—</b><span>متابع</span></div>
          <div><b data-following>—</b><span>متابعة</span></div>
          <div><b data-charm>—</b><span>سحر</span></div>
          <div><b data-wealth>—</b><span>ثروة</span></div>
        </div>
        <div class="pf-tabs">
          <button class="ptab on" data-tab="gifts">الهدايا</button>
          <button class="ptab" data-tab="frames">الإطارات</button>
          <button class="ptab" data-tab="medals">الميداليات</button>
        </div>
      </div>
      <div class="gift-wall" data-wall></div>
    </div>`;
  },

  async mount(root, params) {
    root.querySelector('[data-back]').addEventListener('click', () => back('home'));
    let user = null;
    let followed = false;

    const renderWall = (tab, gifts) => {
      const wall = root.querySelector('[data-wall]');
      if (tab === 'gifts') {
        wall.innerHTML = gifts.map((g, i) => `<div class="gw">${icon(giftIcon(g.id))}<small>×${[12, 8, 5, 3, 2, 1, 1, 1][i] || 1}</small></div>`).join('');
      } else if (tab === 'frames') {
        wall.innerHTML = ['ذهبي', 'وردي', 'ناري', 'ملكي'].map((f) => `<div class="gw">${icon('star')}<small>${f}</small></div>`).join('');
      } else {
        wall.innerHTML = ['بطل', 'نجم', 'مميز', 'ملكي'].map((m, i) => `<div class="gw">${icon(['trophy', 'medal', 'star', 'crown'][i])}<small>${m}</small></div>`).join('');
      }
    };

    try {
      const data = await Api.user(params.uid);
      user = data.user;
      root.querySelector('[data-avatar]').innerHTML = avatar(user, { size: 74, vip: true });
      root.querySelector('[data-nick]').innerHTML = `${esc(user.nick)} <span class="pill gold">VIP ${user.vipGrade}</span>`;
      root.querySelector('[data-meta]').textContent = `ID: ${user.erbanNo} · ${user.country.name} · ${user.sex === 'female' ? 'أنثى' : 'ذكر'} ${user.age}`;
      root.querySelector('[data-followers]').textContent = user.followers;
      root.querySelector('[data-following]').textContent = user.following;
      root.querySelector('[data-charm]').textContent = user.charm;
      root.querySelector('[data-wealth]').textContent = user.wealth;
      renderWall('gifts', data.gifts);
    } catch (e) { toast(e.message); }

    root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
      root.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('on', x === b));
      renderWall(b.dataset.tab, []);
    }));

    root.querySelector('[data-follow]').addEventListener('click', (e) => {
      followed = !followed;
      e.currentTarget.textContent = followed ? 'تمت المتابعة' : '+ متابعة';
      e.currentTarget.classList.toggle('btn-ghost', followed);
      toast(followed ? 'تمت المتابعة' : 'تم إلغاء المتابعة');
    });

    root.querySelector('[data-msg]').addEventListener('click', () => {
      go('messages');
    });

    root.querySelector('[data-gift]').addEventListener('click', () => {
      sheet({
        title: 'إرسال هدية إلى ' + (user?.nick || ''),
        body: `<div style="padding:10px 16px 20px;font-size:12px;color:var(--text-2)">
          ادخل إلى غرفة ${esc(user?.nick || '')} لإرسال الهدايا أثناء البث.
        </div>`,
        footer: `<button class="btn btn-gold btn-lg" style="flex:1" data-go>دخول الغرفة</button>`,
        onMount(wrap, close) {
          wrap.querySelector('[data-go]').addEventListener('click', () => {
            close();
            if (user?.roomId) go('room', { id: user.roomId });
            else toast('المستخدم غير متصل بغرفة الآن');
          });
        }
      });
    });

    root.querySelector('[data-share]').addEventListener('click', () => toast('تم نسخ رابط الملف الشخصي'));
  }
};
