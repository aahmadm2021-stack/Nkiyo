import { back } from '../nav.js';
import { icon, esc, toast, coins } from '../ui.js';
import { Api } from '../api.js';

/* WalletActivity — كونيزات / الماس / شحن (Google Play Billing) */
const PACKS = [
  { gold: 600, price: '4.99$', tag: '' },
  { gold: 1300, price: '9.99$', tag: 'الأكثر مبيعاً' },
  { gold: 2800, price: '19.99$', tag: '' },
  { gold: 6500, price: '49.99$', tag: '+8%' },
  { gold: 14000, price: '99.99$', tag: '+12%' },
  { gold: 30000, price: '199.99$', tag: '+20%' }
];

export default {
  html: () => `
    <div class="page">
      <div class="topbar">
        <button class="icon-btn" data-back>${icon('back')}</button>
        <h1>المحفظة</h1>
        <button class="icon-btn" data-history>${icon('history')}</button>
      </div>
      <div class="scroll" style="flex:1">
        <div class="wallet-hero">
          <div class="row">
            <div>
              <span>رصيد الكونيزات</span>
              <b>${icon('coin')} <span data-gold>—</span></b>
            </div>
            <div>
              <span>الماس</span>
              <b style="color:#9BE7FF">${icon('diamond')} <span data-diamond>—</span></b>
            </div>
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-gold btn-sm" data-first>أول شحن (مضاعف)</button>
            <button class="btn btn-ghost btn-sm" data-vip>ترقية VIP</button>
          </div>
        </div>

        <div class="section-title">باقات الشحن</div>
        <div class="pkg-grid">
          ${PACKS.map((p, i) => `
            <div class="pkg" data-pack="${i}">
              ${p.tag ? `<span class="tag">${p.tag}</span>` : ''}
              <b>${icon('coin')} ${coins(p.gold)}</b>
              <span>${p.price}</span>
            </div>`).join('')}
        </div>

        <div class="section-title">آخر العمليات</div>
        <div class="list">
          <div class="list-row">${icon('gift', 'ic')} إرسال هدية <span class="val">- 520</span></div>
          <div class="list-row">${icon('dice', 'ic')} كيس حظ <span class="val" style="color:#41FE88">+ 188</span></div>
          <div class="list-row">${icon('coin', 'ic')} شحن <span class="val" style="color:#41FE88">+ 1300</span></div>
        </div>
      </div>
    </div>`,

  async mount(root) {
    root.querySelector('[data-back]').addEventListener('click', () => back('me'));

    const paint = (w) => {
      root.querySelector('[data-gold]').textContent = coins(w.gold);
      root.querySelector('[data-diamond]').textContent = coins(w.diamond);
    };

    try { paint(await Api.purse()); } catch { toast('تعذر تحميل المحفظة'); }

    root.querySelectorAll('[data-pack]').forEach((el) => el.addEventListener('click', async () => {
      const pack = PACKS[Number(el.dataset.pack)];
      try {
        const w = await Api.recharge(pack.gold);
        paint(w);
        toast(`تم شحن ${coins(pack.gold)} كونيزات`);
      } catch (e) { toast(e.message); }
    }));

    root.querySelector('[data-first]').addEventListener('click', async () => {
      const w = await Api.recharge(600);
      paint(w);
      toast('تم تفعيل أول شحن: +600 كونيزات');
    });
    root.querySelector('[data-vip]').addEventListener('click', () => toast('افتح صفحة VIP من قائمة «أنا»'));
    root.querySelector('[data-history]').addEventListener('click', () => toast('سجل العمليات'));
  }
};
