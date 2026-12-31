'use strict';

/*
 * خادم Kiyo البديل: يخدم واجهة الويب + واجهات REST بنفس مسارات التطبيق الأصلي.
 * تشغيل: node server/server.js  (المنفذ الافتراضي 12000)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { COUNTRIES, COVERS, users, rooms, GIFTS, GIFT_TABS, conversations, chatSeed } = require('./data');

const PORT = Number(process.env.PORT || 12000);
const APP_DIR = path.join(__dirname, '..', 'app');

const state = {
  wallet: { gold: 12860, diamond: 340, vipGrade: 5, vipExp: 62, chargeTotal: 0 },
  rooms: JSON.parse(JSON.stringify(rooms)),
  chats: {},
  myUid: 10001
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.svga': 'application/octet-stream'
};

const ok = (res, data) => send(res, 200, { code: 0, success: true, data });
const fail = (res, msg, code = 400) => send(res, code, { code: 1, success: false, message: msg });

function send(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 1e6) req.destroy(); });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

const roomChat = (roomId) => {
  if (!state.chats[roomId]) {
    state.chats[roomId] = chatSeed.map((m, i) => ({ ...m, id: `${roomId}-${i}`, ts: Date.now() - (chatSeed.length - i) * 60000 }));
  }
  return state.chats[roomId];
};

const findRoom = (id) => state.rooms.find((r) => String(r.id) === String(id));

const routes = {
  'GET /api/home/basicInfo': (req, res) => {
    const tabs = [
      { id: 'follow', name: 'متابع' },
      { id: 'hot', name: 'هوت' },
      { id: 'country', name: 'السعودية', arrow: true }
    ];
    ok(res, {
      tabs,
      banners: [
        { id: 1, title: 'مهرجان الهدايا', sub: 'هدايا مضاعفة حتى 50%', bg: 'linear-gradient(120deg,#7B2D8E,#F57495)' },
        { id: 2, title: 'بطولة PK', sub: 'ابدأ البث الآن واربح 10,000', bg: 'linear-gradient(120deg,#0E2A47,#41C7E8)' }
      ],
      wallet: state.wallet,
      user: users[0],
      /* تصنيفات شريط الكبسولات (home_sub_magic_indicator_item): الاسم واللون والأيقونة
         تأتي من الخادم في التطبيق الأصلي، وهي هنا بيانات تجريبية بنفس الشكل */
      categories: [
        { id: 'recommend', name: 'موصى به', color: '#B9F6CA', icon: '/api/cat/recommend.svg' },
        { id: 'party', name: 'حفلة', color: '#CFF4F8', icon: '/api/cat/party.svg' },
        { id: 'stream', name: 'بث', color: '#CFF4F8', icon: '/api/cat/stream.svg' },
        { id: 'music', name: 'موسيقى', color: '#CFF4F8', icon: '/api/cat/music.svg' }
      ],
      /* قوائم أعلى ثلاثة في بطاقتَي الثروة والجاذبية (RankTopThreeCard.m(List<String>)) */
      wealthRank: ['/api/avatar/noura.svg', '/api/avatar/sultan.svg', '/api/avatar/lulu.svg'],
      charmRank: ['/api/avatar/reema.svg', '/api/avatar/shahad.svg', '/api/avatar/dana.svg'],
      rooms: state.rooms.map((r) => ({ ...r, roomName: r.name, coverImg: r.coverImg || null })),
      splash: { skip: 'تخطي' },
      login: {
        contact: 'اتصل بنا',
        agreement: 'بالتسجيل ، فإنك توافق على «اتفاقية المستخدم» و«سياسة الخصوصية»'
      }
    });
  },

  /* user/v7/get — بياناتي كما يجلبها MineFragment */
  'GET /api/user/v7/get': (req, res) => ok(res, {
    user: {
      uid: state.myUid,
      nick: users[0].nick,
      /* PrettyIDView: الرقم المعروض هو erbanNo، والشارة تُختار من noLevel */
      erbanNo: users[0].erbanNo,
      hasPrettyErbanNo: true,
      noLevel: 32,
      avatar: users[0].avatar,
      friends: 128,
      attentions: 342,
      fans: 5610,
      vipGrade: state.wallet.vipGrade,
      level: 32,
      charm: 5,
      exp: 4
    },
    wallet: state.wallet,
    walletLabel: 'محفظتي',
    /* نصوص القائمة من values-ar/strings.xml (me_menu_*, menu_*) — الترتيب من أنواع MeInfo في MineFragment */
    menu: {
      one: [
        { icon: '/assets/img/mine/ic_me_medal.webp', title: 'اشارتي' },
        { icon: '/assets/img/mine/ic_me_level.webp', title: 'درجة' },
        { icon: '/assets/img/mine/ic_me_invitation.webp', title: 'دعوة الأصدقاء' },
        { icon: '/assets/img/mine/ic_me_shop.webp', title: 'متجر' },
        { icon: '/assets/img/mine/ic_me_broadcaster.webp', title: 'سجل المشاهدة' },
        { icon: '/assets/img/mine/ic_me_mission.webp', title: 'مهام' }
      ],
      two: [
        { icon: '/assets/img/mine/ic_me_agency.webp', title: 'بيانات الوكالة' },
        { icon: '/assets/img/mine/ic_me_black.webp', title: 'القائمة السوداء' },
        { icon: '/assets/img/mine/ic_me_feedback.webp', title: 'تعليقات' },
        { icon: '/assets/img/mine/ic_me_gift.webp', title: 'جدار الهدايا' },
        { icon: '/assets/img/mine/ic_me_settings.webp', title: 'الاعدادات' },
        { icon: '/assets/img/mine/ic_me_about.webp', title: 'حول التطبيق' }
      ]
    }
  }),

  /* user/setting/v1/get — شاشة الإعدادات */
  'GET /api/user/setting/v1/get': (req, res) => ok(res, {
    languageLabel: 'العربية',
    version: 'v1.0.0',
    cache: '18.4MB'
  }),

  'GET /api/home/v4/videoRoom': (req, res, url) => {
    const tab = url.searchParams.get('tab') || 'hot';
    let list = state.rooms.slice();
    if (tab === 'follow') list = list.filter((r) => r.uid % 2 === 0);
    if (tab === 'chat') list = list.filter((r) => r.type === 3);
    if (tab === 'hot') list.sort((a, b) => b.hotNum - a.hotNum);
    /* تصنيفات شريط الكبسولات داخل صفحة «هوت» */
    const cat = url.searchParams.get('cat');
    if (cat === 'party') list = list.filter((r) => r.type !== 3);
    if (cat === 'stream') list = list.filter((r) => r.type === 3);
    if (cat === 'music') list = list.filter((r) => /موسيقى|غناء/.test(r.tag || ''));
    ok(res, { total: list.length, list });
  },

  'GET /api/room/get': (req, res, url) => {
    const room = findRoom(url.searchParams.get('id'));
    if (!room) return fail(res, 'الغرفة غير موجودة', 404);
    ok(res, {
      room: { ...room, roomName: room.name },
      role: 'audience',
      chat: roomChat(room.id),
      giftTabs: GIFT_TABS,
      gifts: GIFTS,
      wallet: state.wallet
    });
  },

  'POST /api/room/mic/lockpos': async (req, res) => {
    const body = await readBody(req);
    const room = findRoom(body.roomId);
    if (!room) return fail(res, 'الغرفة غير موجودة', 404);
    const seat = Number(body.seat);
    if (seat <= 0 || seat >= room.seatCount) return fail(res, 'مقعد غير صالح');
    if (room.seats[seat]) return fail(res, 'المقعد مشغول');
    room.seats[seat] = { ...users[0], micIndex: seat, muted: false, speaking: true, isHost: false };
    roomChat(room.id).push({
      id: `${room.id}-join-${Date.now()}`, uid: users[0].uid, nick: users[0].nick,
      text: `صعد على المايك رقم ${seat}`, type: 'mic', ts: Date.now()
    });
    ok(res, { seats: room.seats, seat });
  },

  'POST /api/room/mic/leave': async (req, res) => {
    const body = await readBody(req);
    const room = findRoom(body.roomId);
    if (!room) return fail(res, 'الغرفة غير موجودة', 404);
    const seat = Number(body.seat);
    if (seat > 0 && room.seats[seat] && room.seats[seat].uid === users[0].uid) room.seats[seat] = null;
    ok(res, { seats: room.seats });
  },

  'GET /api/gift/listV3': (req, res) => {
    ok(res, { tabs: GIFT_TABS, gifts: GIFTS, wallet: state.wallet });
  },

  'POST /api/gift/sendV4': async (req, res) => {
    const body = await readBody(req);
    const gift = GIFTS.find((g) => g.id === Number(body.giftId));
    const num = Math.max(1, Number(body.num) || 1);
    const room = findRoom(body.roomId);
    if (!gift) return fail(res, 'الهدية غير موجودة', 404);
    const cost = gift.price * num;
    if (state.wallet.gold < cost) return fail(res, 'رصيد الكونيزات غير كافٍ');
    state.wallet.gold -= cost;
    if (room) {
      roomChat(room.id).push({
        id: `${room.id}-gift-${Date.now()}`,
        uid: users[0].uid,
        nick: users[0].nick,
        text: `أرسل ${gift.name} ×${num}`,
        type: 'gift',
        gift: gift.name,
        giftId: gift.id,
        price: cost,
        ts: Date.now()
      });
    }
    ok(res, { wallet: state.wallet, gift, num, cost, message: room ? roomChat(room.id).slice(-1)[0] : null });
  },

  'GET /api/room/lucky/bag/grab': (req, res) => {
    const win = [5, 18, 66, 188, 520][Math.floor(Math.random() * 5)];
    state.wallet.gold += win;
    ok(res, { win, wallet: state.wallet });
  },

  'GET /api/purse/query': (req, res) => ok(res, {
    ...state.wallet,
    tip: 'شحن الكونيزات يمنحك ماسات إضافية',
    /* حزم الشحن: في التطبيق تُبنى برمجياً في RechargeView لا من XML */
    packages: [
      { gold: 600, diamond: 60, price: '6.99', tag: '' },
      { gold: 3000, diamond: 300, price: '34.99', tag: '' },
      { gold: 6800, diamond: 680, price: '69.99', tag: 'الأكثر مبيعاً' },
      { gold: 12800, diamond: 1280, price: '129.99', tag: '' },
      { gold: 32800, diamond: 3280, price: '329.99', tag: '' },
      { gold: 64800, diamond: 6480, price: '649.99', tag: '' }
    ]
  }),

  'POST /api/purse/recharge': async (req, res) => {
    const body = await readBody(req);
    const gold = Number(body.gold) || 0;
    state.wallet.gold += gold;
    state.wallet.chargeTotal += gold;
    ok(res, state.wallet);
  },

  'GET /api/vip/getVipGrade': (req, res) => ok(res, {
    grade: state.wallet.vipGrade,
    exp: state.wallet.vipExp,
    levels: [
      { grade: 1, name: 'VIP 1', price: 3000, perks: ['شارة VIP', 'إطار أساسي'] },
      { grade: 3, name: 'VIP 3', price: 12000, perks: ['دخول مميز', 'تخفي'] },
      { grade: 5, name: 'VIP 5', price: 45000, perks: ['إطار متحرك', 'مركبة دخول'] },
      { grade: 7, name: 'VIP 7', price: 120000, perks: ['هدية حصرية', 'أولوية المايك'] },
      { grade: 9, name: 'VIP 9', price: 300000, perks: ['تاج ملكي', 'لون الاسم'] }
    ]
  }),

  'GET /api/user/info': (req, res, url) => {
    const uid = Number(url.searchParams.get('uid'));
    const user = users.find((u) => u.uid === uid) || users[0];
    ok(res, { user, isSelf: user.uid === state.myUid, gifts: GIFTS.slice(0, 8), frames: ['إطار ذهبي', 'إطار وردي', 'إطار ناري'] });
  },

  'GET /api/user/rank': (req, res) => ok(res, { list: users.slice(0, 5).map((u, i) => ({ ...u, rank: i + 1, score: 98000 - i * 12000 })) }),

  'POST /api/acc/phone/login': async (req, res) => {
    const body = await readBody(req);
    if (!body.phone) return fail(res, 'أدخل رقم الهاتف');
    ok(res, { token: 'mock-token-' + Date.now(), user: users[0], wallet: state.wallet });
  },

  /* ForgetPasswordActivity: رمز + كلمة سر جديدة */
  'POST /api/acc/phone/reset/pwd': async (req, res) => {
    const body = await readBody(req);
    if (!/^\d{6,15}$/.test(String(body.phone || ''))) return fail(res, 'phone_format_error');
    if (!/^\d{4,6}$/.test(String(body.code || ''))) return fail(res, 'register_code_empty');
    if (String(body.password || '').length < 6) return fail(res, 'password_error');
    ok(res, { reset: true });
  },

  /* BinderPhoneActivity: ربط الرقم بالحساب */
  'POST /api/user/bind/phone': async (req, res) => {
    const body = await readBody(req);
    if (!/^\d{6,15}$/.test(String(body.phone || ''))) return fail(res, 'phone_format_error');
    if (!/^\d{4,6}$/.test(String(body.code || ''))) return fail(res, 'register_code_empty');
    ok(res, { bound: true, phone: String(body.phone) });
  },

  'GET /api/find/infomation': (req, res) => ok(res, {
    types: [
      { id: 'all', name: 'الكل' },
      { id: 'game', name: 'ألعاب' },
      { id: 'gorgeous_gift', name: 'هدية نجمة' },
      { id: 'lucky_bag', name: 'أكياس الحظ' }
    ],
    list: [
      { id: 1, nick: 'نجمة الخليج', text: 'بث مباشر الآن في غرفة الأصدقاء', type: 'live', roomId: 5001, time: 'قبل 3 دقائق' },
      { id: 2, nick: 'سلطان', text: 'أرسل هدية نجمة في غرفة PK', type: 'gift', roomId: 5002, time: 'قبل 12 دقيقة' },
      { id: 3, nick: 'ريما', text: 'أنشأت كيس حظ ذهبي', type: 'lucky_bag', roomId: 5003, time: 'قبل 25 دقيقة' },
      { id: 4, nick: 'فارس', text: 'فاز ببطولة الألعاب', type: 'game', roomId: 5004, time: 'قبل ساعة' }
    ],
    /* لافتات «الكشف» و«النشاط»: التطبيق يعرض صور البانرات القادمة من الخادم
       في b_discoveries_1 و b_exercise_1؛ الخادم الوهمي يرسل تدرّجات بديلة. */
    discoveries: [
      { id: 11, bg: COVERS[0], title: 'هدية نجمة' },
      { id: 12, bg: COVERS[1], title: 'بطولة PK' }
    ],
    exercise: [
      { id: 21, bg: COVERS[2], title: 'حدث زمني محدود' },
      { id: 22, bg: COVERS[3], title: 'الأحداث الدائمة' }
    ]
  }),

  'GET /api/message/list': (req, res) => ok(res, {
    title: 'مركز رسالة',
    list: conversations
  })
};

const CLIENT_CONFIGURE = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'client-configure.json'), 'utf8')); }
  catch { return {}; }
})();

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const key = `${req.method} ${url.pathname}`;

  if (routes[key]) {
    try { return await routes[key](req, res, url); }
    catch (e) { return fail(res, 'خطأ داخلي: ' + e.message, 500); }
  }

  if (url.pathname === '/api/bootstrap') {
    return send(res, 200, {
      rooms: state.rooms,
      users,
      gifts: GIFTS,
      giftTabs: GIFT_TABS,
      covers: COVERS,
      countries: COUNTRIES,
      conversations,
      wallet: state.wallet,
      myUid: state.myUid,
      clientConfigure: {
        customServiceAr: CLIENT_CONFIGURE.customServiceAr || '',
        customServiceEn: CLIENT_CONFIGURE.customServiceEn || '',
      },
    });
  }

  if (url.pathname.startsWith('/api/avatar/')) return sendAvatar(url.pathname, res);
  if (url.pathname.startsWith('/api/cat/')) return sendCategoryIcon(url.pathname, res);
  if (url.pathname.startsWith('/api/flag/')) return sendFlag(url.pathname, res);

  if (url.pathname === '/api/web') return proxyWeb(url, res);

  /* تنزيل الأجزاء المضغوطة: بثّ مباشر + دعم Range حتى يستأنف المتصفح
   * بدل readFile كامل في الذاكرة (سبب انقطاع الملفات الكبيرة سابقاً). */
  if (url.pathname === '/dl' || url.pathname === '/dl/') return downloadIndex(res);
  if (url.pathname.startsWith('/dl/')) return serveDownload(url.pathname.slice(4), req, res);

  /* مسارات الدخول الحقيقية: UriProvider.getPhoneLoginUrl / getSmsFilterUrl */
  if (url.pathname === '/api/acc/sms/send' && req.method === 'POST') {
    const body = await readBody(req);
    if (!/^\d{6,15}$/.test(String(body.phone || ''))) return send(res, 200, { code: 1001, success: false, message: 'phone_format_error' });
    return ok(res, { sent: true });
  }
  if (url.pathname === '/api/acc/phone/auth/login' && req.method === 'POST') {
    const body = await readBody(req);
    const phone = String(body.phone || '');
    const code = String(body.code || '');
    if (!/^\d{6,15}$/.test(phone)) return send(res, 200, { code: 1001, success: false, message: 'phone_format_error' });
    if (!/^\d{4,6}$/.test(code)) return send(res, 200, { code: 1002, success: false, message: 'register_code_empty' });
    return ok(res, {
      uid: 10001,
      phone,
      token: 'kiyo.' + Buffer.from(phone).toString('base64'),
      isNewUser: false,
    });
  }

  if (url.pathname.startsWith('/api/')) return fail(res, 'المسار غير موجود', 404);

  serveStatic(url.pathname, res);
});

/* صورة رمزية مولّدة للبيانات التجريبية: التطبيق الأصلي يجلب صور المستخدمين من الخادم،
 * ولا صور مستخدمين في الحزمة، فتُولَّد هنا دائرة بتدرّج ثابت لكل بذرة (بدل صورة مخترعة). */
const AVATAR_GRADIENTS = [
  ['#F57495', '#7B2D8E'], ['#41C7E8', '#0E2A47'], ['#FEC018', '#8E1F4B'],
  ['#A66CFF', '#1B1B2F'], ['#41FE88', '#0F6B5B'], ['#FF9F45', '#7A1E1E']
];

function sendAvatar(pathname, res) {
  const seed = decodeURIComponent(pathname.replace('/api/avatar/', '').replace(/\.svg$/, '')) || 'kiyo';
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) % 997;
  const [from, to] = AVATAR_GRADIENTS[h % AVATAR_GRADIENTS.length];
  const letter = [...seed][0].toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
<rect width="96" height="96" fill="url(#g)"/>
<text x="48" y="60" text-anchor="middle" font-family="system-ui,Segoe UI,Roboto,sans-serif"
 font-size="38" font-weight="600" fill="rgba(255,255,255,.92)">${letter}</text></svg>`;
  res.writeHead(200, { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(svg);
}

/* أيقونة تصنيف تجريبية (18dp في home_sub_magic_indicator_item): رمز بسيط بدل صورة الخادم */
const CAT_ICONS = {
  recommend: '<circle cx="12" cy="12" r="9" fill="#FF7E00"/><path d="M8 12.5l2.6 2.6L16 9.6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
  party: '<path d="M5 19l4-11 11 4z" fill="#41C7E8"/><circle cx="17" cy="6" r="2" fill="#FFC531"/>',
  stream: '<rect x="4" y="6" width="16" height="12" rx="3" fill="#41C7E8"/><path d="M10 9.5v5l4.5-2.5z" fill="#fff"/>',
  music: '<path d="M9 17V6l9-2v11" stroke="#7B2D8E" stroke-width="2" fill="none"/><circle cx="7" cy="18" r="2.5" fill="#7B2D8E"/><circle cx="16" cy="16" r="2.5" fill="#7B2D8E"/>'
};

function sendCategoryIcon(pathname, res) {
  const id = decodeURIComponent(pathname.replace('/api/cat/', '').replace(/\.svg$/, ''));
  const body = CAT_ICONS[id] || CAT_ICONS.recommend;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">${body}</svg>`;
  res.writeHead(200, { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(svg);
}

/* علم الدولة: التطبيق يجلب countryIcon من الخادم؛ هنا شريط ألوان بالرمز (بديل مُعلَن) */
const FLAG_COLORS = {
  SA: ['#006C35', '#FFFFFF'], EG: ['#CE1126', '#FFFFFF', '#000000'], AE: ['#00732F', '#FFFFFF', '#000000'],
  MA: ['#C1272D', '#006233'], IQ: ['#CE1126', '#FFFFFF', '#000000'], KW: ['#007A3D', '#FFFFFF', '#CE1126'],
  DZ: ['#006233', '#FFFFFF', '#D21034'], JO: ['#007A3D', '#FFFFFF', '#000000']
};

/* أعلام الدول: الشكل الهندسي مبسّط لكن الألوان والترتيب مطابقان للعلم الرسمي */
const FLAGS = {
  SA: '<rect width="30" height="20" fill="#006C35"/><rect x="7" y="9.2" width="16" height="1.6" rx=".8" fill="#fff"/><rect x="8.6" y="6.4" width="12.8" height="1.2" rx=".6" fill="#fff"/>',
  EG: '<rect width="30" height="6.67" fill="#CE1126"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#000"/><path d="M15 8.4l1.3 2.2h-2.6z" fill="#C09300"/>',
  AE: '<rect width="30" height="6.67" fill="#00732F"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#000"/><rect width="7.5" height="20" fill="#FF0000"/>',
  MA: '<rect width="30" height="20" fill="#C1272D"/><path d="M15 6.4l1.6 4.9h5.2l-4.2 3 1.6 4.9-4.2-3-4.2 3 1.6-4.9-4.2-3h5.2z" fill="none" stroke="#006233" stroke-width=".9"/>',
  IQ: '<rect width="30" height="6.67" fill="#CE1126"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#000"/><rect x="8" y="8.6" width="4" height="1.1" fill="#007A3D"/><rect x="13.4" y="8.6" width="4" height="1.1" fill="#007A3D"/><rect x="18.8" y="8.6" width="3" height="1.1" fill="#007A3D"/>',
  KW: '<rect width="30" height="6.67" fill="#007A3D"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#CE1126"/><path d="M0 0h7l4 6.67-4 6.66H0z" fill="#000"/>',
  DZ: '<rect width="15" height="20" fill="#006233"/><rect x="15" width="15" height="20" fill="#fff"/><circle cx="15" cy="10" r="4.2" fill="#D21034"/><circle cx="16.6" cy="10" r="3.4" fill="#fff"/><path d="M19.6 10l-1.2-1 .3 1.6-1.3-.9.5 1.5z" fill="#D21034"/>',
  JO: '<rect width="30" height="6.67" fill="#000"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#007A3D"/><path d="M0 0l13 10L0 20z" fill="#CE1126"/><circle cx="4.6" cy="10" r="1.3" fill="#fff"/>',
  QA: '<rect width="30" height="20" fill="#8A1538"/><path d="M0 0h9l2.6 2.5L9 5l2.6 2.5L9 10l2.6 2.5L9 15l2.6 2.5L9 20H0z" fill="#fff"/>',
  BH: '<rect width="30" height="20" fill="#CE1126"/><path d="M0 0h9l2.6 2.5L9 5l2.6 2.5L9 10l2.6 2.5L9 15l2.6 2.5L9 20H0z" fill="#fff"/>',
  OM: '<rect width="30" height="6.67" fill="#fff"/><rect y="6.67" width="30" height="6.67" fill="#CE1126"/><rect y="13.33" width="30" height="6.67" fill="#007A3D"/><rect width="7" height="20" fill="#CE1126"/>',
  LB: '<rect width="30" height="5" fill="#EE161F"/><rect y="5" width="30" height="10" fill="#fff"/><rect y="15" width="30" height="5" fill="#EE161F"/><path d="M15 6.2l1.6 3.2 2.2-.6-1.2 3.1 2 1.4-4.6.4-4.6-.4 2-1.4-1.2-3.1 2.2.6z" fill="#00A651"/>',
  SY: '<rect width="30" height="6.67" fill="#CE1126"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#000"/><circle cx="11" cy="10" r="1.2" fill="#007A3D"/><circle cx="19" cy="10" r="1.2" fill="#007A3D"/>',
  YE: '<rect width="30" height="6.67" fill="#CE1126"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#000"/>',
  TN: '<rect width="30" height="20" fill="#E70013"/><circle cx="15" cy="10" r="5" fill="#fff"/><circle cx="15.8" cy="10" r="3.6" fill="#E70013"/><circle cx="16.6" cy="10" r="2.6" fill="#fff"/><circle cx="17.4" cy="10" r="2.1" fill="#E70013"/><path d="M18.6 10l-1.1-.9.3 1.4-1.2-.8.5 1.3z" fill="#E70013"/>',
  LY: '<rect width="30" height="6.67" fill="#E70013"/><rect y="6.67" width="30" height="6.67" fill="#000"/><rect y="13.33" width="30" height="6.67" fill="#239E46"/><circle cx="15" cy="10" r="3.4" fill="#fff"/><circle cx="16.4" cy="10" r="2.9" fill="#000"/><path d="M18.4 10l-1-.8.3 1.2-1.1-.7.4 1.2z" fill="#fff"/>',
  SD: '<rect width="30" height="6.67" fill="#D21034"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#000"/><path d="M0 0l12 10L0 20z" fill="#007229"/>',
  TR: '<rect width="30" height="20" fill="#E30A17"/><circle cx="12" cy="10" r="4.4" fill="#fff"/><circle cx="13.4" cy="10" r="3.5" fill="#E30A17"/><path d="M18.4 10l-1.5-1.1.5 1.8-1.6-1 .6 1.7z" fill="#fff"/>',
  CN: '<rect width="30" height="20" fill="#DE2910"/><path d="M6 3.4l1 3-2.5-1.9h3.1L5.1 6.4z" fill="#FFDE00"/><circle cx="10" cy="3.6" r=".8" fill="#FFDE00"/><circle cx="11.6" cy="5.6" r=".8" fill="#FFDE00"/><circle cx="11.6" cy="8" r=".8" fill="#FFDE00"/><circle cx="10" cy="9.9" r=".8" fill="#FFDE00"/>',
  US: '<rect width="30" height="20" fill="#fff"/><g fill="#B22234"><rect width="30" height="1.54"/><rect y="3.08" width="30" height="1.54"/><rect y="6.15" width="30" height="1.54"/><rect y="9.23" width="30" height="1.54"/><rect y="12.31" width="30" height="1.54"/><rect y="15.38" width="30" height="1.54"/><rect y="18.46" width="30" height="1.54"/></g><rect width="12" height="10.8" fill="#3C3B6E"/>'
};

function sendFlag(pathname, res) {
  const code = decodeURIComponent(pathname.replace('/api/flag/', '').replace(/\.svg$/, '')).toUpperCase();
  const body = FLAGS[code] || (() => {
    const colors = FLAG_COLORS[code] || ['#8A8A8A'];
    const h = 100 / colors.length;
    return `<svg viewBox="0 0 150 100">${colors.map((c, i) => `<rect y="${i * h}" width="150" height="${h + 0.5}" fill="${c}"/>`).join('')}</svg>`;
  })();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20" width="27" height="18">${body}</svg>`;
  res.writeHead(200, { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(svg);
}

/* صفحة الامتثال الحقيقية: التطبيق الأصلي يفتحها في WebView على
 * https://res.kiyolive.com/front/agreement/index.html (BaseUrl.getUserAgreementUrl).
 * نمرّرها عبر الخادم حتى لا تمنعها سياسة الإطار. */
const WEB_ALLOW = new Set(['res.kiyolive.com', 'api.kiyolive.com']);

async function proxyWeb(url, res) {
  const target = url.searchParams.get('url') || '';
  let u;
  try { u = new URL(target); } catch { return fail(res, 'رابط غير صالح', 400); }
  if (!WEB_ALLOW.has(u.hostname)) return fail(res, 'نطاق غير مسموح', 403);
  try {
    const upstream = await fetch(u.href, { headers: { 'user-agent': 'Mozilla/5.0 KiyoReplica' } });
    let body = await upstream.text();
    const base = u.origin + u.pathname.replace(/[^/]*$/, '');
    if (!/<base\s/i.test(body)) body = body.replace(/<head([^>]*)>/i, `<head$1><base href="${base}">`);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(body);
  } catch (e) {
    return fail(res, 'تعذّر تحميل الصفحة: ' + e.message, 502);
  }
}

const DL_DIR = path.join(__dirname, '..', 'downloads');

const dlFmt = (n) => n > 1e6 ? (n / 1e6).toFixed(1) + ' م.ب' : (n / 1e3).toFixed(0) + ' ك.ب';

function dlHashList(dir) {
  const map = {};
  try {
    const txt = fs.readFileSync(path.join(dir, 'SHA256SUMS.txt'), 'utf8');
    for (const line of txt.split('\n')) {
      const m = /^([0-9a-f]{64})\s+(.+)$/.exec(line.trim());
      if (m) map[m[2]] = m[1];
    }
  } catch { /* لا قائمة بصمات */ }
  return map;
}

function dlRows(dir, base) {
  const hashes = dlHashList(dir);
  return fs.readdirSync(dir)
    .filter((f) => /\.(zip|tar\.gz|txt|md)$/i.test(f))
    .map((f) => ({ f, st: fs.statSync(path.join(dir, f)) }))
    .filter((x) => x.st.isFile())
    .sort((a, b) => a.f.localeCompare(b.f, 'ar', { numeric: true }))
    .map(({ f, st }) => {
      const sha = hashes[f] ? hashes[f].slice(0, 16) + '…' : '';
      return `<a class="row" href="${base}${encodeURIComponent(f)}" download>
        <span class="nm">${f}</span>
        <span class="meta">${dlFmt(st.size)}${sha ? ' · ' + sha : ''}</span>
      </a>`;
    }).join('');
}

function downloadIndex(res) {
  const partsDir = path.join(DL_DIR, 'parts');
  const parts = fs.existsSync(partsDir) ? dlRows(partsDir, '/dl/parts/') : '';
  const roots = dlRows(DL_DIR, '/dl/');
  const html = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>تنزيل حزم Kiyo</title>
<style>
:root{color-scheme:light}
body{margin:0;background:#f6f7f9;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:#1a1a1a}
header{padding:18px 16px 10px;background:#fff;border-bottom:1px solid #e6e8eb}
h1{margin:0 0 6px;font-size:18px}
p{margin:4px 0;font-size:13px;color:#666;line-height:1.6}
h2{margin:22px 16px 8px;font-size:15px;color:#444}
.list{background:#fff;border-top:1px solid #e6e8eb}
.row{display:flex;justify-content:space-between;align-items:center;gap:12px;
 padding:15px 16px;border-bottom:1px solid #eef0f2;text-decoration:none;color:#1a1a1a}
.row:active{background:#f2f4f7}
.nm{font-size:14px;word-break:break-all;direction:ltr;text-align:left;flex:1}
.meta{font-size:12px;color:#8a8f98;white-space:nowrap}
.note{margin:18px 16px 28px;font-size:13px;color:#555;line-height:1.8;background:#fff;
 border:1px solid #e6e8eb;border-radius:12px;padding:14px}
.note b{color:#111}
code{direction:ltr;display:inline-block;background:#f1f3f5;border-radius:6px;padding:1px 6px;font-size:12px}
</style>
<header>
  <h1>حزم Kiyo — تنزيل من الهاتف</h1>
  <p>اضغط أي ملف لتنزيله. الأجزاء الصغيرة أسهل على شبكة الهاتف، وكل جزء أرشيف مستقل.</p>
</header>
<h2>أجزاء الشجرة (13 جزءاً، كل جزء أقل من 14 م.ب)</h2>
<div class="list">${parts}</div>
<h2>ملفات مساعدة</h2>
<div class="list">${roots}</div>
<div class="note">
  <b>الفك على الهاتف:</b> استخدم ZArchiver أو RAR. ضع كل الأجزاء في مجلد واحد
  وافكك كل جزء في <b>نفس مجلد الهدف</b> — الدمج تلقائي.<br>
  <b>التحقّق:</b> بصمة كل جزء في <code>SHA256SUMS.txt</code>؛ إن اختلفت أعد تنزيل الجزء نفسه فقط.<br>
  <b>الاستئناف:</b> الروابط تدعم الاستئناف، فإن انقطع التنزيل أكمل من حيث توقف.
</div>
</html>`;
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(html);
}

function serveDownload(rel, req, res) {
  const filePath = path.join(DL_DIR, path.normalize(rel).replace(/^(\.\.[/\\])+/, ''));
  if (!filePath.startsWith(DL_DIR)) {
    res.writeHead(403); return res.end('Forbidden');
  }
  fs.stat(filePath, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('غير موجود');
    }
    const name = path.basename(filePath);
    const headers = {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Accept-Ranges': 'bytes',
      'Content-Disposition': `attachment; filename="${name}"`,
      'Cache-Control': 'no-store',
    };
    const range = req.headers.range;
    const m = range && /bytes=(\d*)-(\d*)/.exec(range);
    if (m) {
      let start = m[1] ? parseInt(m[1], 10) : 0;
      let end = m[2] ? parseInt(m[2], 10) : st.size - 1;
      if (isNaN(start) || start >= st.size) {
        res.writeHead(416, { 'Content-Range': `bytes */${st.size}` });
        return res.end();
      }
      end = Math.min(end, st.size - 1);
      res.writeHead(206, {
        ...headers,
        'Content-Range': `bytes ${start}-${end}/${st.size}`,
        'Content-Length': end - start + 1,
      });
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(filePath, { start, end }).pipe(res);
    }
    res.writeHead(200, { ...headers, 'Content-Length': st.size });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(filePath).pipe(res);
  });
}


function serveStatic(pathname, res) {
  let rel = decodeURIComponent(pathname);
  if (rel === '/' || rel === '') rel = '/index.html';
  const filePath = path.join(APP_DIR, path.normalize(rel).replace(/^(\.\.[/\\])+/, ''));
  if (!filePath.startsWith(APP_DIR)) {
    res.writeHead(403); return res.end('Forbidden');
  }
  fs.readFile(filePath, (err, buf) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('غير موجود');
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store, must-revalidate'
    });
    res.end(buf);
  });
}

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Kiyo replica → http://localhost:${PORT}`);
});
