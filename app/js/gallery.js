import { renderLayout, loadLayout, relayout } from './xmlscreen.js';

const grid = document.getElementById('grid');
const countEl = document.getElementById('count');
const qEl = document.getElementById('q');
const chipsEl = document.getElementById('chips');

const CATS = [
  ['real', 'شاشات فعلية', n => /^(fragment|layout)_/.test(n) && !/^layout_/.test(n)],
  ['screens', 'كل الشاشات', n => /^(activity|fragment)_/.test(n)],
  ['room', 'غرفة', n => /(room|live|mic|seat|gift)/.test(n)],
  ['dialog', 'نوافذ', n => /(dialog|popup|window)/.test(n)],
  ['item', 'عناصر', n => /^(item|layout)_/.test(n)],
  ['all', 'الكل', () => true],
];
let cat = CATS[0];

const all = await fetch('data/index.json').then(r => r.json());
let shown = [];

function build() {
  const q = qEl.value.trim().toLowerCase();
  shown = all.filter(x => cat[2](x.name) && (!q || x.name.toLowerCase().includes(q)));
  grid.innerHTML = '';
  countEl.textContent = `${shown.length} شاشة`;
  const frag = document.createDocumentFragment();
  for (const item of shown) {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<h2>${item.name}</h2>
      <div class="dev"><div class="inner" data-name="${item.name}"></div>
      <a href="layout.html?name=${item.name}" target="_blank" title="افتح بالحجم الكامل"></a></div>`;
    frag.appendChild(card);
  }
  grid.appendChild(frag);
  observe();
}

const io = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    const host = e.target;
    io.unobserve(host);
    const name = host.dataset.name;
    loadLayout(name).then(tree => {
      try {
        renderLayout(tree, host);
        relayout(host);
      } catch (err) {
        host.innerHTML = '<div class="ph">تعذّر العرض</div>';
      }
    }).catch(() => { host.innerHTML = '<div class="ph">لا يوجد</div>'; });
  }
}, { rootMargin: '300px' });

function observe() {
  grid.querySelectorAll('.inner').forEach(el => io.observe(el));
}

for (const [key, label, fn] of CATS) {
  const b = document.createElement('button');
  b.className = 'chip' + (cat[0] === key ? ' on' : '');
  b.textContent = label;
  b.onclick = () => {
    cat = CATS.find(c => c[0] === key);
    chipsEl.querySelectorAll('.chip').forEach(c => c.classList.remove('on'));
    b.classList.add('on');
    build();
  };
  chipsEl.appendChild(b);
}

let t;
qEl.oninput = () => { clearTimeout(t); t = setTimeout(build, 180); };
build();
