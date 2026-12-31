import { go, back } from '../nav.js';

/* فهرس كل التخطيطات المستخرجة من الحزمة (645) */
const GROUPS = [
  ['activity', 'شاشات (Activity)'],
  ['fragment', 'شاشات (Fragment)'],
  ['dialog', 'نوافذ (Dialog)'],
  ['item', 'عناصر قوائم (item)'],
  ['layout_', 'تخطيطات مركّبة'],
  ['', 'أخرى']
];

export default {
  html() {
    return `
    <div class="xmlindex">
      <header class="xi-bar">
        <button class="xv-back" data-back aria-label="رجوع">‹</button>
        <b>فهرس التخطيطات</b>
        <span class="xi-count" data-count>—</span>
      </header>
      <div class="xi-search"><input data-q placeholder="ابحث باسم التخطيط…" autocomplete="off"></div>
      <div class="xi-list" data-list></div>
    </div>`;
  },

  async mount(root) {
    root.querySelector('[data-back]').addEventListener('click', () => back('me'));
    const list = root.querySelector('[data-list]');
    let index = [];
    try {
      index = await (await fetch('data/index.json')).json();
    } catch (e) {
      list.innerHTML = '<p class="xv-empty">تعذّر تحميل الفهرس</p>';
      return;
    }
    root.querySelector('[data-count]').textContent = index.length + ' تخطيطاً';

    const render = (q = '') => {
      const ql = q.trim().toLowerCase();
      const items = index.filter((i) => !ql || i.name.toLowerCase().includes(ql));
      const byGroup = GROUPS.map(([prefix, label]) => {
        let names;
        if (prefix === '') {
          const known = GROUPS.slice(0, -1).flatMap(([p]) => p).filter(Boolean);
          names = items.filter((i) => !known.some((p) => i.name.startsWith(p)));
        } else if (prefix === 'layout_') {
          names = items.filter((i) => i.name.startsWith('layout_'));
        } else {
          names = items.filter((i) => i.name.startsWith(prefix + '_'));
        }
        return [label, names];
      }).filter(([, names]) => names.length);

      list.innerHTML = byGroup.map(([label, names]) => `
        <section class="xi-group">
          <h3>${label} <span>${names.length}</span></h3>
          <div class="xi-rows">
            ${names.map((i) => `<button class="xi-row" data-name="${i.name}">${i.name}</button>`).join('')}
          </div>
        </section>`).join('') || '<p class="xv-empty">لا نتائج</p>';

      list.querySelectorAll('[data-name]').forEach((b) => {
        b.addEventListener('click', () => go('x', { name: b.dataset.name }));
      });
    };
    render();
    root.querySelector('[data-q]').addEventListener('input', (e) => render(e.target.value));
  }
};
