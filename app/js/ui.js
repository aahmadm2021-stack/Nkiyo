export const icon = (name, cls = '') => `<svg class="ic ${cls}"><use href="#i-${name}"></use></svg>`;

const GIFT_ICONS = ['flower', 'heart', 'cake', 'gift', 'star', 'bag', 'diamond', 'trophy',
  'car', 'rocket', 'plane', 'castle', 'planet', 'crown', 'bomb', 'coin'];

export const giftIcon = (id = 1) => GIFT_ICONS[(Number(id) - 1 + GIFT_ICONS.length) % GIFT_ICONS.length];

export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

export const num = (n) => {
  if (n >= 10000) return (n / 1000).toFixed(1).replace('.0', '') + 'K';
  if (n >= 1000) return (n / 1000).toFixed(1).replace('.0', '') + 'K';
  return String(n);
};

export const coins = (n) => Number(n).toLocaleString('en-US');

export const initials = (name = '') => name.trim().charAt(0);

export function avatar(user, { size = 44, vip = false, cls = '' } = {}) {
  const bg = user?.avatar?.bg || 'linear-gradient(135deg,#F57495,#7B2D8E)';
  const style = `width:${size}px;height:${size}px;background:${bg}`;
  const ring = vip || user?.vipGrade >= 5 ? ' av-vip' : '';
  return `<div class="avatar ${ring} ${cls}" style="${style}">${esc(initials(user?.nick || 'K'))}</div>`;
}

export function toast(msg, ms = 1700) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('on'), ms);
}

export function vibrate(ms = 12) {
  if (navigator.vibrate) navigator.vibrate(ms);
}

export const on = (root, selector, event, handler) => {
  root.querySelectorAll(selector).forEach((el) => el.addEventListener(event, handler));
};

export const qs = (sel, root = document) => root.querySelector(sel);

export function sheet({ title, body, footer = '', onMount }) {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  wrap.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true">
      <div class="sheet-head"><h3>${esc(title)}</h3>
        <button class="icon-btn" data-close>${icon('close')}</button></div>
      ${body}
      ${footer ? `<div class="sheet-foot">${footer}</div>` : ''}
    </div>`;
  const close = () => {
    wrap.style.animation = 'fadeOut .16s ease both';
    setTimeout(() => wrap.remove(), 150);
  };
  wrap.addEventListener('click', (e) => {
    if (e.target === wrap || e.target.closest('[data-close]')) close();
  });
  document.getElementById('phone').appendChild(wrap);
  if (onMount) onMount(wrap, close);
  return { el: wrap, close };
}

export function giftFx(emoji, label) {
  const fx = document.createElement('div');
  fx.className = 'gift-fx';
  fx.innerHTML = `<div class="big">${emoji}</div><div class="lbl">${esc(label)}</div>`;
  document.getElementById('phone').appendChild(fx);
  setTimeout(() => fx.remove(), 1700);
}

export function coinRain() {
  const rain = document.createElement('div');
  rain.className = 'coin-rain';
  for (let i = 0; i < 18; i++) {
    const c = document.createElement('i');
    c.textContent = '🪙';
    c.style.left = Math.random() * 100 + '%';
    c.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
    c.style.animationDelay = Math.random() * 0.6 + 's';
    rain.appendChild(c);
  }
  document.getElementById('phone').appendChild(rain);
  setTimeout(() => rain.remove(), 3400);
}
