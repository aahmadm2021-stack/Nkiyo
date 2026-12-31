'use strict';

/*
 * بيانات وهمية مطابقة لعقود Kiyo الحقيقية (com.kiyo.mobile).
 * المسارات أدناه مستخرجة من routes_extracted.json داخل حزمة التحليل.
 */

/* CountryInfo في التطبيق: countryCode = مفتاح الاتصال، countryIcon = علم، countryNameStr */
const COUNTRY_LIST = [
  { code: 'SA', dial: '966', name: 'السعودية', nameEn: 'Saudi Arabia', flag: '🇸🇦' },
  { code: 'EG', dial: '20', name: 'مصر', nameEn: 'Egypt', flag: '🇪🇬' },
  { code: 'AE', dial: '971', name: 'الإمارات', nameEn: 'United Arab Emirates', flag: '🇦🇪' },
  { code: 'MA', dial: '212', name: 'المغرب', nameEn: 'Morocco', flag: '🇲🇦' },
  { code: 'IQ', dial: '964', name: 'العراق', nameEn: 'Iraq', flag: '🇮🇶' },
  { code: 'KW', dial: '965', name: 'الكويت', nameEn: 'Kuwait', flag: '🇰🇼' },
  { code: 'DZ', dial: '213', name: 'الجزائر', nameEn: 'Algeria', flag: '🇩🇿' },
  { code: 'JO', dial: '962', name: 'الأردن', nameEn: 'Jordan', flag: '🇯🇴' },
  { code: 'QA', dial: '974', name: 'قطر', nameEn: 'Qatar', flag: '🇶🇦' },
  { code: 'BH', dial: '973', name: 'البحرين', nameEn: 'Bahrain', flag: '🇧🇭' },
  { code: 'OM', dial: '968', name: 'عمان', nameEn: 'Oman', flag: '🇴🇲' },
  { code: 'LB', dial: '961', name: 'لبنان', nameEn: 'Lebanon', flag: '🇱🇧' },
  { code: 'SY', dial: '963', name: 'سوريا', nameEn: 'Syria', flag: '🇸🇾' },
  { code: 'YE', dial: '967', name: 'اليمن', nameEn: 'Yemen', flag: '🇾🇪' },
  { code: 'TN', dial: '216', name: 'تونس', nameEn: 'Tunisia', flag: '🇹🇳' },
  { code: 'LY', dial: '218', name: 'ليبيا', nameEn: 'Libya', flag: '🇱🇾' },
  { code: 'SD', dial: '249', name: 'السودان', nameEn: 'Sudan', flag: '🇸🇩' },
  { code: 'TR', dial: '90', name: 'تركيا', nameEn: 'Turkey', flag: '🇹🇷' },
  { code: 'CN', dial: '86', name: 'الصين', nameEn: 'China', flag: '🇨🇳' },
  { code: 'US', dial: '1', name: 'الولايات المتحدة', nameEn: 'United States', flag: '🇺🇸' }
];

const COUNTRIES = COUNTRY_LIST.map((c) => ({
  ...c,
  countryCode: c.dial,
  countryNameStr: c.name,
  countryIcon: `/api/flag/${c.code}.svg`,
  flagUrl: `/api/flag/${c.code}.svg`
}));

const NICKS = [
  'ملكة الليل', 'أبو خالد', 'نجمة الخليج', 'سلطان', 'لولو', 'محمد العتيبي',
  'شهد', 'فارس', 'ريما', 'عبدالله', 'نورة', 'يامن', 'دانة', 'كريم', 'سارة'
];

const TITLES = [
  'قهوة وسوالف', 'غرفة الأصدقاء', 'تحدي الأغاني', 'سهرة الجمعة',
  'جلسة هادئة', 'نقاش حر', 'أهلاً بالجميع', 'كاريوكي الليلة',
  'غرفة الضحك', 'بطولة PK', 'صوتك يهمنا', 'ليل المدينة',
  'هدوء الليل', 'عشاق الطرب', 'تحدي المعرفة'
];

const COVERS = [
  'linear-gradient(135deg,#3B1E63,#7B2D8E 45%,#F57495)',
  'linear-gradient(135deg,#0E2A47,#1D5C8C 50%,#41C7E8)',
  'linear-gradient(135deg,#2B0B33,#8E1F4B 55%,#FA5B72)',
  'linear-gradient(135deg,#14213D,#3A506B 50%,#FEC018)',
  'linear-gradient(135deg,#1B1B2F,#3E2C5A 55%,#A66CFF)',
  'linear-gradient(135deg,#2A0F0F,#7A1E1E 50%,#FF9F45)',
  'linear-gradient(135deg,#062925,#0F6B5B 55%,#41FE88)',
  'linear-gradient(135deg,#241033,#5A1E7A 50%,#FF9BE1)'
];

const GIFTS = [
  { id: 1, name: 'وردة', price: 1, type: 'normal' },
  { id: 2, name: 'قلب', price: 5, type: 'normal' },
  { id: 3, name: 'كيكة', price: 10, type: 'normal' },
  { id: 4, name: 'دبدوب', price: 19, type: 'normal' },
  { id: 5, name: 'آيس كريم', price: 25, type: 'normal' },
  { id: 6, name: 'باقة ورد', price: 66, type: 'normal' },
  { id: 7, name: 'عطر', price: 99, type: 'normal' },
  { id: 8, name: 'كأس ذهبي', price: 188, type: 'normal' },
  { id: 9, name: 'يخت', price: 520, type: 'lucky' },
  { id: 10, name: 'صاروخ', price: 777, type: 'lucky' },
  { id: 11, name: 'سيارة', price: 1314, type: 'lucky' },
  { id: 12, name: 'قلعة', price: 2500, type: 'lucky' },
  { id: 13, name: 'طائرة خاصة', price: 5000, type: 'vip' },
  { id: 14, name: 'تاج ملكي', price: 8888, type: 'vip' },
  { id: 15, name: 'كوكب', price: 13140, type: 'vip' },
  { id: 16, name: 'مجرة', price: 20000, type: 'vip' },
  { id: 17, name: 'قنبلة بركان', price: 666, type: 'bomb' },
  { id: 18, name: 'قنبلة نيزك', price: 1888, type: 'bomb' },
  { id: 19, name: 'كيس حظ ذهبي', price: 100, type: 'lucky' },
  { id: 20, name: 'نجمة سحرية', price: 1314, type: 'magic' }
];

const GIFT_TABS = [
  { id: 'all', name: 'الكل' },
  { id: 'normal', name: 'عادية' },
  { id: 'lucky', name: 'محظوظة' },
  { id: 'vip', name: 'VIP' },
  { id: 'bomb', name: 'قنابل' },
  { id: 'magic', name: 'سحر' }
];

function avatar(seed) {
  const palettes = [
    ['#F57495', '#7B2D8E'], ['#41C7E8', '#1D5C8C'], ['#FEC018', '#FF9F45'],
    ['#41FE88', '#0F6B5B'], ['#A66CFF', '#3E2C5A'], ['#FA5B72', '#8E1F4B']
  ];
  const p = palettes[seed % palettes.length];
  return { bg: `linear-gradient(135deg,${p[0]},${p[1]})`, initial: '' };
}

const users = NICKS.map((nick, i) => ({
  uid: 10001 + i,
  nick,
  erbanNo: 872300 + i * 37,
  avatar: avatar(i),
  vipGrade: [0, 3, 5, 7, 9, 0, 4, 6][i % 8],
  /* مستوى المعرّف الجميل (PrettyIDView): 0..9 بلا شارة، وما فوقها شارة ملوّنة */
  prettyLevel: [32, 15, 44, 0, 60, 24, 18, 7][i % 8],
  bannerBg: COVERS[i % COVERS.length],
  sex: i % 2 === 0 ? 'female' : 'male',
  age: 20 + (i % 9),
  country: COUNTRIES[i % COUNTRIES.length],
  signature: ['الليل يحلى مع الأصدقاء', 'أحب الهدوء', 'هنا للضحك فقط', 'صوتي هويتي'][i % 4],
  followers: 1200 + i * 341,
  following: 120 + i * 27,
  friends: 60 + i * 13,
  charm: 5200 + i * 910,
  wealth: 1400 + i * 320,
  roomId: i < 8 ? 5001 + i : null
}));

const rooms = [];
let rid = 5001;
for (let i = 0; i < 18; i++) {
  const host = users[i % users.length];
  const isVideo = i % 3 === 1;
  const seatCount = isVideo ? 1 : 12;
  const seatUsers = [];
  for (let s = 0; s < seatCount; s++) {
    if (s === 0) {
      seatUsers.push({ ...host, micIndex: 0, muted: false, speaking: true, isHost: true });
    } else if ((i + s) % 3 !== 0) {
      const u = users[(i + s * 2) % users.length];
      seatUsers.push({ ...u, micIndex: s, muted: (i + s) % 4 === 0, speaking: (i + s) % 5 === 0 });
    } else {
      seatUsers.push(null);
    }
  }
  rooms.push({
    id: rid++,
    type: isVideo ? 6 : 3,
    typeName: isVideo ? 'بث مباشر' : 'غرفة صوتية',
    title: TITLES[i % TITLES.length],
    nick: host.nick,
    cover: COVERS[i % COVERS.length],
    onlineNum: 120 + ((i * 137) % 2400),
    hotNum: 12000 + i * 3200,
    country: host.country,
    roomLvIcon: (i % 4) + 1,
    isPkRunning: i % 7 === 0,
    password: i % 9 === 0,
    seatCount,
    seats: seatUsers,
    uid: host.uid,
    vipGrade: host.vipGrade,
    notice: 'أهلاً بكم في الغرفة، الرجاء احترام الجميع',
    background: COVERS[(i + 3) % COVERS.length],
    tag: ['الأصدقاء', 'موسيقى', 'ضحك', 'PK', 'هدوء'][i % 5]
  });
}

const conversations = users.slice(0, 9).map((u, i) => ({
  uid: u.uid,
  nick: u.nick,
  avatar: u.avatar,
  lastMsg: ['أهلاً، كيف حالك؟', 'شكراً على الهدية', 'تعال الغرفة', 'أرسلت لك صورة',
    'مساء الخير', 'تم!', 'ممكن نتكلم؟', 'حلو جداً', 'بكرة نتقابل'][i],
  time: ['10:24', '09:51', 'أمس', 'أمس', 'الجمعة', 'الجمعة', '12/12', '12/11', '12/10'][i],
  unread: [2, 0, 1, 0, 0, 3, 0, 0, 0][i]
}));

const chatSeed = [
  { uid: 10003, nick: 'نجمة الخليج', text: 'أهلاً بالجميع', type: 'text' },
  { uid: 10001, nick: 'ملكة الليل', text: 'منورين الغرفة', type: 'text' },
  { uid: 10005, nick: 'لولو', text: 'أرسل وردة', type: 'gift', gift: 'وردة', giftId: 1 },
  { uid: 10007, nick: 'شهد', text: 'السلام عليكم', type: 'text' },
  { uid: 10002, nick: 'أبو خالد', text: 'دخل الغرفة', type: 'enter' },
  { uid: 10009, nick: 'ريما', text: 'صوتك حلو والله', type: 'text' }
];

module.exports = { COUNTRIES, COVERS, users, rooms, GIFTS, GIFT_TABS, conversations, chatSeed };
