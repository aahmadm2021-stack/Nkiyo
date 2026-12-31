
export const routes = {};
const stack = [];
let appEl;

export function initNav(el) { appEl = el; }

export function current() { return stack[stack.length - 1]; }

export function go(name, params = {}, { replace = false, back: isBack = false } = {}) {
  const mod = routes[name];
  if (!mod) { console.warn('unknown route', name); return; }
  const prev = appEl.firstElementChild;
  if (prev && !isBack) {
    prev.classList.add('leave');
    setTimeout(() => prev.remove(), 170);
  } else if (prev) {
    prev.remove();
  }

  const wrap = document.createElement('div');
  wrap.className = 'screen ' + (isBack ? 'fade' : 'enter');
  wrap.dataset.route = name;
  wrap.innerHTML = mod.html(params);
  appEl.appendChild(wrap);

  if (replace) stack.pop();
  stack.push({ name, params });
  mod.mount?.(wrap, params);
}

export function back(fallback = 'home') {
  if (stack.length <= 1) return go(fallback, {}, { replace: true });
  stack.pop();
  const prev = stack.pop();
  go(prev.name, prev.params, { back: true });
}

export function reset(name, params = {}) {
  stack.length = 0;
  go(name, params, { replace: true });
}

/* TabView (activity_main.xml بنسبة 375:77) — أيقونات mipmap الحقيقية:
   icon_main_{home,info,message,person}_{normal,select} + icon_main_start_room في المنتصف */
const TABS = [
  { id: 'home', label: 'متابع', img: 'home' },
  { id: 'discover', label: 'اكتشاف', img: 'info' },
  { id: 'start', label: '', img: null },
  { id: 'messages', label: 'رسالة', img: 'message' },
  { id: 'me', label: 'أنا', img: 'person' }
];

export function tabbar(active) {
  return `<nav class="tabbar">${TABS.map((it) => {
    if (it.id === 'start') {
      return `<button class="tab tab-start" data-start-live aria-label="بدء البث">
        <img src="assets/img/icon_main_start_room.webp" alt=""></button>`;
    }
    const on = it.id === active;
    return `<button class="tab ${on ? 'on' : ''}" data-tab="${it.id}">
      <img src="assets/img/icon_main_${it.img}_${on ? 'select' : 'normal'}.webp" alt="">
      <span>${it.label}</span>
      ${it.id === 'messages' ? '<i class="dot"></i>' : ''}
    </button>`;
  }).join('')}</nav>`;
}

export function bindTabs(root) {
  root.querySelectorAll('[data-tab]').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.dataset.tab;
      if (current()?.name === id) return;
      reset(id);
    });
  });
}
