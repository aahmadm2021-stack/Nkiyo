import { go, back } from '../nav.js';
import { renderLayout, loadLayout } from '../xmlscreen.js';

/* عارض تخطيط أصلي: يعرض res/layout/<name>.xml كما هو (مقاسات/نصوص/ألوان/أصول) */
export default {
  html({ name } = {}) {
    return `
    <div class="xmlview">
      <header class="xv-bar">
        <button class="xv-back" data-back aria-label="رجوع">‹</button>
        <div class="xv-title">
          <b>${name ? name + '.xml' : '—'}</b>
          <span data-meta>res/layout</span>
        </div>
        <button class="xv-spec" data-measure>قياسات</button>
        <button class="xv-spec" data-spec>المواصفات</button>
      </header>
      <div class="xv-stage" data-stage dir="rtl"></div>
      <div class="xv-specs" data-specs hidden></div>
    </div>`;
  },

  async mount(root, { name } = {}) {
    root.querySelector('[data-back]').addEventListener('click', () => back('xml'));
    const stage = root.querySelector('[data-stage]');
    if (!name) {
      stage.innerHTML = '<p class="xv-empty">لم يُحدَّد تخطيط</p>';
      return;
    }
    try {
      const tree = await loadLayout(name);
      renderLayout(tree, stage);
      const meta = root.querySelector('[data-meta]');
      const w = tree.w === 'match_parent' ? 'match_parent' : (tree.w || 'wrap') + 'dp';
      const h = tree.h === 'match_parent' ? 'match_parent' : (tree.h || 'wrap') + 'dp';
      meta.textContent = `${tree.t} · ${w} × ${h}`;
      const specs = root.querySelector('[data-specs]');
      specs.innerHTML = `
        <div class="xvs-row"><b>الملف</b><code>res/layout/${name}.xml</code></div>
        <div class="xvs-row"><b>الجذر</b><code>${tree.cls || tree.t}</code></div>
        <div class="xvs-row"><b>العرض</b><code>${w}</code></div>
        <div class="xvs-row"><b>الارتفاع</b><code>${h}</code></div>
        ${tree.inlinedFrom ? `<div class="xvs-row"><b>مضمّن من</b><code>${tree.inlinedFrom}</code></div>` : ''}
        <p class="xvs-note">كل القيم معروضة بوحدة dp = px داخل إطار 390px (كثافة مرجعية 1x)،
        والنصوص من <code>values-ar</code>، والخلفيات من <code>res/drawable</code>، والصور من <code>res/mipmap</code>.</p>`;
    } catch (e) {
      stage.innerHTML = `<p class="xv-empty">${e.message}</p>`;
    }
    root.querySelector('[data-measure]').addEventListener('click', () => {
      const specs = root.querySelector('[data-specs]');
      const rows = [...stage.querySelectorAll('[data-id]')].slice(0, 60).map((el) => {
        const r = el.getBoundingClientRect();
        const sr = stage.getBoundingClientRect();
        return `<div class="xvs-row"><b>${el.dataset.id}</b><code>${Math.round(r.left - sr.left)},${Math.round(r.top - sr.top)} · ${Math.round(r.width)}×${Math.round(r.height)}</code></div>`;
      }).join('');
      specs.innerHTML = `<div class="xvs-row"><b>الحاوية</b><code>${Math.round(stage.clientWidth)}×${Math.round(stage.clientHeight)}</code></div>${rows}`;
      specs.hidden = false;
    });

    root.querySelector('[data-spec]').addEventListener('click', () => {
      const s = root.querySelector('[data-specs]');
      s.hidden = !s.hidden;
    });
  }
};
