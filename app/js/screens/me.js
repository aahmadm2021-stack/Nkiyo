import { tabbar, bindTabs, go } from '../nav.js';
import { esc, toast } from '../ui.js';
import { Api } from '../api.js';

/* MineFragment — fragment_me_main.xml (من full-resources-archive.zip)
   bg_mine.xml: تدرّج 270° ‎#FFF5E9 → #FFFAF2
   iv_avatar 100dp · tv_nick_name 20dp أسود · شارات المستوى 26dp · PrettyID 14dp + ic_id_copy
   عدّادات الأصدقاء/المتابَعين/المعجبين (20dp / 12dp #333)
   bg_wallet = bg_mine_wallet_1 · iv_wallet = bg_mine_wallet_2 · tv_wallet 14dp أبيض · wallet_check 14dp #FC643C
   rv_list_1 = shape_me_bottom (أبيض، زوايا سفلية 15dp) · rv_list_2 = shape_white_r_15 (حشو 23dp)
   عناصر الشبكة: item_mine_one — أيقونة 40dp + عنوان 12dp #666666 */

const GRID_1 = [
  ['ic_me_invitation', 'دعوة', 'invite'],
  ['ic_me_medal', 'الميداليات', 'medal'],
  ['ic_me_level', 'مستواي', 'level'],
  ['ic_me_vip', 'VIP', 'vip']
];
const GRID_2 = [
  ['ic_me_shop', 'متجر', 'shop'],
  ['ic_me_watch_list', 'سجل المشاهدة', 'history'],
  ['ic_me_black', 'القائمة السوداء', 'black'],
  ['ic_me_feedback', 'ملاحظات', 'feedback'],
  ['ic_me_agency', 'وكالة', 'agency'],
  ['ic_me_broadcaster', 'المذيعون', 'broadcaster'],
  ['ic_me_host_record', 'سجل المضيف', 'hostrecord'],
  ['ic_me_mission', 'المهام', 'mission'],
  ['ic_me_gift', 'جدار الهدايا', 'giftwall'],
  ['ic_me_wallet', 'محفظتي', 'wallet'],
  ['ic_me_settings', 'الإعدادات', 'settings'],
  ['ic_me_about', 'حول التطبيق', 'about']
];

const cell = ([img, label, act]) => `
  <button class="mine-cell" data-act="${act}">
    <img src="assets/img/mine/${img}.webp" alt="">
    <span>${label}</span>
  </button>`;

export default {
  html() {
    return `
    <div class="me">
      <div class="me-bg"></div>
      <div class="scroll me-scroll">
        <div class="me-head">
          <div class="me-avatar" data-avatar></div>
          <div class="me-nick" data-nick>—</div>
          <div class="me-idrow">
            <span data-id>ID: —</span>
            <button class="me-copy" data-copy><img src="assets/img/mine/ic_id_copy.webp" alt="نسخ"></button>
          </div>
          <div class="me-stats">
            <div><b data-friends>0</b><span>الأصدقاء</span></div>
            <div><b data-attentions>0</b><span>متابَعون</span></div>
            <div><b data-fans>0</b><span>المعجبون</span></div>
          </div>
        </div>

        <div class="me-wallet" data-wallet>
          <div class="mw-left">
            <span class="mw-title">محفظتي</span>
            <span class="mw-sub" data-gold>—</span>
          </div>
          <span class="mw-check">يفحص</span>
          <img class="mw-art" src="assets/img/mine/bg_mine_wallet_2.webp" alt="">
        </div>

        <div class="mine-card">
          <div class="mine-grid">${GRID_1.map(cell).join('')}</div>
        </div>

        <div class="mine-card mine-card-2">
          <div class="mine-grid">${GRID_2.map(cell).join('')}</div>
        </div>
      </div>
      ${tabbar('me')}
    </div>`;
  },

  async mount(root) {
    bindTabs(root);
    let me = null;
    try {
      const res = await Api.user(10001);
      me = res?.user || res;
    } catch (e) { toast('تعذّر تحميل الملف'); }

    if (me) {
      root.querySelector('[data-nick]').textContent = me.nick || '—';
      root.querySelector('[data-id]').textContent = 'ID: ' + (me.uid || '—');
      root.querySelector('[data-friends]').textContent = me.friends ?? 0;
      root.querySelector('[data-attentions]').textContent = me.following ?? me.attentions ?? 0;
      root.querySelector('[data-fans]').textContent = me.fans ?? me.followers ?? 0;
      root.querySelector('[data-gold]').textContent = (me.gold ?? me.wealth ?? 0).toLocaleString('en-US');
      const av = me.avatar || {};
      root.querySelector('[data-avatar]').innerHTML =
        `<span class="me-av" style="background:${av.bg || 'linear-gradient(135deg,#FFD84D,#FA5E70)'}">${esc(av.initial || (me.nick || 'K')[0])}</span>`;
    }

    root.querySelector('[data-copy]').addEventListener('click', () => {
      const id = root.querySelector('[data-id]').textContent.replace('ID: ', '');
      navigator.clipboard?.writeText(id);
      toast('تم نسخ المعرّف');
    });

    const actions = {
      wallet: () => go('wallet'),
      vip: () => go('vip'),
      settings: () => go('settings'),
      medal: () => toast('MedalListActivity'),
      invite: () => toast('UserInvitationActivity'),
      shop: () => toast('DressUpMallActivity'),
      history: () => toast('WatchLiveListActivity'),
      black: () => toast('BlackListActivity'),
      feedback: () => toast('FeedbackActivity'),
      agency: () => toast('الوكالة'),
      broadcaster: () => toast('قائمة المذيعين'),
      hostrecord: () => toast('سجل المضيف (WebView)'),
      mission: () => toast('المهام اليومية'),
      giftwall: () => go('profile', { id: 10001 }),
      level: () => toast('مستواي (WebView)'),
      about: () => toast('AboutActivity')
    };
    root.querySelectorAll('[data-act]').forEach((b) => {
      b.addEventListener('click', () => (actions[b.dataset.act] || (() => toast('قريباً')))());
    });
  }
};
