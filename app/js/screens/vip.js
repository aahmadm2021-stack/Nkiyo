import { back } from '../nav.js';
import { icon, esc, toast, coins } from '../ui.js';
import { Api } from '../api.js';

/* VIP & Noble system — /vip/getVipGrade */
export default {
  html: () => `
    <div class="page">
      <div class="topbar">
        <button class="icon-btn" data-back>${icon('back')}</button>
        <h1>VIP</h1>
        <span style="width:36px"></span>
      </div>
      <div class="scroll" style="flex:1">
        <div class="wallet-hero" style="background:linear-gradient(135deg,#2B0B33,#7B2D8E 55%,#FEC018)">
          <div class="row">
            <div><span>مستواك الحالي</span><b data-grade>—</b></div>
            <div><span>نقطة الخبرة</span><b data-exp>—</b></div>
          </div>
          <div style="height:6px;border-radius:6px;background:rgba(0,0,0,.3);overflow:hidden">
            <i data-bar style="display:block;height:100%;width:0;background:linear-gradient(90deg,#FFE45C,#FFF3A8);transition:width .5s"></i>
          </div>
        </div>
        <div class="section-title">مستويات VIP</div>
        <div data-levels></div>
      </div>
    </div>`,

  async mount(root) {
    root.querySelector('[data-back]').addEventListener('click', () => back('me'));
    try {
      const data = await Api.vip();
      root.querySelector('[data-grade]').textContent = `VIP ${data.grade}`;
      root.querySelector('[data-exp]').textContent = data.exp + '%';
      root.querySelector('[data-bar]').style.width = data.exp + '%';
      root.querySelector('[data-levels]').innerHTML = data.levels.map((l) => `
        <div class="vip-card">
          <h3>${esc(l.name)} ${l.grade === data.grade ? '<span class="pill gold" style="font-size:10px">مستواك</span>' : ''}</h3>
          <ul>${l.perks.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
          <div style="display:flex;align-items:center;gap:10px">
            <b style="color:var(--gold);font-size:13px;display:flex;align-items:center;gap:4px">${icon('coin')} ${coins(l.price)}</b>
            <button class="btn btn-gold btn-sm" data-buy="${l.grade}" style="margin-inline-start:auto">ترقية</button>
          </div>
        </div>`).join('');
      root.querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', () => {
        toast(`تم إرسال طلب ترقية إلى VIP ${b.dataset.buy}`);
      }));
    } catch (e) { toast(e.message); }
  }
};
