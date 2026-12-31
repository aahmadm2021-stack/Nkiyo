/* تطبيق Kiyo — واجهة واحدة كاملة تعمل ببيانات الخادم الحقيقية. */

const app = document.getElementById('app');
const toastEl = document.getElementById('toast');

const COVERS_FOR_WALL = [
  'linear-gradient(135deg,#F57495,#7B2D8E)', 'linear-gradient(135deg,#41C7E8,#1D5C8C)',
  'linear-gradient(135deg,#FFC158,#B96A1B)', 'linear-gradient(135deg,#8E5CF7,#3B1E63)',
  'linear-gradient(135deg,#4ADE80,#0F766E)', 'linear-gradient(135deg,#FEC018,#7C2D12)',
];

const GIFTS_EMOJI = {
  'وردة': '🌹', 'قلب': '💖', 'دبدوب': '🧸', 'تاج': '👑', 'سيارة': '🚗', 'صاروخ': '🚀',
  'قصر': '🏰', 'طائرة': '✈️', 'باقة ورد': '💐', 'شوكولاتة': '🍫', 'دولار': '💵', 'ألماس': '💎',
};

const state = {
  data: null,
  /* باقات الشحن: بيانات (تأتي من الـ API في الأصل) لا واجهة */
  rechargePacks: [
    { id: 60, amount: 60, price: '0.99 $' },
    { id: 300, amount: 300, price: '4.99 $' },
    { id: 980, amount: 980, price: '14.99 $' },
    { id: 1980, amount: 1980, price: '29.99 $' },
    { id: 3280, amount: 3280, price: '49.99 $' },
    { id: 6480, amount: 6480, price: '99.99 $' },
  ],
  dressItems: [
    { id: 9001, name: 'تاج ذهبي', price: 1200 },
    { id: 9002, name: 'سيارة رياضية', price: 8800 },
    { id: 9003, name: 'إطار نجم', price: 600 },
    { id: 9004, name: 'عباءة ملكية', price: 2400 },
    { id: 9005, name: 'أجنحة', price: 3600 },
    { id: 9006, name: 'قبعة', price: 300 },
  ],
  coins: 12860,
  diamonds: 340,
  following: new Set(),
  owned: new Set(),
  seats: {},
  chat: [],
  route: 'splash',
  stack: [],
  homeTab: 'follow',
  rankTab: 'wealth',
  settings: { notify: true, sound: true, vibe: false, private: false },
  lang: localStorage.getItem('kiyo.lang') || 'ar',
};

/* لغات التطبيق كما في LanguageActivity.J2() بالترتيب نفسه */
const LANGS = [
  ['en', 'English'], ['ar', 'العربية'], ['vi', 'Tiếng Việt'], ['in', 'Indonesia'],
  ['es', 'Español'], ['pt', 'Português'], ['th', 'ภาศาไทย'], ['tr', 'Türkçe'],
  ['fa', 'فارسی'], ['cn', '简体中文'], ['tw', '繁體中文'],
];
const RTL_LANGS = ['ar', 'fa'];
const LANG_HTML = { cn: 'zh-CN', tw: 'zh-TW' };
let DICT = {};

const t = (key, fallback = '') => DICT[key] || fallback || key;

async function setLang(code) {
  try {
    DICT = await (await fetch(`i18n/${code}.json`, { cache: 'no-store' })).json();
  } catch { DICT = {}; }
  state.lang = code;
  localStorage.setItem('kiyo.lang', code);
  document.documentElement.lang = LANG_HTML[code] || code;
  document.documentElement.dir = RTL_LANGS.includes(code) ? 'rtl' : 'ltr';
}

const money = (n) => n.toLocaleString('en-US');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const flag = (c) => c?.flagUrl
  ? `<img class="flag" src="${c.flagUrl}" alt="">`
  : '';

const avatar = (u, size = 44) =>
  `<div class="avatar" style="width:${size}px;height:${size}px;background:${u?.avatar?.bg || '#3B1E63'};
     display:grid;place-items:center;font-weight:800;font-size:${Math.round(size / 2.6)}px;color:#fff">
     ${esc(u?.avatar?.initial || u?.nick?.[0] || 'K')}</div>`;

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => toastEl.classList.remove('on'), 1400);
}

/* علم الدولة الحالية (iv_national_flag) */
/* countryCode = مفتاح الاتصال في CountryInfo */
function dialOf(c) { return (c && (c.countryCode || c.dial)) || ''; }

function flagUrl() {
  const c = state.country || {};
  return c.flagUrl || c.countryIcon || `/api/flag/${c.code || 'EG'}`;
}

/* w2(): نافذة التواصل من ClientConfigure */
function contactDialog() {
  const cfg = state.data.clientConfigure || {};
  const num = (v) => (v ? `\u2066${v}\u2069` : '—');
  openTip(t('tip_tips', 'ملاحظة'), [
    t('contact_us_tip', 'نرجو التواصل معنا عبر الواتس اب'),
    `${t('contact_us_content_ar', 'العربية:')}${num(cfg.customServiceAr)}`,
    `${t('contact_us_content_en', 'الإنجليزية:')}${num(cfg.customServiceEn)}`,
  ].join('\n'));
}

/* زر «ارسال»: يرسل الرمز ثم يشغّل عدّاد zc.c */
function bindSendCode(btn, phone) {
  let timer = null;
  btn.onclick = async () => {
    if (timer) return;
    if (!/^\d{6,15}$/.test(phone.value.trim())) { toast(t('phone_format_error', 'رقم الهاتف غير صحيح')); return; }
    const r = await api('/api/acc/sms/send', { phone: phone.value.trim() });
    if (r.code !== 0) { toast(t('phone_format_error', 'رقم الهاتف غير صحيح')); return; }
    toast(t('send_success_msg', 'إرسال بنجاح'));
    const label = btn.textContent;
    let left = 60;
    btn.disabled = true;
    btn.textContent = left + 's';
    timer = setInterval(() => {
      left -= 1;
      if (left <= 0) { clearInterval(timer); timer = null; btn.disabled = false; btn.textContent = label; }
      else btn.textContent = left + 's';
    }, 1000);
  };
}

/* DialogManager.u(tip_tips, body) — نافذة نصية بزر تأكيد */
function openTip(title, body) {
  const wrap = document.createElement('div');
  wrap.className = 'dlgwrap';
  wrap.innerHTML = `<div class="dlg">
      <b>${esc(title)}</b>
      <div class="dlgbody">${esc(body).replace(/\n/g, '<br>')}</div>
      <button class="dlgok">${esc(t('confirm', 'حسناً'))}</button>
    </div>`;
  wrap.addEventListener('click', (e) => {
    if (e.target === wrap || e.target.closest('.dlgok')) wrap.remove();
  });
  app.appendChild(wrap);
}

function save() {
  try {
    localStorage.setItem('kiyo.app', JSON.stringify({
      coins: state.coins, diamonds: state.diamonds,
      following: [...state.following], owned: [...state.owned], settings: state.settings,
    }));
  } catch {}
}

function restore() {
  try {
    const s = JSON.parse(localStorage.getItem('kiyo.app') || '{}');
    if (typeof s.coins === 'number') state.coins = s.coins;
    if (typeof s.diamonds === 'number') state.diamonds = s.diamonds;
    state.following = new Set(s.following || []);
    state.owned = new Set(s.owned || []);
    Object.assign(state.settings, s.settings || {});
  } catch {}
}

/* ───────────── التوجيه ───────────── */
function go(name, params = {}, { back = false } = {}) {
  if (!back && state.route) state.stack.push({ name: state.route, params: state.params || {} });
  state.route = name;
  state.params = params;
  const view = SCREENS[name];
  if (!view) return;
  app.innerHTML = '';
  const el = document.createElement('div');
  el.className = 'screen';
  app.appendChild(el);
  const out = typeof view === 'function' ? view(params, el) : view;
  el.innerHTML = out.html;
  out.mount?.(el);
}

function back(fallback = 'home') {
  const prev = state.stack.pop();
  if (prev) go(prev.name, prev.params, { back: true });
  else go(fallback, {}, { back: true });
}

/* ───────────── عناصر مشتركة ───────────── */
/* layout_widget_tab.xml: 4 تبويبات بأيقونات icon_main_* وخلفية color_FFFFC839 */
const TABS = () => [
  ['home', t('main_home', 'صفحة رئيسية'), 'home'],
  ['discover', t('main_find', 'اكتشاف'), 'info'],
  ['messages', t('main_msg', 'رسالة'), 'message'],
  ['me', t('main_me', 'انا'), 'person'],
];

const tabbar = (active) => `
  <div class="tabs">
    <img class="tabsbg" src="assets/res/icon_main_tab_bg.webp" alt="">
    ${TABS().map(([r, label, icon]) => `
      <button data-go="${r}" class="${r === active ? 'on' : ''}">
        <img class="tabicon" src="assets/res/icon_main_${icon}_${r === active ? 'select' : 'normal'}.webp" alt="">
        <span class="tablabel">${esc(label)}</span>
      </button>`).join('')}
  </div>`;

const topbar = (title, { backBtn = true, right = '' } = {}) => `
  <div class="top">
    ${backBtn ? `<button class="iconbtn" data-back><svg><use href="#i-back"/></svg></button>` : ''}
    <h1>${esc(title)}</h1><div class="sp"></div>${right}
  </div>`;

/* AppToolBar: شريط أبيض، عنوان 18dp #252525، سهم رجوع 22dp */
const whitebar = (title) => `
  <div class="vbar">
    <button class="vback" data-back><svg><use href="#i-back"/></svg></button>
    <b>${esc(title)}</b><div class="vbarsp"></div>
  </div>`;

const roomCard = (r) => `
  <div class="roomcard" data-room="${r.id}" style="background:${r.cover}">
    ${r.isPkRunning ? '<span class="pk">PK</span>' : ''}
    <span class="live"><i class="dot"></i>${r.onlineNum}</span>
    <div class="t ell">${esc(r.title)}</div>
    <div class="h">${flag(r.country)}<span class="ell">${esc(r.nick)}</span></div>
  </div>`;

/* layout_widget_home_item.xml: نسبة 159:180، زوايا 7dp، اسم 16dp، عنوان 14dp، عدّاد 12dp */
const homeCard = (r) => `
  <div class="hcard" data-room="${r.id}">
    <div class="hcover" style="background:${r.cover}"></div>
    <i class="hgrad hgradt"></i><i class="hgrad hgradb"></i>
    <span class="hlv">${r.roomLvIcon}</span>
    ${r.isPkRunning ? '<img class="hpk" src="assets/res/ic_pk.webp" alt="">' : ''}
    <div class="hnick">
      ${flag(r.country)}
      <span class="ell">${esc(r.nick)}</span>
    </div>
    <div class="htitle ell">${esc(r.title)}</div>
    <div class="htag"><i class="hdot"></i>${r.onlineNum}</div>
  </div>`;

/* ───────────── الشاشات ───────────── */
const SCREENS = {
  splash: () => ({
    /* مطابق لـ res/drawable/bg_splash_anniversary.xml:
       خلفية #F9F8F4 + splash_anniversary (250dp) عند 193dp + splash_logo عند 621dp */
    html: `
      <div class="splash">
        <img class="anniv" src="assets/res/splash_anniversary.webp" alt="">
        <img class="logo2" src="assets/res/splash_logo.webp" alt="">
        <button class="splashskip" data-go="login">${esc(t('skip', 'تخطي'))}</button>
      </div>`,
    mount: () => setTimeout(() => { if (state.route === 'splash') go('login', {}, { back: true }); }, 2000),
  }),

  verify: () => ({
    html: `
      <div class="page light">
        <div class="vbar">
          <button class="vback" data-back aria-label="back"><svg><use href="#i-back"/></svg></button>
          <b>${esc(t('verify_code_login', 'تسجيل الدخول برمز التحقق'))}</b>
          <span class="vbarsp"></span>
        </div>
        <div class="vform">
          <div class="vfield">
            <img class="vflag" src="${flagUrl()}" alt="" data-go="selectCountry">
            <span class="vcc" data-go="selectCountry">\u2066+${esc(dialOf(state.country))}\u2069</span>
            <i class="vline"></i>
            <input class="vphone" type="tel" maxlength="20" placeholder="${esc(t('input_phone', 'يرجى إدخال رقم الهاتف'))}">
          </div>
          <div class="vfield vfield2">
            <input class="vcode" inputmode="numeric" maxlength="6" placeholder="${esc(t('please_input_verify_code', 'يرجى إدحال رمز المصادق'))}">
            <button class="vsend">${esc(t('send', 'ارسال'))}</button>
          </div>
          <div class="vfoot"><button class="vcontact">${esc(t('wallet_call_us', 'اتصل بنا'))}</button></div>
        </div>
        <button class="vnext" disabled>${esc(t('login', 'تسجيل الدخول'))}</button>
      </div>`,
    mount: (el) => {
      const phone = el.querySelector('.vphone');
      const code = el.querySelector('.vcode');
      const next = el.querySelector('.vnext');
      const sync = () => { next.disabled = !(phone.value.trim() && code.value.trim()); };
      phone.addEventListener('input', sync);
      code.addEventListener('input', sync);
      bindSendCode(el.querySelector('.vsend'), phone);
      el.querySelector('.vcontact').onclick = () => contactDialog();
      next.onclick = async () => {
        const r = await api('/api/acc/phone/auth/login', { phone: phone.value.trim(), code: code.value.trim() });
        if (r.code !== 0) { toast(t(r.message || 'phone_format_error', 'رقم الهاتف غير صحيح')); return; }
        state.myUid = r.data.uid || r.data.user?.uid || state.myUid;
        try { localStorage.setItem('kiyo.token', r.data.token); } catch {}
        state.stack.length = 0;
        go('home');
      };
    },
  }),

  /* مطابق لـ res/layout/activity_pwd_login.xml */
  pwdLogin: () => ({
    html: `
      <div class="page light">
        <div class="vbar">
          <button class="vback" data-back aria-label="back"><svg><use href="#i-back"/></svg></button>
          <b>${esc(t('password_login', 'تسجيل الدخول بكلمة السر'))}</b>
          <span class="vbarsp"></span>
        </div>
        <div class="vform">
          <div class="vfield">
            <img class="vflag" src="${flagUrl()}" alt="">
            <span class="vcc">\u2066+${esc(dialOf(state.country))}\u2069</span>
            <i class="vline"></i>
            <input class="vphone" type="tel" maxlength="20" placeholder="${esc(t('input_phone', 'يرجى إدخال رقم الهاتف'))}">
          </div>
          <div class="vfield vfield2">
            <input class="vpwd" type="password" maxlength="12" placeholder="${esc(t('input_password', 'يرجى كتب كلمة سر'))}">
          </div>
          <div class="vlinks">
            <button class="vlink" data-go="verify">${esc(t('sms_login', 'تسجيل الدخول عبر الرسائل القصيرة'))}</button>
            <span class="vlinkssp"></span>
            <button class="vlink" data-go="forget">${esc(t('forget_password', 'نسي كلمة سر'))}</button>
            <i class="vsep"></i>
            <button class="vlink vcontact2">${esc(t('wallet_call_us', 'اتصل بنا'))}</button>
          </div>
        </div>
        <button class="vnext" disabled>${esc(t('login', 'تسجيل الدخول'))}</button>
      </div>`,
    mount: (el) => {
      const phone = el.querySelector('.vphone');
      const pwd = el.querySelector('.vpwd');
      const next = el.querySelector('.vnext');
      const sync = () => { next.disabled = !(phone.value.trim() && pwd.value.trim()); };
      phone.addEventListener('input', sync);
      pwd.addEventListener('input', sync);
      el.querySelector('.vcontact2').onclick = () => contactDialog();
      el.querySelector('.vflag').onclick = () => go('selectCountry');
      next.onclick = async () => {
        const r = await api('/api/acc/phone/login', { phone: phone.value.trim(), password: pwd.value });
        if (r.code !== 0) { toast(t('phone_format_error', 'رقم الهاتف غير صحيح')); return; }
        state.myUid = r.data.uid || r.data.user?.uid || state.myUid;
        state.stack.length = 0;
        go('home');
      };
    },
  }),

  /* مطابق لـ res/layout/activity_forget_psw.xml */
  forget: () => ({
    html: `
      <div class="page light">
        <div class="vbar">
          <button class="vback" data-back aria-label="back"><svg><use href="#i-back"/></svg></button>
          <b>${esc(t('forget_password', 'نسي كلمة سر'))}</b>
          <span class="vbarsp"></span>
        </div>
        <div class="vform">
          <div class="vfield">
            <img class="vflag" src="${flagUrl()}" alt="">
            <span class="vcc">\u2066+${esc(dialOf(state.country))}\u2069</span>
            <i class="vline"></i>
            <input class="vphone" type="tel" maxlength="20" placeholder="${esc(t('input_phone', 'يرجى إدخال رقم الهاتف'))}">
          </div>
          <div class="vfield vfield2">
            <input class="vcode" inputmode="numeric" maxlength="6" placeholder="${esc(t('please_input_verify_code', 'يرجى إدحال رمز المصادق'))}">
            <button class="vsend">${esc(t('send', 'ارسال'))}</button>
          </div>
          <div class="vfield vfield2">
            <input class="vpwd" type="password" maxlength="12" placeholder="${esc(t('please_input_new_pwd', 'يرجى إدخال كلمة سر جديدة'))}">
          </div>
          <div class="vfield vfield2">
            <input class="vpwd vpwd2" type="password" maxlength="12" placeholder="${esc(t('confirm_password', 'يرجى إدخال كلمة السر مرة أخرى'))}">
          </div>
        </div>
        <button class="vnext" disabled>${esc(t('confirm', 'متاكد'))}</button>
      </div>`,
    mount: (el) => {
      const [phone, code, pwd, pwd2] = [
        el.querySelector('.vphone'), el.querySelector('.vcode'),
        el.querySelector('.vpwd'), el.querySelector('.vpwd2')];
      const next = el.querySelector('.vnext');
      const sync = () => { next.disabled = !(phone.value.trim() && code.value.trim() && pwd.value.trim() && pwd2.value.trim()); };
      [phone, code, pwd, pwd2].forEach((i) => i.addEventListener('input', sync));
      bindSendCode(el.querySelector('.vsend'), phone);
      next.onclick = async () => {
        if (pwd.value !== pwd2.value) { toast(t('confirm_password', 'يرجى إدخال كلمة السر مرة أخرى')); return; }
        const r = await api('/api/acc/phone/reset/pwd', { phone: phone.value.trim(), code: code.value.trim(), password: pwd.value });
        if (r.code !== 0) { toast(t('phone_format_error', 'رقم الهاتف غير صحيح')); return; }
        toast(t('confirm', 'تم'));
        back();
      };
    },
  }),

  /* مطابق لـ res/layout/activity_binder_phone_number.xml */
  bindPhone: () => ({
    html: `
      <div class="page light">
        <div class="vbar">
          <button class="vback" data-back aria-label="back"><svg><use href="#i-back"/></svg></button>
          <b>${esc(t('bind_phone', 'ربط رقم الهاتف'))}</b>
          <span class="vbarsp"></span>
        </div>
        <div class="vform">
          <div class="vfield">
            <img class="vflag" src="${flagUrl()}" alt="">
            <span class="vcc">\u2066+${esc(dialOf(state.country))}\u2069</span>
            <i class="vline"></i>
            <input class="vphone" type="tel" maxlength="20" placeholder="${esc(t('input_phone', 'يرجى إدخال رقم الهاتف'))}">
          </div>
          <div class="vfield vfield2">
            <input class="vcode" inputmode="numeric" maxlength="6" placeholder="${esc(t('please_input_verify_code', 'يرجى إدحال رمز المصادق'))}">
            <button class="vsend">${esc(t('send', 'ارسال'))}</button>
          </div>
          <button class="vbind" disabled>${esc(t('ensure_bind', 'تاكد إرتباط'))}</button>
        </div>
      </div>`,
    mount: (el) => {
      const phone = el.querySelector('.vphone');
      const code = el.querySelector('.vcode');
      const btn = el.querySelector('.vbind');
      const sync = () => { btn.disabled = !(phone.value.trim() && code.value.trim()); };
      phone.addEventListener('input', sync);
      code.addEventListener('input', sync);
      bindSendCode(el.querySelector('.vsend'), phone);
      btn.onclick = async () => {
        const r = await api('/api/user/bind/phone', { phone: phone.value.trim(), code: code.value.trim() });
        if (r.code !== 0) { toast(t('phone_format_error', 'رقم الهاتف غير صحيح')); return; }
        toast(t('ensure_bind', 'تم الربط'));
        back();
      };
    },
  }),

  /* مطابق لـ res/layout/activity_complete_info.xml */
  completeInfo: () => ({
    html: `
      <div class="page light">
        <div class="vbar">
          <button class="vback" data-back aria-label="back"><svg><use href="#i-back"/></svg></button>
          <b>${esc(t('complete_user_info', 'استكمال المعلومات'))}</b>
          <span class="vbarsp"></span>
        </div>
        <input class="vnick" maxlength="200" placeholder="${esc(t('nick', 'لقبة'))}">
        <div class="vgender">
          <div class="vgitem on" data-g="1">
            <img class="vgicon" src="assets/res/ic_register_male_selected.webp" alt="">
            <span class="vglabel">${esc(t('gender_male', 'ذكر'))}</span>
          </div>
          <div class="vgitem" data-g="2">
            <img class="vgicon" src="assets/res/ic_register_female.webp" alt="">
            <span class="vglabel">${esc(t('gender_female', 'أنثى'))}</span>
          </div>
        </div>
        <button class="vconfirm">${esc(t('confirm', 'متاكد'))}</button>
      </div>`,
    mount: (el) => {
      const items = el.querySelectorAll('.vgitem');
      items.forEach((it) => {
        it.onclick = () => {
          items.forEach((x) => x.classList.remove('on'));
          it.classList.add('on');
          const male = it.dataset.g === '1';
          it.querySelector('.vgicon').src = `assets/res/ic_register_${male ? 'male_selected' : 'female'}.webp`;
          items.forEach((x) => {
            const m = x.dataset.g === '1';
            if (x !== it) x.querySelector('.vgicon').src = `assets/res/ic_register_${m ? 'male' : 'female'}.webp`;
          });
        };
      });
      el.querySelector('.vconfirm').onclick = () => {
        toast(t('confirm', 'تم'));
        state.stack.length = 0;
        go('home');
      };
    },
  }),

  /* مطابق لـ res/layout/activity_layout_select_country.xml */
  selectCountry: () => ({
    html: `
      <div class="page light">
        <div class="vbar">
          <button class="vback" data-back aria-label="back"><svg><use href="#i-back"/></svg></button>
          <b>${esc(t('please_select_country', 'يرجى تحديد بلد أو منطقة'))}</b>
          <span class="vbarsp"></span>
        </div>
        <div class="csearchrow">
          <div class="csearch">
            <svg class="csearchicon"><use href="#i-search"/></svg>
            <input class="csearchin" placeholder="${esc(t('search_country', 'البحث عن بلد'))}">
          </div>
          <button class="csearchbtn">${esc(t('search', 'بحث'))}</button>
        </div>
        <div class="clist"></div>
      </div>`,
    mount: (el) => {
      const list = el.querySelector('.clist');
      const input = el.querySelector('.csearchin');
      const all = state.data.countries || [];
      const name = (c) => (state.lang === 'ar' ? (c.name || c.countryNameStr) : (c.nameEn || c.name));
      const render = (q) => {
        const rows = all.filter((c) => !q || name(c).toLowerCase().includes(q.toLowerCase()) || String(dialOf(c)).includes(q));
        list.innerHTML = rows.map((c) => `
          <div class="crow" data-iso="${esc(c.code)}">
            <img class="cflag" src="${esc(c.flagUrl || '/api/flag/' + c.code)}" alt="">
            <span class="cname">${esc(name(c))}</span>
            <span class="ccode">\u2066+${esc(dialOf(c))}\u2069</span>
          </div>`).join('');
        list.querySelectorAll('.crow').forEach((row) => {
          row.onclick = () => {
            const c = rows.find((x) => String(x.code) === row.dataset.iso);
            state.country = c;
            back();
          };
        });
      };
      render('');
      input.addEventListener('input', () => render(input.value.trim()));
      el.querySelector('.csearchbtn').onclick = () => render(input.value.trim());
    },
  }),

  /* مطابق لـ res/layout/activity_login_main.xml */
  login: () => ({
    html: `
      <div class="login">
        <video class="bgvid" src="assets/media/login_welcome.mp4" autoplay muted loop playsinline></video>
        <button class="contact">${esc(t('wallet_call_us', 'اتصل بنا'))}</button>
        <img class="logo3" src="assets/res/launch_login_logo_title.webp" alt="Kiyo">
        <div class="stack">
          <button class="social gg" data-go="home">
            <img src="assets/res/ic_login_google.webp" alt=""><span>Google</span>
          </button>
          <button class="social fb" data-go="home">
            <img src="assets/res/ic_login_face_book.webp" alt=""><span>Facebook</span>
          </button>
          <div class="ordiv"><i></i><em>OR</em><i></i></div>
          <button class="phonebtn" data-go="verify" aria-label="${esc(t('login', 'تسجيل الدخول'))}">
            <span class="pcirc"><img src="assets/res/ic_login_phone.webp" alt=""></span>
          </button>
          <div class="agree">${esc(t('agreement_start_tips', 'بالتسجيل ، فإنك توافق على…'))}
            <a data-go="agreement" data-kind="terms">${esc(t('teams_of_service', 'شروط الخدمة'))}</a> &amp;
            <a data-go="agreement" data-kind="privacy">${esc(t('privacy_policy', 'سياسة الخصوصية'))}</a></div>
        </div>
      </div>`,
    mount: (el) => {
      const v = el.querySelector('.bgvid');
      if (v) v.play?.().catch(() => {});
      el.querySelector('.contact').onclick = () => {
        /* LoginActivity.t2(): العنوان tip_tips والجسم ثلاث أسطر بأرقام الدعم من الخادم */
        const cfg = state.data.clientConfigure || {};
        /* عزل LTR حول الرقم حتى لا ينقلب + في سياق عربي */
        const num = (v) => (v ? `\u2066${v}\u2069` : '—');
        const body = [
          t('contact_us_tip', 'نرجو التواصل معنا عبر الواتس اب'),
          `${t('contact_us_content_ar', 'العربية:')}${num(cfg.customServiceAr)}`,
          `${t('contact_us_content_en', 'الإنجليزية:')}${num(cfg.customServiceEn)}`,
        ].join('\n');
        openTip(t('tip_tips', 'ملاحظة'), body);
      };
    },
  }),

  /* مطابق لـ fragment_home_live_pager.xml + fragment_home_popular_pager.xml
     + layout_widget_home_item.xml + layout_widget_tab.xml */
  home: () => {
    const d = state.data;
    const tabs = [
      ['attention', t('attention', 'متابع')],
      ['hot', t('hot_room', 'هوت')],
      ['country', (state.country && (state.country.name || state.country.countryNameStr)) || t('country', 'مصر')],
    ];
    const rooms = state.homeTab === 'attention'
      ? d.rooms.slice(0, 8)
      : [...d.rooms].sort((a, b) => b.hotNum - a.hotNum).slice(0, 12);
    return {
      html: `
        <div class="hpage">
          <div class="hhead">
            <div class="hind">
              ${tabs.map(([k, label]) => `
                <button class="htab ${state.homeTab === k ? 'on' : ''}" data-tab="${k}">${esc(label)}</button>`).join('')}
            </div>
            <button class="hicon hscan" data-go="search" aria-label="${esc(t('search', 'بحث'))}">
              <img src="assets/res/icon_home_search.webp" alt="">
            </button>
            <button class="hicon hlive" data-go="room" aria-label="${esc(t('start_live', 'ابدأ البث'))}">
              <img src="assets/res/icon_start_live.webp" alt="">
            </button>
          </div>
          <div class="hscroll">
            <div class="hbanner" data-go="discover">
              <span class="hbannertag">${esc(t('ad', 'إعلان'))}</span>
              <b>${esc(t('gift_festival', 'مهرجان الهدايا — خصم 30%'))}</b>
            </div>
            <div class="hranks">
              <button class="hrank" data-go="rank">
                <span class="hranktitle">${esc(t('wealth_rank', 'ثراء'))}</span>
                <span class="hrankavs">${d.users.slice(0, 3).map((u, i) => `<img class="hrankav" src="/api/avatar/${u.uid}.svg" style="--i:${i}" alt="">`).join('')}</span>
              </button>
              <button class="hrank" data-go="rank">
                <span class="hranktitle">${esc(t('charm_rank', 'جاذبية'))}</span>
                <span class="hrankavs">${d.users.slice(3, 6).map((u, i) => `<img class="hrankav" src="/api/avatar/${u.uid}.svg" style="--i:${i}" alt="">`).join('')}</span>
              </button>
            </div>
            <div class="hgrid">${rooms.map(homeCard).join('')}</div>
          </div>
          ${tabbar('home')}
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-tab]').forEach((b) => {
          b.onclick = () => { state.homeTab = b.dataset.tab; go('home', {}, { back: true }); };
        });
      },
    };
  },

  /* مطابق لـ activity_find_activity.xml + fragment_find_infomation.xml */
  discover: () => ({
    html: `
      <div class="fpage">
        <div class="fhead"></div>
        <div class="fscroll">
          <h1 class="ftitle">${esc(t('find_title_discoveries', 'اكتشاف'))}</h1>
          <div class="fbanner" style="--r:343/131" data-go="rank"></div>
          <div class="fsect">
            <h2 class="fsub">${esc(t('find_title_exercise', 'النشاط'))}</h2>
            <button class="fmore" data-go="rank">${esc(t('find_title_exercise_more', 'أكثر>>'))}</button>
          </div>
          <div class="fbanner" style="--r:343/106" data-go="rank">
            <span class="fstatus">${esc(t('find_title_exercise_type_title_1', 'جديد'))}</span>
          </div>
        </div>
        ${tabbar('discover')}
      </div>`,
  }),

  /* مطابق لـ fragment_nim_recent_contacts.xml + fragment_recent_list.xml */
  messages: () => {
    const list = state.data.conversations || [];
    return {
      html: `
        <div class="fpage">
          <div class="fhead"></div>
          <div class="fscroll">
            <div class="mstop">
              <h1 class="ftitle">${esc(t('message_center', 'مركز الرسائل'))}</h1>
              <button class="mstopicon" data-act="clear" aria-label="${esc(t('message_clear', 'مسح'))}">
                <img src="assets/res/ic_yjqc.webp" alt="">
              </button>
              <button class="mstopicon" data-go="settings" aria-label="${esc(t('setting', 'الاعدادات'))}">
                <img src="assets/res/ic_sz.webp" alt="">
              </button>
            </div>
            <div class="msglist">
              ${list.map((c) => `
                <button class="msgrow" data-chat="${c.uid}">
                  <img class="msgav" src="/api/avatar/${c.uid}.svg" alt="">
                  <div class="msgtxt">
                    <b class="ell">${esc(c.nick)}</b>
                    <span class="ell">${esc(c.lastMsg)}</span>
                  </div>
                  <div class="msgend">
                    <span class="msgtime">${esc(c.time)}</span>
                    ${c.unread ? `<i class="msgbadge">${c.unread}</i>` : ''}
                  </div>
                </button>`).join('')}
            </div>
          </div>
          ${tabbar('messages')}
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-act="clear"]').forEach((b) => {
          b.onclick = () => toast(t('message_clear_success', 'تم المسح'));
        });
      },
    };
  },

  me: () => {
    const me = state.data.users[0];
    const grid1 = [
      ['ic_me_invitation', t('menu_my_recharge_share', 'مكافأة الدعوة'), 'invite'],
      ['ic_me_audio_room', t('menu_create_my_room', 'غرفة'), 'room'],
      ['ic_me_agency', t('my_guild', 'وكالة'), 'about'],
      ['ic_me_shop', t('dress_up_mall', 'متجر'), 'mall'],
      ['ic_me_vip', t('menu_vip', 'VIP'), 'vip'],
      ['ic_me_level', t('menu_level', 'درجة'), 'rank'],
      ['ic_me_medal', t('menu_medal', 'اشارة'), 'medal'],
      ['ic_me_host_record', t('anchor_record', 'راتب المضيف'), 'wallet'],
    ];
    const grid2 = [
      ['ic_me_watch_list', t('menu_history', 'تاريخ'), 'history'],
      ['ic_me_black', t('black_list', 'القائمة السوداء'), 'black'],
      ['ic_me_feedback', t('setting_feedback', 'تعليقات'), 'feedback'],
      ['ic_me_settings', t('setting', 'الاعدادات'), 'settings'],
    ];
    const cell = ([icon, label, route]) => `
      <button class="mecell" data-go="${route}">
        <img src="assets/res/${icon}.webp" alt="">
        <span>${esc(label)}</span>
      </button>`;
    return {
      html: `
        <div class="mepage">
          <div class="mebg"></div>
          <div class="mescroll">
            <div class="meavspace"></div>
            <div class="meavatar" data-go="profile">
              <img src="/api/avatar/${me.uid}.svg" alt="">
            </div>
            <div class="menick">${esc(me.nick)}</div>
            <div class="meid">
              <span>ID: ${me.erbanNo}</span>
              <img class="mecopy" src="assets/res/ic_id_copy.webp" alt="" data-copy="${me.erbanNo}">
            </div>
            <div class="mestats">
              <button class="mestat" data-go="friends">
                <b>${money(me.friends || 0)}</b><span>${esc(t('user_info_friend_number', 'أصدقاء'))}</span>
              </button>
              <button class="mestat" data-go="following">
                <b>${money(me.following || 0)}</b><span>${esc(t('room_my_follow', 'متابعون'))}</span>
              </button>
              <button class="mestat" data-go="fans">
                <b>${money(me.followers || 0)}</b><span>${esc(t('user_info_fans_number', 'مشجعون'))}</span>
              </button>
            </div>
            <button class="mewallet" data-go="wallet">
              <img class="mewalletbg" src="assets/res/bg_mine_wallet_1.webp" alt="">
              <img class="mewalleticon" src="assets/res/bg_mine_wallet_2.webp" alt="">
              <span class="mewallettitle">${esc(t('menu_my_wallet', 'محفظتي'))}</span>
              <span class="mewalletbtn">${esc(t('menu_my_wallet_check', 'فحص'))}</span>
            </button>
            <div class="mecard">${grid1.map(cell).join('')}</div>
            <div class="mecard mecard2">${grid2.map(cell).join('')}</div>
          </div>
          ${tabbar('me')}
        </div>`,
      mount: (el) => {
        const copy = el.querySelector('[data-copy]');
        if (copy) copy.onclick = () => { navigator.clipboard?.writeText(copy.dataset.copy); toast(t('message_view_copy_success', 'تم النسخ')); };
      },
    };
  },

  /* مطابق لـ activity_room.xml + multi_normal_micro_item.xml + layout_room_audio_bottom_view.xml + list_item_gift.xml */
  room: (params) => {
    const d = state.data;
    const room = d.rooms.find((r) => String(r.id) === String(params.id)) || d.rooms[0];
    const host = d.users.find((u) => u.nick === room.nick) || d.users[0];
    state.chat = state.chat.length ? state.chat : [
      { sys: true, text: `مرحباً بك في ${room.title}` },
      { nick: host.nick, text: 'أهلاً وسهلاً بالجميع 🌹' },
    ];
    const seats = state.seats[room.id] || {};
    const seatCount = room.seatCount || 8;
    return {
      html: `
        <div class="rm">
          <div class="rmbg" style="background:${room.cover}"></div>
          <div class="rmtop">
            <button class="rmback" data-back><svg><use href="#i-back"/></svg></button>
            <div class="rminfo">
              <b class="ell">${esc(room.title)}</b>
              <span>ID: ${room.id} · ${flag(room.country)} · ${room.onlineNum}</span>
            </div>
            <span class="rmlive"><i></i>LIVE</span>
            ${room.isPkRunning ? '<span class="rmpk">PK</span>' : ''}
          </div>
          <div class="rmseats">
            ${Array.from({ length: seatCount }, (_, i) => {
              const uid = seats[i];
              const u = uid ? d.users.find((x) => x.uid === uid) : null;
              const mine = uid === d.myUid;
              return `<button class="rmseat ${u ? 'on' : ''} ${mine ? 'mine' : ''}" data-seat="${i}">
                ${u
                  ? `<img class="rmav" src="/api/avatar/${u.uid}.svg" alt="">
                     <img class="rmwear" src="assets/res/ic_multi_micro_item_mask.webp" alt="">
                     <span class="rmnick ell">${esc(u.nick)}</span>
                     <span class="rmtag">${i === 0 ? 'مضيف' : 'ضيف'}</span>`
                  : `<img class="rmup" src="assets/res/ic_room_up_micro.webp" alt="">
                     <span class="rmnick">مقعد ${i + 1}</span>`}
              </button>`;
            }).join('')}
          </div>
          <div class="rmchat" id="chat">
            ${state.chat.map((m) => m.sys
              ? `<div class="rmbubble sys">${esc(m.text)}</div>`
              : `<div class="rmbubble ${m.me ? 'me' : ''}"><b>${esc(m.nick)}</b> ${esc(m.text)}</div>`).join('')}
          </div>
          <div class="rminput">
            <input id="msg" placeholder="${esc(t('say_something', 'قل شيئاً…'))}">
            <button id="send">${esc(t('send', 'إرسال'))}</button>
          </div>
          <div class="rmbar">
            <button class="rmbtn msg" id="msgBtn">
              <img src="assets/res/ic_room_msg.webp" alt="">
              <i class="rmbadge">3</i>
            </button>
            <button class="rmbtn" id="remoteMic"><img src="assets/res/icon_remote_mute_close.webp" alt=""></button>
            <button class="rmbtn" id="openMic"><img src="assets/res/icon_room_open_mic.webp" alt=""></button>
            <button class="rmbtn" id="applyMic"><img src="assets/res/icon_room_apply_up_mic.webp" alt=""></button>
            <button class="rmgift" id="giftBtn"><img src="assets/res/ic_room_send_gift.webp" alt=""></button>
            <button class="rmbtn" id="privateChat"><img src="assets/res/icon_private_chat.webp" alt=""></button>
            <button class="rmbtn" id="pkBtn"><img src="assets/res/icon_audio_pk_btn.webp" alt=""></button>
            <button class="rmbtn more" id="leave"><img src="assets/res/ic_room_video_more.webp" alt=""></button>
          </div>
          <div class="sheet" id="sheet">
            <div class="mask" data-close></div>
            <div class="panel">
              <div class="row"><b>${esc(t('my_gift_list', 'الهدايا'))}</b>
                <div class="sp" style="flex:1"></div>
                <span class="gold" id="bal">${money(state.coins)}</span></div>
              <div class="gifts">
                ${d.gifts.slice(0, 12).map((g) => `
                  <button class="gift" data-gift="${g.id}">
                    <span class="em">${GIFTS_EMOJI[g.name] || '🎁'}</span>
                    <span class="gname ell">${esc(g.name)}</span>
                    <span class="gprice">${g.price}</span>
                  </button>`).join('')}
              </div>
            </div>
          </div>
        </div>`,
      mount: (el) => {
        const chat = el.querySelector('#chat');
        const scroll = () => { chat.scrollTop = chat.scrollHeight; };
        scroll();

        const push = (m) => {
          state.chat.push(m);
          const div = document.createElement('div');
          div.className = 'rmbubble' + (m.sys ? ' sys' : '') + (m.me ? ' me' : '');
          div.innerHTML = m.sys ? esc(m.text) : `<b>${esc(m.nick)}</b> ${esc(m.text)}`;
          chat.appendChild(div);
          scroll();
        };

        const send = () => {
          const input = el.querySelector('#msg');
          const text = input.value.trim();
          if (!text) return;
          push({ nick: 'أنا', text, me: true });
          input.value = '';
          setTimeout(() => {
            const r = ['جميل 🌹', 'أهلاً بك', 'صح لسانك', 'مرحباً'][Math.floor(Math.random() * 4)];
            push({ nick: host.nick, text: r });
          }, 900);
        };
        el.querySelector('#send').onclick = send;
        el.querySelector('#msg').onkeydown = (e) => { if (e.key === 'Enter') send(); };

        el.querySelectorAll('[data-seat]').forEach((s) => {
          s.onclick = () => {
            const i = Number(s.dataset.seat);
            const map = state.seats[room.id] || (state.seats[room.id] = {});
            if (map[i] === d.myUid) { delete map[i]; toast(t('room_down_mic', 'نزلت من المقعد')); }
            else if (map[i]) { toast(t('room_mic_occupied', 'المقعد مشغول')); return; }
            else { map[i] = d.myUid; toast(t('room_up_mic_success', 'صعدت للمقعد') + ' ' + (i + 1)); }
            go('room', { id: room.id }, { back: true });
          };
        });

        el.querySelector('#applyMic').onclick = () => toast(t('room_apply_up_mic', 'طلب الصعود للمقعد'));
        el.querySelector('#openMic').onclick = () => toast(t('room_open_mic', 'فتح المايك'));
        el.querySelector('#remoteMic').onclick = () => toast(t('room_remote_mute', 'كتم المتحدثين'));
        el.querySelector('#msgBtn').onclick = () => el.querySelector('#msg').focus();
        el.querySelector('#privateChat').onclick = () => go('messages');
        el.querySelector('#pkBtn').onclick = () => toast('PK');

        const sheet = el.querySelector('#sheet');
        el.querySelector('#giftBtn').onclick = () => sheet.classList.add('on');
        sheet.querySelector('[data-close]').onclick = () => sheet.classList.remove('on');
        sheet.querySelectorAll('[data-gift]').forEach((b) => {
          b.onclick = () => {
            const g = d.gifts.find((x) => String(x.id) === b.dataset.gift);
            if (state.coins < g.price) return toast(t('gold_not_enough', 'ذهبك غير كافٍ'));
            state.coins -= g.price;
            save();
            sheet.classList.remove('on');
            el.querySelector('#bal').textContent = money(state.coins);
            push({ sys: true, text: `أرسلت ${GIFTS_EMOJI[g.name] || '🎁'} ${g.name} للمضيف` });
            toast(`أرسلت ${g.name}`);
          };
        });

        el.querySelector('#leave').onclick = () => { back('home'); };
      },
    };
  },

  /* مطابق لـ activity_search_room.xml: حقل 48dp + تاريخ بحث 15dp + وسوم + نتائج */
  searchRoom: () => {
    const hist = state.searchHistory || (state.searchHistory = ['قهوة', 'ليل', 'أغاني', 'خليج']);
    const list = state.data.rooms.filter((r) => !state.searchQ || r.title.includes(state.searchQ));
    return {
      html: `
        <div class="setpage">
          <div class="srcbar">
            <button class="srcback" data-back><svg><use href="#i-back"/></svg></button>
            <input class="srcinput" id="sq" value="${esc(state.searchQ || '')}"
                   placeholder="${esc(t('pk_search', 'ابحث'))}">
            <button class="srccancel" data-back>${esc(t('cancel', 'إلغاء'))}</button>
          </div>
          ${!state.searchQ ? `
            <div class="srchist">
              <h3>${esc(t('search_history_text', 'تاريخ بحث'))}</h3>
              <button class="srcclear" data-act="clearHist">${esc(t('clear', 'مسح'))}</button>
            </div>
            <div class="srctags">
              ${hist.map((h) => `<button class="srctag" data-tag="${esc(h)}">${esc(h)}</button>`).join('')}
            </div>` : ''}
          <div class="srclist">
            ${list.map((r) => `
              <button class="srcrow" data-room="${r.id}">
                <span class="srccov" style="background:${r.cover}"></span>
                <div class="srctxt"><b class="ell">${esc(r.title)}</b><span>ID: ${r.id} · ${r.onlineNum}</span></div>
              </button>`).join('')}
          </div>
        </div>`,
      mount: (el) => {
        const inp = el.querySelector('#sq');
        inp.onkeydown = (e) => { if (e.key === 'Enter') { state.searchQ = inp.value.trim(); go('searchRoom', {}, { back: true }); } };
        el.querySelectorAll('[data-tag]').forEach((b) => {
          b.onclick = () => { state.searchQ = b.dataset.tag; go('searchRoom', {}, { back: true }); };
        });
        const clear = el.querySelector('[data-act="clearHist"]');
        if (clear) clear.onclick = () => { state.searchHistory = []; go('searchRoom', {}, { back: true }); };
      },
    };
  },

  /* مطابق لـ activity_room_setting.xml: صفوف 60dp، مفاتيح 16dp، فواصل half dp */
  roomSetting: (params) => {
    const room = state.data.rooms.find((r) => String(r.id) === String(params && params.id)) || state.data.rooms[0];
    const sw = (key, label, on) => `
      <div class="setrow setrowsw">
        <span>${esc(label)}</span>
        <button class="sw ${on ? 'on' : ''}" data-sw="${key}"><i></i></button>
      </div>`;
    return {
      html: `
        <div class="setpage">
          ${whitebar(t('room_setting', 'اعدادات الغرفة'))}
          <div class="setlist">
            <label class="setrow setrowin">
              <span>${esc(t('room_name', 'اسم الغرفة'))}</span>
              <input id="rname" value="${esc(room.title)}" maxlength="20">
            </label>
            <label class="setrow setrowin">
              <span>${esc(t('password', 'كلمة سر'))}</span>
              <input id="rpwd" value="${esc(typeof room.password === 'string' ? room.password : '')}" maxlength="8">
            </label>
          </div>
          <div class="setlist setlist2">
            <button class="setrow" data-go="mall">${esc(t('room_background', 'خلفية الغرفة'))}</button>
            <button class="setrow" data-go="profile">${esc(t('room_avatar', 'غطاء الغرفة'))}</button>
            <button class="setrow" data-go="roomSetting">${esc(t('room_model', 'وضع الغرفة'))}</button>
          </div>
          <div class="setlist setlist2">
            ${sw('entry', t('room_settings_entry_information', 'معلومات دخول الغرفة'), true)}
            <p class="settip">${esc(t('room_settings_entry_information_tips', 'دخول الغرفة والمؤثرات الخاصة بالدخولة.'))}</p>
            ${sw('effect', t('user_is_special_effects', 'مؤثرات الغرفة الخاصة'), false)}
            ${sw('zone', t('room_open_screen', 'فتح الشاشة'), false)}
          </div>
          <div class="setlist setlist2">
            <button class="setrow" data-go="roomSetting">${esc(t('enter_room_tips', 'تلميحات الدخول'))}</button>
            <button class="setrow" data-go="roomSetting">${esc(t('setting_room_topic', 'موضوع الغرفة'))}</button>
          </div>
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-sw]').forEach((b) => {
          b.onclick = () => b.classList.toggle('on');
        });
        const nm = el.querySelector('#rname');
        if (nm) nm.onchange = () => { room.title = nm.value; toast(t('save_success', 'تم الحفظ')); };
      },
    };
  },

  /* مطابق لـ activity_message_setting.xml: تلميح 14dp #CCCCCC + ثلاثة صفوف 18dp */
  messageSetting: () => {
    const cur = state.msgSetting || (state.msgSetting = 'all');
    const rows = [
      ['all', t('message_setting_all', 'جميع المستخدمين')],
      ['friends', t('message_setting_friends', 'اصدقاء')],
      ['follow', t('message_setting_follow', 'المستخدمون المتابعون')],
    ];
    return {
      html: `
        <div class="setpage">
          ${whitebar(t('message_setting', 'إعدادات الرسالة'))}
          <p class="msgtip">${esc(t('message_setting_tip', 'قبول الرسائل الخاصة من'))}</p>
          ${rows.map(([k, label]) => `
            <button class="msgrow" data-ms="${k}">
              <span>${esc(label)}</span>
              <i class="tick ${cur === k ? 'on' : ''}"></i>
            </button>`).join('')}
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-ms]').forEach((b) => {
          b.onclick = () => { state.msgSetting = b.dataset.ms; save(); go('messageSetting', {}, { back: true }); };
        });
      },
    };
  },

  /* مطابق لـ activity_feedback.xml: حقل 140dp #f1f1f1 + زر 40dp */
  feedback: () => ({
    html: `
      <div class="setpage">
        ${whitebar(t('feedback', 'ملاحظات'))}
        <h3 class="fbhead">${esc(t('feedback_content', 'محتوى التعليقات'))}</h3>
        <textarea class="fbarea" id="fb" maxlength="500"
          placeholder="${esc(t('feedback_hint', 'اكتب ملاحظاتك…'))}"></textarea>
        <button class="fbsubmit" id="fbsend">${esc(t('submit', 'إرسال'))}</button>
      </div>`,
    mount: (el) => {
      el.querySelector('#fbsend').onclick = () => {
        const v = el.querySelector('#fb').value.trim();
        if (!v) return toast(t('feedback_empty', 'اكتب ملاحظتك أولاً'));
        toast(t('submit_success', 'تم الإرسال'));
        el.querySelector('#fb').value = '';
      };
    },
  }),

  /* مطابق لـ activity_rank_contribute_list.xml: شريط 50dp عند 25dp، مؤشر وسطي، مكافأة 50dp */
  rankContribute: () => {
    const tabs = [t('global', 'القائمة العالمية'), t('rank_contribute_charm', 'الجاذبية'), t('rank_contribute_wealth', 'الثروة')];
    const cur = state.rankContributeTab || 0;
    const list = state.data.users.slice(0, 10).map((u, i) => ({ ...u, score: 9800 - i * 640 }));
    return {
      html: `
        <div class="rcpage">
          <div class="rcbar">
            <button class="rcback" data-back><img src="assets/res/bitmap_icon_arrow_left_white.xml" alt=""></button>
            <div class="rctabs">
              ${tabs.map((x, i) => `<button class="rctab ${i === cur ? 'on' : ''}" data-rc="${i}">${esc(x)}</button>`).join('')}
            </div>
            <button class="rcreward"><img src="assets/res/ic_rank_contribute_reward.webp" alt=""></button>
          </div>
          <div class="rclist">
            ${list.map((u, i) => `
              <div class="rcrow">
                <span class="rcno ${i < 3 ? 'top' : ''}">${i + 1}</span>
                <img class="rcav" src="/api/avatar/${u.uid}.svg" alt="">
                <div class="rctxt"><b class="ell">${esc(u.nick)}</b><span>${flag(u.country)} ${esc(u.levelName || '')}</span></div>
                <span class="rcscore">${money(u.score)}</span>
              </div>`).join('')}
          </div>
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-rc]').forEach((b) => {
          b.onclick = () => { state.rankContributeTab = Number(b.dataset.rc); go('rankContribute', {}, { back: true }); };
        });
      },
    };
  },

  /* مطابق لـ dialog_layout_room_lucky_bag.xml: خلفية 375:375، تبويبات 40dp عند 50dp، صفحة 375:284 */
  luckyBag: () => {
    const tabs = [t('lucky_bag_tab_gold', 'صندوق الذهب'), t('lucky_bag_tab_bean', 'صندوق الفول')];
    const cur = state.luckyTab || 0;
    const room = state.data.rooms[0];
    return {
      html: `
        <div class="lbwrap">
          <div class="lbbg"></div>
          <button class="lbclose" data-back><img src="assets/res/ic_lucky_bag_close.webp" alt=""></button>
          <img class="lbtitle" src="assets/res/ic_lucky_bag_title_bg.webp" alt="">
          <div class="lbtabs">
            ${tabs.map((x, i) => `<button class="lbtab ${i === cur ? 'on' : ''}" data-lt="${i}">${esc(x)}</button>`).join('')}
          </div>
          <div class="lbpager">
            <img class="lbbagimg" src="assets/res/ic_lucky_bag_big.webp" alt="">
            <div class="lbmeta">
              <span>${esc(room.title)}</span>
              <b><img src="assets/res/ic_charge_item_gold.webp" alt=""> ${money(cur ? 980 : 5200)}</b>
            </div>
            <button class="lbsend" data-go="luckyBagReceive">${esc(t('send', 'إرسال'))}</button>
          </div>
          <button class="lbrule"><img src="assets/res/ic_lucky_bag_rule.webp" alt=""></button>
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-lt]').forEach((b) => {
          b.onclick = () => { state.luckyTab = Number(b.dataset.lt); go('luckyBag', {}, { back: true }); };
        });
        el.querySelector('.lbrule').onclick = () => go('luckyBagRule');
      },
    };
  },

  /* مطابق لـ dialog_layout_room_lucky_bag.xml (group_rule): عنوان 18dp #FFFCE190 + نص 20dp */
  luckyBagRule: () => ({
    html: `
      <div class="lbrulepage">
        <button class="lbruleback" data-back><img src="assets/res/bitmap_icon_arrow_left_black.xml" alt=""></button>
        <h2>${esc(t('lucky_bag_rules', 'قواعد صندوق الاحمر'))}</h2>
        <div class="lbruletxt">${esc(t('rule_content', '')).split('\n').map((l) => `<p>${esc(l)}</p>`).join('')}</div>
      </div>`,
  }),

  /* مطابق لـ dialog_lucky_bag_receive.xml: خلفية 285:370، كيس 140dp، زر 207:61 */
  luckyBagReceive: () => {
    const u = state.data.users[0];
    return {
      html: `
        <div class="lbrwrap">
          <div class="lbrcard">
            <img class="lbrbg" src="assets/res/ic_room_lucky_bag_receive_bg.webp" alt="">
            <img class="lbrbag" src="assets/res/ic_lucky_bag_big.webp" alt="">
            <div class="lbrnick">${esc(u.nick)}</div>
            <div class="lbrgold">
              <img src="assets/res/ic_charge_item_gold.webp" alt="">
              <span>520</span>
            </div>
            <button class="lbrope" id="openBag">${esc(t('open', 'فتح'))}</button>
            <button class="lbrclose" data-back><img src="assets/res/ic_room_lucky_bag_receive_close.webp" alt=""></button>
          </div>
        </div>`,
      mount: (el) => {
        el.querySelector('#openBag').onclick = () => {
          const got = 40 + Math.floor(Math.random() * 260);
          state.coins += got;
          save();
          toast(`${t('lucky_bag_open_success', 'فتحت الصندوق')} +${got}`);
          back('luckyBag');
        };
      },
    };
  },

  /* مطابق لـ dialog_audio_pk_invite_to_pk.xml: خلفية 375:252، أفاتار 80dp، زر 190×46 */
  pkInvite: () => {
    const u = state.data.users[1];
    return {
      html: `
        <div class="pkwrap">
          <div class="pkcard">
            <div class="pkbg"></div>
            <img class="pktitle" src="assets/res/icon_audio_pk_title.png" alt="">
            <div class="pkavwrap">
              <img class="pkav" src="/api/avatar/${u.uid}.svg" alt="">
              <img class="pkwear" src="assets/res/ic_audio_pk_invite_headwear.png" alt="">
            </div>
            <div class="pkline"><span>${esc(u.nick)}</span> ${esc(t('audio_room_pk_friend_invite', 'يدعوك إلى مباراة PK!'))}</div>
            <button class="pkagree" id="pkAgree">${esc(t('audio_room_pk_invite_agree', 'موافق'))}</button>
            <button class="pkreject" data-back>${esc(t('audio_room_pk_invite_reject', 'رفض'))}</button>
          </div>
        </div>`,
      mount: (el) => {
        el.querySelector('#pkAgree').onclick = () => { toast(t('audio_room_pk_match', 'بدأت المباراة')); go('pkResult'); };
      },
    };
  },

  /* مطابق لـ dialog_audio_pk_result.xml: نتيجة PK بنسبة الفريقين */
  pkResult: () => {
    const a = state.data.users[0];
    const b = state.data.users[1];
    const left = 18400;
    const right = 12960;
    const total = left + right;
    return {
      html: `
        <div class="pkwrap">
          <div class="pkres">
            <h2>${esc(t('audio_room_pk_result', 'نتيجة المباراة'))}</h2>
            <div class="pkvs">
              <div class="pkside">
                <img src="/api/avatar/${a.uid}.svg" alt="">
                <b class="ell">${esc(a.nick)}</b>
                <span>${money(left)}</span>
              </div>
              <div class="pkbar">
                <i style="width:${Math.round((left / total) * 100)}%"></i>
              </div>
              <div class="pkside">
                <img src="/api/avatar/${b.uid}.svg" alt="">
                <b class="ell">${esc(b.nick)}</b>
                <span>${money(right)}</span>
              </div>
            </div>
            <button class="pkagree" data-back>${esc(t('confirm', 'تأكيد'))}</button>
          </div>
        </div>`,
    };
  },

  /* مطابق لـ dialog_micro_apply_list.xml: ورقة بيضاء بحواف 16dp، عنوان 18dp، قائمة 300dp */
  micApplyList: () => {
    const applys = state.micApplys || (state.micApplys = state.data.users.slice(2, 6).map((u, i) => ({
      uid: u.uid, nick: u.nick, status: i === 0 ? t('applying', 'يتقدم') : t('waiting', 'بالانتظار'), voice: true,
    })));
    return {
      html: `
        <div class="masheet on" id="masheet">
          <div class="mask" data-close></div>
          <div class="mapanel">
            <h3>${esc(t('link_micro_list', 'قائمة تواصل المايك'))}</h3>
            <div class="mahead">
              <span>${esc((t('link_to_micro_member_count', 'تطبيق عضوا : %d') || '').replace('%d', applys.length))}</span>
              <div class="sp" style="flex:1"></div>
              <span class="malabel">${esc(t('link_to_micro', 'تواصل المايك'))}</span>
              <img class="maswitch" src="assets/res/ic_multi_free_micro_close.webp" alt="">
            </div>
            <div class="malist">
              ${applys.length ? applys.map((a) => `
                <div class="marow" data-uid="${a.uid}">
                  <img class="maav" src="/api/avatar/${a.uid}.svg" alt="">
                  <div class="matxt">
                    <b class="ell">${esc(a.nick)}</b>
                    <span>${esc(a.status)}</span>
                    <i class="matype">${esc(a.voice ? t('voice', 'صوت') : t('rank_on_live', 'بث'))}</i>
                  </div>
                  <button class="marej" data-act="rej">${esc(t('reject', 'رفض'))}</button>
                  <button class="maacc" data-act="acc">${esc(t('connect', 'الاتصال'))}</button>
                </div>`).join('') : `<p class="maempty">${esc(t('no_micro_apply', 'لا يوجد متقدمون'))}</p>`}
            </div>
          </div>
        </div>`,
      mount: (el) => {
        const sheet = el.querySelector('#masheet');
        const close = () => sheet.classList.remove('on');
        sheet.querySelector('[data-close]').onclick = close;
        el.querySelectorAll('[data-act]').forEach((b) => {
          b.onclick = () => {
            const row = b.closest('[data-uid]');
            const uid = Number(row.dataset.uid);
            if (b.dataset.act === 'acc') {
              const map = state.seats[state.data.rooms[0].id] || (state.seats[state.data.rooms[0].id] = {});
              const free = Object.keys(map).length;
              map[free] = uid;
              toast(t('connect_success', 'تم الاتصال'));
            } else {
              toast(t('reject', 'رفض'));
            }
            state.micApplys = state.micApplys.filter((x) => x.uid !== uid);
            close();
            go('room', { id: state.data.rooms[0].id }, { back: true });
          };
        });
      },
    };
  },

  /* مطابق لـ dialog_room_topic.xml: عنوان 16dp #333333 عند 20dp + محتوى #666666 */
  roomTopic: () => ({
    html: `
      <div class="masheet on" id="masheet">
        <div class="mask" data-close></div>
        <div class="mapanel topic">
          <h3>${esc(t('room_topic', 'قواعد الغرفة'))}</h3>
          <p class="topictxt">${esc(state.data.rooms[0].topic || t('room_topic_default', 'غرفة للتعارف والصداقة، الرجاء احترام الجميع وعدم الإساءة.'))}</p>
        </div>
      </div>`,
    mount: (el) => {
      el.querySelector('[data-close]').onclick = () => back('room');
    },
  }),

  /* مطابق لـ fragment_dress_up_mall.xml: شريط سفلي 68dp، زرّا 78×32، عناصر 102dp */
  dressUpMall: () => {
    const items = state.dressItems;
    const sel = state.dressSel != null ? state.dressSel : items[0].id;
    const cur = items.find((x) => x.id === sel) || items[0];
    return {
      html: `
        <div class="dum">
          ${whitebar(t('dress_up_mall', 'متجر'))}
          <div class="dumgrid">
            ${items.map((it) => `
              <button class="dumitem ${it.id === sel ? 'on' : ''}" data-dum="${it.id}">
                <span class="dumtime">7${esc(t('day_short', 'ي'))}</span>
                <span class="dumart">${esc(it.name.slice(0, 1))}</span>
                <span class="dumname ell">${esc(it.name)}</span>
                <span class="dumprice">${money(it.price)}</span>
              </button>`).join('')}
          </div>
          <div class="dumbottom">
            <span class="dumtotal">${money(cur.price)}</span>
            <button class="dumgive">${esc(t('send_to_ta', 'إرسل'))}</button>
            <button class="dumbuy" id="dumBuy">${esc(t('buy_for_myself', 'شراء'))}</button>
          </div>
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-dum]').forEach((b) => {
          b.onclick = () => { state.dressSel = Number(b.dataset.dum); go('dressUpMall', {}, { back: true }); };
        });
        el.querySelector('#dumBuy').onclick = () => {
          if (state.coins < cur.price) return toast(t('gold_not_enough', 'ذهبك غير كافٍ'));
          state.coins -= cur.price;
          save();
          toast(t('buy_success', 'تم الشراء'));
        };
      },
    };
  },

  /* مطابق لـ activity_dress_up_mall_backpack.xml: تبويبات + شبكة المقتنيات */
  dressBackpack: () => {
    const owned = state.data.dressItems.filter((x) => x.price <= 3000);
    return {
      html: `
        <div class="dum">
          ${whitebar(t('backpack', 'حقيبة الظهر'))}
          <div class="dumgrid">
            ${owned.length ? owned.map((it) => `
              <div class="dumitem on">
                <span class="dumart">${esc(it.name.slice(0, 1))}</span>
                <span class="dumname ell">${esc(it.name)}</span>
                <span class="dumprice">${esc(t('owned', 'مملوك'))}</span>
              </div>`).join('') : `<p class="dumempty">${esc(t('backpack_empty', 'الحقيبة فارغة'))}</p>`}
          </div>
        </div>`,
    };
  },

  /* مطابق لـ dialog_layout_room_level_task.xml: تدرّج #7B17B8→#422BCA، عنوان 22dp، تبويبات 40dp */
  roomLevelTask: () => {
    const rule = !!state.levelRule;
    const tasks = state.levelTasks || (state.levelTasks = [
      { id: 1, title: t('level_task_1', 'افتح الغرفة لمدة 10 ساعات'), value: 6, max: 10, done: false },
      { id: 2, title: t('level_task_2', 'استقبل 500 زائر'), value: 500, max: 500, done: true },
      { id: 3, title: t('level_task_3', 'أرسل 200 هدية'), value: 74, max: 200, done: false },
      { id: 4, title: t('level_task_4', 'شارك في 5 مباريات PK'), value: 5, max: 5, done: true },
    ]);
    return {
      html: `
        <div class="lvl">
          <div class="lvlcard">
            <div class="lvlhead">
              ${rule ? `<button class="lvlback" data-lvlback><img src="assets/res/room_level_task_back.webp" alt=""></button>` : `<button class="lvlrule"><img src="assets/res/room_level_task_all_rule.webp" alt=""></button>`}
              <h2>${esc(rule ? t('medal_rule_title', 'قواعد') : t('room_level_task_title', 'مستوى الغرفة'))}</h2>
              <button class="lvlclose" data-back><img src="assets/res/room_level_task_close.webp" alt=""></button>
            </div>
            ${rule ? `
              <div class="lvlrulebody">${esc(t('room_level_task_rule', '')).split('\n').map((l) => `<p>${esc(l)}</p>`).join('')}</div>
            ` : `
              <div class="lvltabs">
                <span class="lvltab on">${esc(t('level_task_tab_1', 'مهام المستوى'))}</span>
                <span class="lvltab">${esc(t('level_task_tab_2', 'مكافآت'))}</span>
              </div>
              <div class="lvllist">
                ${tasks.map((x) => `
                  <div class="lvlrow">
                    <div class="lvltop">
                      <span class="lvlname">${esc(x.title)}</span>
                      <img class="lvlq" src="assets/res/room_level_task_item_rule.webp" alt="">
                    </div>
                    <div class="lvlbar"><i style="width:${Math.round((x.value / x.max) * 100)}%"></i></div>
                    <div class="lvlfoot">
                      <span class="lvlval">${x.value}/${x.max}</span>
                      <button class="lvlbtn ${x.done ? 'on' : ''}" data-lvltask="${x.id}">
                        ${esc(x.done ? t('receive', 'إستلم') : t('go', 'اذهب'))}</button>
                    </div>
                  </div>`).join('')}
              </div>`}
          </div>
        </div>`,
      mount: (el) => {
        el.querySelector('.lvlrule')?.addEventListener('click', () => { state.levelRule = true; go('roomLevelTask', {}, { back: true }); });
        el.querySelector('[data-lvlback]')?.addEventListener('click', () => { state.levelRule = false; go('roomLevelTask', {}, { back: true }); });
        el.querySelectorAll('[data-lvltask]').forEach((b) => {
          b.onclick = () => {
            const id = Number(b.dataset.lvltask);
            const x = state.levelTasks.find((y) => y.id === id);
            if (!x.done) return toast(t('level_task_go', 'انتقل إلى الغرفة لإكمال المهمة'));
            if (x.claimed) return toast(t('received', 'تم الاستلام'));
            x.claimed = true;
            state.coins += 500;
            save();
            toast(`+500 ${t('gold', 'ذهب')}`);
            go('roomLevelTask', {}, { back: true });
          };
        });
      },
    };
  },

  /* مطابق لـ activity_user_info.xml + item_user_info_head.xml:
     بانر 375:375، أفاتار 106dp عند 75dp، اسم 22dp #333333، آيدي 14dp، أعلام 26dp، تبويبات، زرّا 120×40 */
  userInfo: () => {
    const u = state.data.users[Number(state.userInfoUid) || 0] || state.data.users[0];
    const tab = state.userTab || 0;
    const tabs = [t('user_info_gift_wall', 'الهدايا'), t('user_info_medal_wall', 'الأوسمة'),
      t('user_info_photo_wall', 'الصور'), t('user_info_dressup_wall', 'المظهر')];
    return {
      html: `
        <div class="ui">
          <div class="uibanner" style="background:${u.bannerBg}">
            <button class="uiback" data-back><img src="assets/res/bitmap_icon_arrow_left_white.xml" alt=""></button>
            <span class="uihome">${esc(t('user_info_home', 'بيت'))}</span>
          </div>
          <div class="uihead">
            <div class="uiavwrap">
              <img class="uiav" src="/api/avatar/${u.uid}.svg" alt="">
            </div>
            <div class="uinickrow">
              <b class="uinick ell">${esc(u.nick)}</b>
              ${u.isAgent ? `<img class="uiflag" src="assets/res/ic_user_agent_flag.webp" alt="">` : ''}
            </div>
            <div class="uiidrow">
              <span>ID: ${u.uid}</span>
              <img src="assets/res/ic_id_copy.webp" alt="">
            </div>
            <div class="uimeta">
              <span>${flag(u.country)}</span>
              <span class="uigender">${esc(u.gender === 2 ? t('female', 'أنثى') : t('male', 'ذكر'))}</span>
              <span class="uilvl">Lv.${u.level || 1}</span>
              ${u.isAnchor ? `<img class="uianchor" src="assets/res/ic_user_anchor_flag.png" alt="">` : ''}
            </div>
          </div>
          <div class="uitabs">
            ${tabs.map((x, i) => `<button class="uitab ${i === tab ? 'on' : ''}" data-uitab="${i}">${esc(x)}</button>`).join('')}
          </div>
          <div class="uigrid">
            ${Array.from({ length: 9 }).map((_, i) => `
              <div class="uicell" style="background:${COVERS_FOR_WALL[i % COVERS_FOR_WALL.length]}"></div>`).join('')}
          </div>
          <div class="uibottom">
            <button class="uichat" data-chat>${esc(t('chat_room', 'دردشة'))}</button>
            <button class="uifollow ${u.followed ? 'on' : ''}" data-follow>
              <img src="assets/res/${u.followed ? 'ic_user_info_attention' : 'ic_user_info_not_attention'}.png" alt="">
              <span>${esc(t('room_my_follow', 'متابعون'))}</span>
            </button>
          </div>
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-uitab]').forEach((b) => {
          b.onclick = () => { state.userTab = Number(b.dataset.uitab); go('userInfo', { uid: u.uid }, { back: true }); };
        });
        el.querySelector('[data-follow]').onclick = () => {
          u.followed = !u.followed;
          save();
          go('userInfo', { uid: u.uid }, { back: true });
        };
        el.querySelector('[data-chat]').onclick = () => go('chat', { uid: u.uid });
      },
    };
  },

  /* مطابق لـ activity_my_visitors_list.xml + item_visitor_list_who_visit.xml:
     أفاتار 52dp، اسم 16dp، وقت 13dp #8C8C8C، عدّاد 12dp */
  visitors: () => {
    const tab = state.visitorTab || 0;
    const tabs = [t('visitors_who', 'من زارني'), t('visitors_mine', 'زياراتي')];
    const rows = state.data.users.slice(0, 12).map((u, i) => ({ ...u, count: 12 - i, mins: 5 + i * 17 }));
    return {
      html: `
        <div class="vis">
          ${whitebar(t('my_visitors', 'الزوار'))}
          <div class="vistabs">
            ${tabs.map((x, i) => `<button class="vistab ${i === tab ? 'on' : ''}" data-vt="${i}">${esc(x)}</button>`).join('')}
          </div>
          <div class="vislist">
            ${rows.map((u) => `
              <div class="visrow" data-uid="${u.uid}">
                <img class="visav" src="/api/avatar/${u.uid}.svg" alt="">
                <div class="vistxt">
                  <b class="ell">${esc(u.nick)}</b>
                  <span class="vistime">${u.mins}${esc(t('minute_short', 'د'))} ${esc(t('my_visitors_visited_home', 'زار المنزل'))}</span>
                </div>
                <span class="viscount">${u.count}</span>
              </div>`).join('')}
          </div>
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-vt]').forEach((b) => {
          b.onclick = () => { state.visitorTab = Number(b.dataset.vt); go('visitors', {}, { back: true }); };
        });
        el.querySelectorAll('[data-uid]').forEach((r) => {
          r.onclick = () => go('userInfo', { uid: Number(r.dataset.uid) });
        });
      },
    };
  },

  /* مطابق لـ activity_user_info_modify.xml: صفوف 56dp، فاصل half dp، عنوان 16dp #252525،
     تلميح 12dp #999999، حقل اللقب 45dp، ألبوم 78dp */
  profileModify: () => {
    const me = state.me || (state.me = {
      nick: state.data.users[0].nick, gender: 2, birth: '1998-05-12', country: 'SA',
      desc: t('signature_default', 'لا يوجد توقيع'), follow: true,
    });
    return {
      html: `
        <div class="pm">
          ${whitebar(t('modify', 'تعديل الملف'))}
          <div class="pmrow pmavatar">
            <div class="pmleft">
              <span class="pmlabel">${esc(t('avatar', 'بروفيل'))}</span>
              <span class="pmtip">${esc(t('user_info_modify_avatar_tip', 'يمكنك تغيير الصورة الشخصي مرة واحدة كل 3 أيام'))}</span>
            </div>
            <img class="pmav" src="/api/avatar/${state.data.users[0].uid}.svg" alt="">
            <img class="pmarrow" src="assets/res/bitmap_icon_arrow_right.xml" alt="">
          </div>
          <div class="pmdiv"></div>
          <div class="pmnickblock">
            <span class="pmlabel">${esc(t('nick', 'لقبة'))}</span>
            <span class="pmtip">${esc(t('user_info_modify_nick_tip', 'يمكنك تغيير اسمك المستعار مرة واحدة في اليوم'))}</span>
            <div class="pmnickcard">
              <input id="pmNick" class="pmnickinput" maxlength="20" value="${esc(me.nick)}">
              <button class="pmsave" id="pmSaveNick">${esc(t('save', 'حفظ'))}</button>
            </div>
          </div>
          <div class="pmdiv"></div>
          <button class="pmline" data-pm="gender"><span>${esc(t('gender', 'جنس'))}</span><b>${esc(me.gender === 2 ? t('female', 'أنثى') : t('male', 'ذكر'))}</b></button>
          <div class="pmdiv"></div>
          <button class="pmline" data-pm="birth"><span>${esc(t('birthday', 'عيد ميلاد'))}</span><b>${esc(me.birth)}</b></button>
          <div class="pmdiv"></div>
          <button class="pmline" data-pm="country"><span>${esc(t('country_area', 'دولة/منطقة'))}</span><b>${esc(me.country)}</b></button>
          <div class="pmdiv"></div>
          <button class="pmline" data-pm="signature"><span>${esc(t('signature', 'توقيع'))}</span><b class="ell">${esc(me.desc)}</b></button>
          <div class="pmdiv"></div>
          <div class="pmline pmfollow">
            <span>${esc(t('follow_into_the_room', 'الدخول للغرفة مع المتابعة'))}</span>
            <i class="pmswitch ${me.follow ? 'on' : ''}" id="pmFollow"></i>
          </div>
          <div class="pmdiv"></div>
          <span class="pmalbumtitle">${esc(t('album', 'ألبوم'))}</span>
          <span class="pmalbumtip">${esc(t('changed_photo_tip', 'يمكن تغيير الصور'))}</span>
          <span class="pmalbumwarn">${esc(t('only_show_photos_tips', 'الصور ظاهرة للجميع'))}</span>
          <div class="pmphotos">
            ${Array.from({ length: 4 }).map((_, i) => `
              <div class="pmphoto" style="background:${COVERS_FOR_WALL[i]}"></div>`).join('')}
          </div>
        </div>`,
      mount: (el) => {
        el.querySelector('#pmSaveNick').onclick = () => {
          const v = el.querySelector('#pmNick').value.trim();
          if (!v) return toast(t('nick_empty', 'اكتب اللقب'));
          me.nick = v;
          state.data.users[0].nick = v;
          save();
          toast(t('save_success', 'تم الحفظ'));
        };
        el.querySelectorAll('[data-pm]').forEach((b) => {
          b.onclick = () => {
            if (b.dataset.pm === 'gender') me.gender = me.gender === 2 ? 1 : 2;
            if (b.dataset.pm === 'country') me.country = me.country === 'SA' ? 'AE' : 'SA';
            toast(t('save_success', 'تم الحفظ'));
            go('profileModify', {}, { back: true });
          };
        });
        el.querySelector('#pmFollow').onclick = () => {
          me.follow = !me.follow;
          save();
          go('profileModify', {}, { back: true });
        };
      },
    };
  },

  /* مطابق لـ activity_user_join_agency.xml: صفوف 56dp، فواصل 1dp، وسوم، شرح 12dp #666666، زر 42dp */
  joinAgency: () => {
    const types = [t('host_type_1', 'مضيفة صوتية'), t('host_type_2', 'مضيف بث'), t('host_type_3', 'مضيف ألعاب')];
    const cur = state.agencyType || 0;
    return {
      html: `
        <div class="ag">
          ${whitebar(t('host_certification_title_1', 'وكالة'))}
          <div class="agrow">
            <span class="aglabel">${esc(t('host_certification_title_1', 'وكالة'))}</span>
            <b class="agval">${esc(state.data.rooms[0].title)}</b>
          </div>
          <div class="agline"></div>
          <div class="agrow">
            <span class="aglabel">${esc(t('host_certification_title_2', 'رقم الهاتف'))}</span>
            <input id="agPhone" class="aginput" inputmode="tel" maxlength="15"
              placeholder="${esc(t('phone_hint', 'أدخل رقم الهاتف'))}">
          </div>
          <div class="agline"></div>
          <span class="agtypehead">${esc(t('host_certification_title_3', 'نوع المضيف'))}</span>
          <div class="agtypes">
            ${types.map((x, i) => `<button class="agtype ${i === cur ? 'on' : ''}" data-ag="${i}">${esc(x)}</button>`).join('')}
          </div>
          <span class="agdesc">${esc(t('host_certification_title_4', 'التعليمات'))}</span>
          ${[1, 2, 3, 4].map((i) => `
            <div class="agbullet"><i>*</i><p>${esc(t('host_certification_content_' + i, ''))}</p></div>`).join('')}
          <button class="agjoin" id="agJoin">${esc(t('host_certification_join', 'أرسل الآن'))}</button>
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-ag]').forEach((b) => {
          b.onclick = () => { state.agencyType = Number(b.dataset.ag); go('joinAgency', {}, { back: true }); };
        });
        el.querySelector('#agJoin').onclick = () => {
          const ph = el.querySelector('#agPhone').value.trim();
          if (ph.length < 6) return toast(t('phone_invalid', 'أدخل رقم هاتف صحيح'));
          toast(t('submit_success', 'تم الإرسال'));
          back('profile');
        };
      },
    };
  },

  /* مطابق لـ activity_layout_friends_list.xml + item_rv_friend_black_list.xml:
     أفاتار 55dp عند 15dp، اسم 18sp #383950، زر إزالة 13sp #FF495C */
  friends: () => {
    const rows = state.data.users.slice(0, 14);
    return {
      html: `
        <div class="fr">
          ${whitebar(t('my_friend', 'أصدقاء'))}
          <div class="frlist">
            ${rows.map((u) => `
              <div class="frrow" data-uid="${u.uid}">
                <img class="frav" src="/api/avatar/${u.uid}.svg" alt="">
                <span class="frname ell">${esc(u.nick)}</span>
                <button class="frremove" data-remove="${u.uid}">${esc(t('remove', 'إزالة'))}</button>
              </div>`).join('')}
          </div>
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-remove]').forEach((b) => {
          b.onclick = (ev) => {
            ev.stopPropagation();
            toast(t('remove', 'إزالة'));
          };
        });
        el.querySelectorAll('[data-uid]').forEach((r) => {
          r.onclick = () => go('userInfo', { uid: Number(r.dataset.uid) });
        });
      },
    };
  },

  /* مطابق لـ activity_layout_fans_list.xml (نفس بنية الأصدقاء) */
  fans: () => {
    const rows = state.data.users.slice(2, 16);
    return {
      html: `
        <div class="fr">
          ${whitebar(t('fans', 'المشجعون'))}
          <div class="frlist">
            ${rows.map((u) => `
              <div class="frrow" data-uid="${u.uid}">
                <img class="frav" src="/api/avatar/${u.uid}.svg" alt="">
                <span class="frname ell">${esc(u.nick)}</span>
                <button class="frfollow" data-follow="${u.uid}">${esc(t('follow', 'متابعة'))}</button>
              </div>`).join('')}
          </div>
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-follow]').forEach((b) => {
          b.onclick = (ev) => {
            ev.stopPropagation();
            b.classList.toggle('on');
            b.textContent = b.classList.contains('on') ? t('followed', 'متابع') : t('follow', 'متابعة');
          };
        });
        el.querySelectorAll('[data-uid]').forEach((r) => {
          r.onclick = () => go('userInfo', { uid: Number(r.dataset.uid) });
        });
      },
    };
  },

  /* مطابق لـ activity_room_chat.xml: ورقة بيضاء بحواف 10dp + شريط أدوات + رسائل 13dp */
  chat: () => {
    const u = state.data.users[Number(state.chatUid) || 1] || state.data.users[1];
    const msgs = state.dm || (state.dm = [
      { from: 'them', text: t('dm_1', 'مرحباً! كيف حالك؟') },
      { from: 'me', text: t('dm_2', 'بخير، شكراً لك') },
    ]);
    return {
      html: `
        <div class="cht">
          ${whitebar(u.nick)}
          <div class="chtlist" id="chtlist">
            ${msgs.map((m) => `
              <div class="chtrow ${m.from}">
                <img src="/api/avatar/${m.from === 'me' ? state.data.users[0].uid : u.uid}.svg" alt="">
                <span class="chtbubble">${esc(m.text)}</span>
              </div>`).join('')}
          </div>
          <div class="chtbar">
            <input id="chtInput" class="chtinput" placeholder="${esc(t('say_something', 'قل شيئاً…'))}">
            <button class="chtsend" id="chtSend">${esc(t('send', 'إرسال'))}</button>
          </div>
        </div>`,
      mount: (el) => {
        const send = () => {
          const inp = el.querySelector('#chtInput');
          const v = inp.value.trim();
          if (!v) return;
          state.dm.push({ from: 'me', text: v });
          inp.value = '';
          go('chat', { uid: u.uid }, { back: true });
          requestAnimationFrame(() => {
            const list = document.querySelector('#chtlist');
            if (list) list.scrollTop = list.scrollHeight;
          });
        };
        el.querySelector('#chtSend').onclick = send;
        el.querySelector('#chtInput').onkeydown = (e) => { if (e.key === 'Enter') send(); };
      },
    };
  },

  /* مطابق لـ layout_msg_view_holder_content.xml: بطاقة 240dp، عنوان 16dp، وصف 12dp، رابط 15dp #017FFF */
  messageCenter: () => {
    const cards = state.msgCards || (state.msgCards = [
      { id: 1, title: t('msg_card_1', 'هدية جديدة'), desc: t('msg_card_1_desc', 'وصلك هدية من صديق'), read: false },
      { id: 2, title: t('msg_card_2', 'دعوة للغرفة'), desc: t('msg_card_2_desc', 'تمت دعوتك إلى غرفة جديدة'), read: false },
      { id: 3, title: t('msg_card_3', 'نظام'), desc: t('msg_card_3_desc', 'تم تحديث شروط الاستخدام'), read: true },
    ]);
    return {
      html: `
        <div class="mc">
          ${whitebar(t('message', 'رسالة'))}
          <div class="mclist">
            ${cards.map((c) => `
              <div class="mccard">
                <h4>${esc(c.title)}${c.read ? '' : '<i class="mcdot"></i>'}</h4>
                <div class="mcimg" style="background:${COVERS_FOR_WALL[c.id % COVERS_FOR_WALL.length]}"></div>
                <p>${esc(c.desc)}</p>
                <div class="mcnext" data-mc="${c.id}">${esc(t('im_click_see', 'انقر لتشاهد'))}</div>
              </div>`).join('')}
          </div>
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-mc]').forEach((b) => {
          b.onclick = () => {
            const c = state.msgCards.find((x) => x.id === Number(b.dataset.mc));
            c.read = true;
            go('thankLetter', {}, { back: true });
          };
        });
      },
    };
  },

  /* مطابق لـ layout_msg_view_holder_thank_letter.xml: بطاقة 229×261 بخلفية bg_letter_4،
     عنوان letter_t1 21dp عند 20dp، نصوص 7dp #FF86351D، أيقونة هدية 43dp */
  thankLetter: () => {
    const u = state.data.users[0];
    return {
      html: `
        <div class="tlwrap">
          <div class="tlcard">
            <img class="tlbg" src="assets/res/bg_letter_4.webp" alt="">
            <img class="tltitle" src="assets/res/letter_t1.webp" alt="">
            <p class="tlp">${esc(t('thank_letter_c1', 'شكراً لاختيارك إنشاء نقابة على KIYO!'))}</p>
            <p class="tlp tlc2">${esc(t('thank_letter_c2', 'نعتقد أن بخبرتك وتأثيرك ستصبح نقابتك من أفضل النقابات على المنصة! هذه هدية صغيرة أعددناها لك، نرجو أن تقبلها.'))}</p>
            <div class="tlgift">
              <img src="assets/res/letter_gift_deco.png" alt="">
              <span>×1</span>
            </div>
            <p class="tlsign">${esc(u.nick)}</p>
            <button class="tlclose" data-back>${esc(t('close', 'إغلاق'))}</button>
          </div>
        </div>`,
    };
  },

  /* مطابق لـ item_rv_friend_black_list.xml مع عنوان القائمة السوداء */
  blackList: () => {
    const rows = state.data.users.slice(4, 9);
    return {
      html: `
        <div class="fr">
          ${whitebar(t('black_list', 'القائمة السوداء'))}
          <div class="frlist">
            ${rows.map((u) => `
              <div class="frrow">
                <img class="frav" src="/api/avatar/${u.uid}.svg" alt="">
                <span class="frname ell">${esc(u.nick)}</span>
                <button class="frremove" data-unblock="${u.uid}">${esc(t('remove', 'إزالة'))}</button>
              </div>`).join('')}
          </div>
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-unblock]').forEach((b) => {
          b.onclick = () => { b.closest('.frrow').remove(); toast(t('removed', 'تمت الإزالة')); };
        });
      },
    };
  },

  /* مطابق لـ activity_wallet_normal.xml: عنوان 16dp، رصيد 38dp بعرض 240dp، عملة 40dp،
     بانر 343:110، «شحن» 16dp #333333، زر H5 42dp */
  walletNormal: () => {
    const packs = [60, 300, 980, 1980, 3280, 6480];
    return {
      html: `
        <div class="wn">
          ${whitebar(t('wallet_title', 'إعادة شحن'))}
          <span class="wntitle">${esc(t('wallet_balance_title', 'الرصيد:'))}</span>
          <div class="wnbalance">
            <span class="wncount">${state.coins}</span>
            <img src="assets/res/ic_charge_item_gold.webp" alt="">
          </div>
          <button class="wnbill" data-back>${esc(t('bill_title', 'فاتورة'))}</button>
          <div class="wnbanner" style="background:${COVERS_FOR_WALL[1]}"></div>
          <span class="wncharge">${esc(t('charge', 'شحن'))}</span>
          <div class="wnpacks">
            ${packs.map((p, i) => `
              <button class="wnpack ${i === 1 ? 'on' : ''}" data-pack="${p}">
                <img src="assets/res/ic_charge_item_gold.webp" alt="">
                <b>${p}</b>
              </button>`).join('')}
          </div>
          <button class="wnpay" id="wnPay">${esc(t('charge_now', 'اشحن الآن'))}</button>
          <div class="wnfoot">
            <span>${esc(t('any_question_about_recharge', 'اي مشكلة حول الشحن'))}</span>
            <button data-feedback>${esc(t('setting_feedback', 'تعليقات'))}</button>
          </div>
        </div>`,
      mount: (el) => {
        let sel = 300;
        el.querySelectorAll('[data-pack]').forEach((b) => {
          b.onclick = () => {
            el.querySelectorAll('[data-pack]').forEach((x) => x.classList.remove('on'));
            b.classList.add('on');
            sel = Number(b.dataset.pack);
          };
        });
        el.querySelector('#wnPay').onclick = () => {
          state.coins += sel;
          save();
          toast(`+${sel} ${t('gold', 'كونيزات')}`);
          go('walletNormal', {}, { back: true });
        };
        el.querySelector('[data-feedback]').onclick = () => go('feedback');
      },
    };
  },

  /* مطابق لـ activity_settings.xml: صفوف 60dp، نص 16dp #333333، نسخة 12sp #CECECE */
  settings: () => ({
    html: `
      <div class="stg">
        ${whitebar(t('settings', 'الإعدادات'))}
        <button class="stgrow" data-stg="language">${esc(t('menu_language', 'اللغة'))}</button>
        <button class="stgrow" data-stg="account">${esc(t('account_tip', 'حساب'))}</button>
        <button class="stgrow" data-stg="password">${esc(t('reset_password', 'إعادة تعيين كلمة السر'))}</button>
        <button class="stgrow" data-stg="cache">${esc(t('setting_clears', 'مسح ذاكرة التخزين المؤقت'))}</button>
        <button class="stgrow stgflex" data-stg="about">
          <span>${esc(t('setting_about_us', 'حولنا'))}</span><i>1.0.0</i></button>
        <button class="stgrow" data-stg="agreement">${esc(t('user_greement', 'اتفاق المستعمل'))}</button>
        <button class="stgrow stgflex" data-stg="lab">
          <span>${esc(t('setting_user_laboratory', 'تبديل السياق'))}</span><i>${esc(t('off', 'إيقاف'))}</i></button>
        <button class="stgrow" data-stg="network">${esc(t('test_network_title', 'تشخيص الشبكة'))}</button>
      </div>`,
    mount: (el) => {
      el.querySelectorAll('[data-stg]').forEach((b) => {
        b.onclick = () => {
          const k = b.dataset.stg;
          if (k === 'about') return go('about');
          if (k === 'language') return go('language');
          if (k === 'account') return go('bindPhone');
          if (k === 'password') return go('forget');
          if (k === 'agreement') return go('agreement');
          if (k === 'cache') return toast(t('cache_cleared', 'تم مسح الذاكرة المؤقتة'));
          if (k === 'network') return toast(t('network_ok', 'الاتصال جيد'));
          toast(t('coming_soon', 'قريباً'));
        };
      });
    },
  }),

  /* مطابق لـ activity_about.xml: شعار 100dp عند 131dp، نسخة 14dp #AEADB0، شعار نصي 17dp #363537 */
  about: () => ({
    html: `
      <div class="ab">
        ${whitebar(t('setting_about_us', 'حولنا'))}
        <div class="abbody">
          <img class="ablogo" src="assets/res/ic_launcher.png" alt="">
          <span class="abver">v1.0.0</span>
          <span class="abslogan">KIYO</span>
          <span class="abcomp">${esc(t('about_company_name', 'KIYO'))}</span>
        </div>
      </div>`,
  }),

  wallet: () => {
    const packs = state.rechargePacks || [];
    return {
      html: `
        <div class="setpage">
          ${whitebar(t('menu_my_wallet', 'محفظتي'))}
          <div class="wscroll">
            <div class="wbal">
              <span class="wbaltitle">${esc(t('wallet_balance_title', 'الرصيد:'))}</span>
              <button class="wbill" data-go="bill">${esc(t('bill_title', 'فاتورة'))}</button>
            </div>
            <div class="wcount">
              <span>${money(state.diamonds || 0)}</span>
              <img src="assets/res/ic_charge_item_gold.webp" alt="">
            </div>
            <div class="wbanner" data-go="mall"></div>
            <h2 class="wsub">${esc(t('charge', 'شحن'))}</h2>
            <div class="wgrid">
              ${packs.map((p) => `
                <button class="wpack" data-pack="${p.id}">
                  <span class="wpacknum">${money(p.amount)}</span>
                  <span class="wpackprice">${esc(p.price)}</span>
                </button>`).join('')}
            </div>
            <div class="wfoot">
              <span class="wtip">${esc(t('any_question_about_recharge', 'اي مشكلة حول الشحن'))}</span>
              <button class="wfb" data-go="feedback">${esc(t('setting_feedback', 'تعليقات'))}</button>
            </div>
          </div>
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-pack]').forEach((b) => {
          b.onclick = () => { state.diamonds = (state.diamonds || 0) + Number(b.dataset.pack); toast(t('buy_success', 'تم الشراء')); go('wallet', {}, { back: true }); };
        });
      },
    };
  },

  /* مطابق لـ activity_ranking_chat_list.xml: تبويبان 14dp + pager */
  rank: () => {
    const list = [...(state.data.users || [])].sort((a, b) => (b.charm || 0) - (a.charm || 0)).slice(0, 20);
    return {
      html: `
        <div class="setpage">
          ${whitebar(t('rank', 'الرانك'))}
          <div class="rktabs">
            <button class="rktab ${state.rankTab !== 'charm' ? 'on' : ''}" data-rk="wealth">${esc(t('wealth_list', 'قائمة الثروة'))}</button>
            <button class="rktab ${state.rankTab === 'charm' ? 'on' : ''}" data-rk="charm">${esc(t('charm_list', 'قائمة الجاذبية'))}</button>
          </div>
          <div class="rklist">
            ${list.map((u, i) => `
              <button class="rkrow" data-user="${u.uid}">
                <b class="rkno ${i < 3 ? 'top' : ''}">${i + 1}</b>
                <img class="rkav" src="/api/avatar/${u.uid}.svg" alt="">
                <div class="rktxt">
                  <b class="ell">${esc(u.nick)}</b>
                  <span>ID: ${u.erbanNo}</span>
                </div>
                <em class="rkval">${money(state.rankTab === 'charm' ? (u.charm || 0) : (u.wealth || 0))}</em>
              </button>`).join('')}
          </div>
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-rk]').forEach((b) => {
          b.onclick = () => { state.rankTab = b.dataset.rk; go('rank', {}, { back: true }); };
        });
      },
    };
  },

  /* مطابق لـ activity_dress_up_mall.xml: خلفية 1125:873، أيقونتا 40dp، مجسّم 128dp، مؤشر 32dp */
  mall: () => ({
    html: `
      <div class="mallpage">
        <div class="mallbg"></div>
        <div class="mallbar">
          <button class="mallicon" data-go="agreement"><img src="assets/res/icon_shop_rules.webp" alt=""></button>
          <div class="sp"></div>
          <button class="mallicon" data-go="profile"><img src="assets/res/icon_shop_my.webp" alt=""></button>
        </div>
        <div class="mallmodel"><img src="/api/avatar/${state.data.users[0].uid}.svg" alt=""></div>
        <div class="malltabs">
          ${['الكل', 'ملابس', 'سيارات', 'إطار', 'دخول'].map((x, i) => `<button class="malltab ${i === 0 ? 'on' : ''}">${x}</button>`).join('')}
        </div>
        <div class="mallgrid">
          ${(state.dressItems || []).map((d) => `
            <button class="mallitem">
              <img src="/api/avatar/${d.id}.svg" alt="">
              <span class="ell">${esc(d.name)}</span>
              <em>${money(d.price)}</em>
            </button>`).join('')}
        </div>
      </div>`,
  }),

  /* مطابق لـ item_language_list.xml: نص 15dp #2D3A47 + أيقونة اختيار */
  language: () => {
    const langs = [['ar', 'العربية'], ['en', 'English'], ['tr', 'Türkçe'], ['id', 'Indonesia']];
    return {
      html: `
        <div class="setpage">
          ${whitebar(t('menu_language', 'اللغة'))}
          <div class="setlist">
            ${langs.map(([code, label]) => `
              <button class="langrow" data-lang="${code}">
                <span>${label}</span>
                ${state.lang === code ? '<img src="assets/res/icon_language_choice.webp" alt="">' : ''}
              </button>`).join('')}
          </div>
        </div>`,
      mount: (el) => {
        el.querySelectorAll('[data-lang]').forEach((b) => {
          b.onclick = () => { state.lang = b.dataset.lang; go('language', {}, { back: true }); };
        });
      },
    };
  },

  /* مطابق لـ activity_about.xml: شعار 100dp عند 131dp، الإصدار 14dp #AEADB0، KIYO 17dp #363537 */
  about: () => ({
    html: `
      <div class="setpage">
        ${whitebar(t('setting_about_us', 'حولنا'))}
        <div class="aboutbody">
          <img class="aboutlogo" src="assets/res/ic_launcher.png" alt="">
          <div class="aboutver">v1.0.0</div>
          <div class="aboutslogan">KIYO</div>
          <div class="aboutco">${esc(t('about_company_name', 'Time Online Information Technology Co.,Ltd'))}</div>
        </div>
      </div>`,
  }),

  /* مطابق لـ activity_common_web_view.xml: شريط + شريط تقدّم 2dp + محتوى */
  agreement: (params) => ({
    html: `
      <div class="setpage">
        ${whitebar(t('user_greement', 'اتفاق المستعمل'))}
        <div class="webprog"></div>
        <div class="webdoc">
          <h3>اتفاق المستعمل</h3>
          <p>مرحباً بك في KIYO. باستخدامك التطبيق فإنك توافق على الشروط التالية.</p>
          <p>1. الالتزام بالقوانين المحلية وعدم نشر أي محتوى مخالف.</p>
          <p>2. احترام الأعضاء الآخرين وعدم الإساءة أو التحرش.</p>
          <p>3. يُحظر مشاركة المحتوى غير القانوني أو المسيء.</p>
          <p>4. تحتفظ الشركة بحق تعليق الحساب عند الإخلال بالشروط.</p>
          <p>5. تُعالج المدفوعات وفق سياسة الاسترداد المعلنة.</p>
        </div>
      </div>`,
  }),

  /* مطابق لـ activity_user_info.xml + item_user_info_head.xml */
  profile: (params) => {
    const u = (state.data.users || []).find((x) => String(x.uid) === String(params && params.uid)) || state.data.users[0];
    const tabs = [
      t('user_info_home', 'بيت'),
      t('user_info_friend_number', 'أصدقاء'),
      t('room_my_follow', 'متابعون'),
      t('user_info_fans_number', 'مشجعون'),
    ];
    return {
      html: `
        <div class="uppage">
          <div class="upscroll">
            <div class="upbanner"></div>
            <div class="uphead">
              <div class="upavatar"><img src="/api/avatar/${u.uid}.svg" alt=""></div>
              <div class="upnick">${esc(u.nick)}</div>
              <div class="upid"><span>ID: ${u.erbanNo}</span><img src="assets/res/ic_id_copy.webp" alt=""></div>
              <div class="upinfo">
                ${flag(u.country)}
                <span class="upgender">${u.sex === 1 ? '♀' : '♂'}</span>
                <span class="uplevel">Lv.${u.prettyLevel || 1}</span>
              </div>
              <div class="upsign">${esc(u.signature || t('user_info_no_signature', 'لا توجد نبذة'))}</div>
              <div class="upstats">
                <button class="upstat" data-go="following"><b>${money(u.following || 0)}</b><span>${esc(t('room_my_follow', 'متابعون'))}</span></button>
                <button class="upstat" data-go="fans"><b>${money(u.followers || 0)}</b><span>${esc(t('user_info_fans_number', 'مشجعون'))}</span></button>
                <button class="upstat" data-go="friends"><b>${money(u.friends || 0)}</b><span>${esc(t('user_info_friend_number', 'أصدقاء'))}</span></button>
              </div>
            </div>
            <div class="uptabs">
              ${tabs.map((label, i) => `<button class="uptab ${i === 0 ? 'on' : ''}">${esc(label)}</button>`).join('')}
            </div>
            <div class="upcontent"><div class="upempty">${esc(t('user_info_no_content', 'لا يوجد محتوى'))}</div></div>
          </div>
          <div class="upactions">
            <button class="upchat" data-go="messages">${esc(t('chat_room', 'دردشة'))}</button>
            <button class="upfollow">${esc(t('room_my_follow', 'متابعة'))}</button>
          </div>
        </div>`,
    };
  },

};

/* شاشات مولّدة من res/layout (tools/gen_screens.py) */
Object.assign(SCREENS, window.GEN || {});

/* ───────────── أحداث عامة ───────────── */
app.addEventListener('click', (e) => {
  const goEl = e.target.closest('[data-go]');
  if (goEl) { go(goEl.dataset.go, goEl.dataset.kind ? { kind: goEl.dataset.kind } : {}); return; }

  const backEl = e.target.closest('[data-back]');
  if (backEl) { back(); return; }

  const roomEl = e.target.closest('[data-room]');
  if (roomEl) { go('room', { id: roomEl.dataset.room }); return; }

  const userEl = e.target.closest('[data-user]');
  if (userEl) { go('profile', { uid: userEl.dataset.user }); return; }
});

/* ───────────── الإقلاع ───────────── */
restore();
const qs = new URLSearchParams(location.search);
if (qs.get('lang')) state.lang = qs.get('lang');
await setLang(state.lang);
state.data = await fetch('/api/bootstrap').then((r) => r.json());
state.country = (state.data.countries || []).find((c) => c.code === 'EG') || { code: 'EG', dial: '20' };
state.data.myUid = state.data.myUid ?? 10001;

const q = new URLSearchParams(location.search);
const startScreen = q.get('screen') || 'splash';
const startParams = { id: q.get('id'), uid: q.get('uid') };
go(SCREENS[startScreen] ? startScreen : 'splash', startParams, { back: true });



