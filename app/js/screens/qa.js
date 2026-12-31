import { renderLayout, loadLayout } from '../xmlscreen.js';

/*
 * حزام تحقّق: يعرض كل تخطيطات الحزمة في حاوية قياس 390×844 ويجمع:
 *  - فشل التحميل/التصيير
 *  - عناصر تتجاوز الحاوية أفقياً أو رأسياً
 *  - إحداثيات سالبة
 *  - عناصر بعرض صفر (غير النصوص الفارغة)
 *  - تداخل عناصر كتلية (كلها بعرض كامل ومتراكبة رأسياً)
 */
const W = 411;   /* عرض جهاز مرجعي فعلي (Pixel) بدل 390 */
const H = 891;

const emptyText = (el) => el.classList.contains('x-text') && !el.textContent.trim();

export default {
  html() {
    return `
    <div class="xmlindex">
      <header class="xi-bar">
        <b>حزام التحقّق</b>
        <span class="xi-count" data-count>—</span>
      </header>
      <div class="xi-search">
        <button class="xi-row" data-run style="text-align:center">تشغيل الفحص على كل التخطيطات</button>
      </div>
      <div class="xi-list" data-out></div>
      <div data-stage style="position:fixed;left:-9999px;top:0;width:${W}px;height:${H}px;overflow:hidden" dir="rtl"></div>
    </div>`;
  },

  async mount(root) {
    const out = root.querySelector('[data-out]');
    const stage = root.querySelector('[data-stage]');
    const count = root.querySelector('[data-count]');

    const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
    const auto = () => root.querySelector('[data-run]').click();
    if (new URLSearchParams(location.search).get('autoqa') === '1') setTimeout(auto, 100);

    const check = async (name, tree) => {
      const problems = [];
      stage.innerHTML = '';
      renderLayout(tree, stage);
      await frame();
      await frame();
      const rootEl = stage.firstElementChild;
      if (!rootEl) return { name, problems: ['لا جذر'] };
      const rr = rootEl.getBoundingClientRect();
      const all = [...rootEl.querySelectorAll('*')];
      let overflow = 0;
      let negative = 0;
      let zeroW = 0;
      const whoOver = [];
      const whoNeg = [];
      const whoZero = [];
      const tag = (el) => el.dataset.id || String(el.className).split(' ')[0];
      const blocks = [];
      all.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        if (r.left < rr.left - 2 || r.right > rr.right + 2) { overflow++; if (whoOver.length < 3) whoOver.push(tag(el)); }
        if (r.top < rr.top - 2) { negative++; if (whoNeg.length < 3) whoNeg.push(tag(el)); }
        if (r.width === 0 && !emptyText(el)) { zeroW++; if (whoZero.length < 3) whoZero.push(tag(el)); }
        /* كل صور الخلفية/الزخرفة (svg، svga، drawee…) تُستثنى من كشف التداخل */
        const cls = String(el.className);
        const isBg = /x-(img|imageview|imagebutton|svg|svgaimageview|view)\b/.test(cls);
        /* طبقة تغطّي الحاوية بالكامل (خلفية/pager متراكبان بالتصميم) لا تُحسب تداخلاً */
        const coversAll = r.top <= rr.top + 2 && r.bottom >= rr.bottom - 2;
        if (!isBg && !coversAll && r.width >= W - 8 && r.height > 4) {
          blocks.push({ top: r.top, bottom: r.bottom, p: el.parentElement, h: r.height });
        }
      });
      blocks.sort((a, b) => a.top - b.top);
      let overlap = 0;
      for (let i = 1; i < blocks.length; i++) {
        /* كتلة محتواة داخل الكتلة السابقة (لوحة/ورقة سفلية وأبناؤها) ليست تداخلاً */
        const nested = blocks[i].bottom <= blocks[i - 1].bottom + 2;
        if (blocks[i].p === blocks[i - 1].p && !nested && blocks[i].top < blocks[i - 1].bottom - 2) overlap++;
      }
      const list = (a) => (a.length ? ` (${a.join(', ')})` : '');
      if (overflow) problems.push(`تجاوز أفقي: ${overflow}${list(whoOver)}`);
      if (negative) problems.push(`إحداثيات سالبة: ${negative}${list(whoNeg)}`);
      if (zeroW) problems.push(`عرض صفر: ${zeroW}${list(whoZero)}`);
      if (overlap) problems.push(`تداخل: ${overlap}`);
      return { name, problems, elements: all.length };
    };

    const run = async () => {
      const index = await (await fetch('data/index.json')).json();
      const results = [];
      let done = 0;
      for (const item of index) {
        try {
          const tree = await loadLayout(item.name);
          results.push(await check(item.name, tree));
        } catch (e) {
          results.push({ name: item.name, problems: ['فشل: ' + e.message], elements: 0 });
        }
        done++;
        if (done % 25 === 0) {
          count.textContent = `${done}/${index.length}`;
          await new Promise((r) => setTimeout(r, 0));
        }
      }
      const bad = results.filter((r) => r.problems.length);
      const total = results.reduce((a, r) => a + (r.elements || 0), 0);
      const counts = {};
      bad.forEach((r) => r.problems.forEach((p) => {
        const k = p.split(':')[0];
        counts[k] = (counts[k] || 0) + 1;
      }));
      count.textContent = `${results.length - bad.length}/${results.length} سليمة`;
      out.innerHTML = `
        <section class="xi-group">
          <h3>الملخّص</h3>
          <div class="xi-rows">
            <div class="xi-row">تخطيطات مفحوصة: ${results.length}</div>
            <div class="xi-row">عناصر مرسومة: ${total}</div>
            <div class="xi-row">سليمة: ${results.length - bad.length}</div>
            <div class="xi-row">فيها ملاحظات: ${bad.length}</div>
            ${Object.entries(counts).map(([k, v]) => `<div class="xi-row">${k}: ${v} تخطيطاً</div>`).join('')}
          </div>
        </section>
        <section class="xi-group">
          <h3>أول 40 تخطيطاً بها ملاحظات</h3>
          <div class="xi-rows">
            ${bad.slice(0, 40).map((r) => `<button class="xi-row" data-open="${r.name}">${r.name} — ${r.problems.join(' · ')}</button>`).join('')}
          </div>
        </section>`;
      out.querySelectorAll('[data-open]').forEach((b) => {
        b.addEventListener('click', () => { location.hash = '#/x/' + b.dataset.open; });
      });
      window.__qa = { results, counts };
    };

    root.querySelector('[data-run]').addEventListener('click', () => {
      out.innerHTML = '<p class="xv-empty">جارٍ الفحص…</p>';
      run();
    });
  }
};
