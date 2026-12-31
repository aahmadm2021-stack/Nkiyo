'use strict';
/** بيانات أولية مستوحاة من أصول التطبيق: معرّفات الهدايا = أسماء ملفات assets/giftCount/*.svga */
const store = require('./lib/store');

const GIFT_SEED = [
  { giftId: 10, name: 'وردة', price: 10, icon: '/res/images/gift_rose.png', effect: '/res/giftCount/10.svga', type: 1, svga: 1 },
  { giftId: 66, name: 'قلب', price: 66, icon: '/res/images/gift_heart.png', effect: '/res/giftCount/66.svga', type: 1, svga: 1 },
  { giftId: 99, name: 'دبدوب', price: 99, icon: '/res/images/gift_bear.png', effect: '/res/giftCount/99.svga', type: 1, svga: 1 },
  { giftId: 188, name: 'عطر', price: 188, icon: '/res/images/gift_perfume.png', effect: '/res/giftCount/188.svga', type: 2, svga: 1 },
  { giftId: 520, name: 'تاج', price: 520, icon: '/res/images/gift_crown.png', effect: '/res/giftCount/520.svga', type: 2, svga: 1 },
  { giftId: 1314, name: 'قلعة الحب', price: 1314, icon: '/res/images/gift_castle.png', effect: '/res/giftCount/1314.svga', type: 3, svga: 1 },
];

const ROOM_SEED = [
  { roomId: 5001, title: 'مجلس الليل 🌙', tagId: 1, tagName: 'موصى به', nick: 'نورة', roomMode: 'cp' },
  { roomId: 5002, title: 'حفلة الخليج', tagId: 2, tagName: 'حفلة', nick: 'سلطان', roomMode: 'normal' },
  { roomId: 5003, title: 'بث مباشر — تحديات', tagId: 3, tagName: 'بث', nick: 'ريم', roomMode: 'normal' },
  { roomId: 5004, title: 'عود وسوالف', tagId: 4, tagName: 'موسيقى', nick: 'دانة', roomMode: 'music' },
  { roomId: 5005, title: 'غرفة القمر', tagId: 1, tagName: 'موصى به', nick: 'لولو', roomMode: 'cp' },
  { roomId: 5006, title: 'تحدي PK 🔥', tagId: 2, tagName: 'حفلة', nick: 'شهد', roomMode: 'pk' },
];

function seed({ force = false } = {}) {
  const db = store.db;
  if (force || !db.gifts.length) {
    db.gifts = GIFT_SEED.map((g) => ({ ...g, createdAt: Date.now() }));
  }
  if (force || !Object.keys(db.rooms).length) {
    ROOM_SEED.forEach((r, i) => {
      const seats = Array.from({ length: 9 }, (_, idx) => ({
        index: idx,
        uid: idx === 0 ? 9000 + i : 0,
        nick: idx === 0 ? r.nick : '',
        avatar: idx === 0 ? `/cover/${9000 + i}.svg` : '',
        state: idx === 0 ? 1 : 0,
      }));
      db.rooms[r.roomId] = {
        ...r,
        uid: 9000 + i,
        avatar: `/cover/${9000 + i}.svg`,
        cover: `/cover/${r.roomId}.svg`,
        onlineNum: 120 + i * 37,
        roomType: i % 2 === 0 ? 'voice' : 'video',
        liveId: `live-${r.roomId}`,
        hot: 1000 - i * 50,
        seats,
        announcement: 'أهلاً بكم، الرجاء الالتزام بقواعد الغرفة.',
        createdAt: Date.now(),
      };
    });
  }
  if (force && !Object.keys(db.users).length) {
    for (let i = 0; i < 6; i++) {
      const u = store.createUser(`9715000000${i}`);
      Object.assign(u, { nick: ROOM_SEED[i % ROOM_SEED.length].nick, uid: 9000 + i, charm: 5200 - i * 300, wealth: 8100 - i * 400 });
      db.users[9000 + i] = u;
      if (String(u.uid) !== String(9000 + i)) delete db.users[u.uid];
      store.wallet(u.uid, 20000);
    }
  }
  store.touch();
  store.save(true);
}

module.exports = { seed, GIFT_SEED, ROOM_SEED };
