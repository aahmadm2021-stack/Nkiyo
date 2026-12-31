'use strict';
/**
 * معالجات نقاط النهاية. كل معالج يستقبل ctx ويعيد data (يُغلَّف في {code,message,data}).
 * الأسماء المتحققة من الكود معلّمة بـ(verified) مع مصدرها.
 */
const store = require('./store');
const { encryptEd } = require('./sign');
const livekit = require('./livekit');

const ok = (data) => ({ data });
const fail = (code, message) => ({ __code: code, __message: message });

const pageOf = (list, ctx) => {
  const pageSize = Math.min(Number(ctx.params.pageSize || 20) || 20, 100);
  const pageNum = Math.max(Number(ctx.params.pageNum || ctx.params.page || 1) || 1, 1);
  const start = (pageNum - 1) * pageSize;
  return { list: list.slice(start, start + pageSize), total: list.length, pageNum, pageSize, hasNext: start + pageSize < list.length };
};

const requireUser = (ctx) => (ctx.uid ? store.user(ctx.uid) : null);

/* ── إعدادات العميل عند الإقلاع ───────────────────────────── */
const clientInit = () => ok({
  im: { appKey: process.env.NIM_APP_KEY || 'kiyo-local', serverUrl: process.env.IM_URL || 'wss://im.kiyolive.com/' },
  rtc: { appId: process.env.AGORA_APP_ID || 'kiyo-local-rtc' },
  upload: { token: 'local-qn-token', bucket: 'kiyo-local', host: 'upload.kiyolive.com' },
  giftEffectSwitch: 1, reportSwitch: 1, realNameSwitch: 0, sensitiveWordSwitch: 1,
  share: { url: 'https://kiyolive.com/invite' }, customerService: { qq: '', url: '' },
});

const clientConfigure = () => ok({
  version: '1.2.8.2', versionCode: 1020802, forceUpdate: 0, downloadUrl: '',
  notice: { show: 0, title: '', content: '' },
  channels: { recharge: ['google'], pay: 'google' },
  servers: { api: '/', res: '/res/', im: process.env.IM_URL || 'wss://im.kiyolive.com/' },
});

/* ── التحقق والدخول ─────────────────────────────────────── */
const SMS_CODE = process.env.SMS_FIXED_CODE || '1234';
const smsHandler = (ctx) => {
  const phone = ctx.params.phone || '';
  if (!/^\d{6,15}$/.test(String(phone).replace(/^\+?\d+-/, ''))) return fail(10001, 'رقم هاتف غير صالح');
  return ok({ sent: 1, expiresIn: 300, tip: `الرمز التجريبي ${SMS_CODE}` });
};

function accountInfo(user, ctx) {
  const ticket = store.issueSession(user.uid);
  const data = {
    uid: user.uid, access_token: ticket, refresh_token: ticket, token_type: 'Bearer',
    expires_in: '2592000', scope: 'all', jti: ticket.slice(0, 8),
    netEaseToken: user.uid + ':' + ticket.slice(0, 12),
    loginType: ctx.params.type || 'phone', type: 'phone', newRegisterTip: 0,
    blockId: 0, date: Date.now(), endDate: Date.now() + 2592000e3,
  };
  return ok(data);
}

const loginHandler = (ctx) => {
  const raw = String(ctx.params.phone || ctx.params.account || '').trim();
  const phone = raw.replace(/^(\d{1,4})-/, '') || raw;
  if (!phone) return fail(10002, 'رقم الهاتف مطلوب');
  const code = String(ctx.params.smsCode || ctx.params.code || '');
  if (code && code !== SMS_CODE) return fail(10003, 'رمز التحقق غير صحيح');
  const user = store.userByPhone(phone) || store.createUser(phone);
  return accountInfo(user, ctx);
};

const logoutHandler = (ctx) => {
  store.dropSession(ctx.ticket);
  return ok({ logout: 1 });
};

/* ── المستخدم ──────────────────────────────────────────── */
const userView = (u, forSelf) => ({
  uid: u.uid, nick: u.nick, avatar: u.avatar, erbanNo: u.erbanNo, gender: u.gender,
  age: u.age, signature: u.signature, userDesc: u.userDesc, country: u.country,
  level: u.level, vipLevel: u.vipLevel, nobleLevel: u.nobleLevel, charm: u.charm, wealth: u.wealth,
  fansNum: store.fans(u.uid).length, followNum: store.follows(u.uid).length,
  isFollow: forSelf === false ? store.follows(forSelf).includes(u.uid) : 0,
  goldNum: (store.wallet(u.uid, 0).balance),
  phone: forSelf === true || forSelf === undefined ? u.phone : '',
  ticket: forSelf === true || forSelf === undefined ? u.token : '',
});

const userGetHandler = (ctx) => {
  const wanted = Number(ctx.params.queryUid || ctx.params.uid || ctx.uid);
  const u = store.user(wanted);
  if (!u) return fail(10004, 'المستخدم غير موجود');
  return ok(userView(u, ctx.uid === wanted ? true : ctx.uid ? ctx.uid : undefined));
};

const userUpdateHandler = (ctx) => {
  const u = requireUser(ctx);
  if (!u) return fail(401, 'جلسة غير صالحة');
  for (const k of ['nick', 'avatar', 'userDesc', 'gender', 'country', 'voiceUrl', 'voiceDura', 'signature', 'age']) {
    if (ctx.params[k] !== undefined) u[k] = typeof u[k] === 'number' ? Number(ctx.params[k]) || u[k] : ctx.params[k];
  }
  store.touch();
  return ok(userView(u, true));
};

const blacklistAdd = (ctx) => {
  const u = requireUser(ctx); if (!u) return fail(401, 'جلسة غير صالحة');
  const target = Number(ctx.params.targetUid || ctx.params.blackUid || ctx.params.uid2);
  if (!target) return fail(10005, 'targetUid مطلوب');
  const list = store.blacklist(u.uid);
  if (!list.includes(target)) list.push(target);
  return ok({ blackUid: target });
};

const blacklistDel = (ctx) => {
  const u = requireUser(ctx); if (!u) return fail(401, 'جلسة غير صالحة');
  const target = Number(ctx.params.targetUid || ctx.params.blackUid);
  const list = store.blacklist(u.uid);
  const i = list.indexOf(target);
  if (i >= 0) list.splice(i, 1);
  return ok({ blackUid: target });
};

const blacklistList = (ctx) => {
  const u = requireUser(ctx); if (!u) return fail(401, 'جلسة غير صالحة');
  return ok(pageOf(store.blacklist(u.uid).map((id) => store.user(id)).filter(Boolean).map((x) => userView(x)), ctx));
};

/* ── الغرف (الشاشة الرئيسية) ──────────────────────────── */
const roomCard = (r) => ({
  roomId: r.roomId, title: r.title, cover: r.cover, avatar: r.avatar, nick: r.nick,
  uid: r.uid, onlineNum: r.onlineNum, tagId: r.tagId, tagName: r.tagName,
  roomType: r.roomType, roomMode: r.roomMode, hot: r.hot, liveId: r.liveId,
});
const roomsList = (ctx) => {
  const tag = ctx.params.tagId;
  const list = Object.values(store.db.rooms)
    .filter((r) => !tag || String(r.tagId) === String(tag))
    .map(roomCard);
  return ok(pageOf(list, ctx));
};

const roomInfo = (ctx) => {
  const r = store.db.rooms[ctx.params.roomId || ctx.params.uid];
  if (!r) return fail(20001, 'الغرفة غير موجودة');
  return ok({ ...roomCard(r), seats: r.seats, announcement: r.announcement || '' });
};

const roomTags = () => ok([
  { tagId: 1, tagName: 'موصى به', color: '#B9F6CA' },
  { tagId: 2, tagName: 'حفلة', color: '#CFF4F8' },
  { tagId: 3, tagName: 'بث', color: '#CFF4F8' },
  { tagId: 4, tagName: 'موسيقى', color: '#CFF4F8' },
]);

const micApply = (ctx) => {
  const u = requireUser(ctx); if (!u) return fail(401, 'جلسة غير صالحة');
  const r = store.db.rooms[ctx.params.roomId] || Object.values(store.db.rooms)[0];
  if (!r) return fail(20001, 'الغرفة غير موجودة');
  const seat = r.seats.find((s) => !s.uid);
  if (!seat) return fail(20002, 'لا يوجد مقعد متاح');
  Object.assign(seat, { uid: u.uid, nick: u.nick, avatar: u.avatar, state: 1 });
  r.onlineNum = r.seats.filter((s) => s.uid).length + r.onlineNum % 50;
  store.touch();
  return ok({ roomId: r.roomId, seatIndex: seat.index });
};

const micLeave = (ctx) => {
  const u = requireUser(ctx); if (!u) return fail(401, 'جلسة غير صالحة');
  const r = store.db.rooms[ctx.params.roomId] || Object.values(store.db.rooms)[0];
  const seat = r && r.seats.find((s) => s.uid === u.uid);
  if (seat) Object.assign(seat, { uid: 0, nick: '', avatar: '', state: 0 });
  store.touch();
  return ok({ roomId: r ? r.roomId : 0 });
};

/* ── الهدايا ───────────────────────────────────────────── */
const giftList = () => ok(store.db.gifts);

const giftSend = (ctx) => {
  const u = requireUser(ctx); if (!u) return fail(401, 'جلسة غير صالحة');
  const gift = store.db.gifts.find((g) => String(g.giftId) === String(ctx.params.giftId));
  if (!gift) return fail(30001, 'الهدية غير موجودة');
  const num = Math.max(1, Number(ctx.params.num || ctx.params.giftNum || 1));
  const total = gift.price * num;
  const w = store.wallet(u.uid, 0);
  if (w.balance < total) return fail(30002, 'رصيد غير كافٍ');
  store.wallet(u.uid, -total);
  const toUid = Number(ctx.params.toUid || ctx.params.receiveUid || 0);
  const target = store.user(toUid);
  if (target) { target.charm += total; u.wealth += total; }
  store.ledger({ type: 'gift', uid: u.uid, toUid, giftId: gift.giftId, num, total });
  store.touch();
  return ok({
    balance: store.wallet(u.uid, 0).balance, giftId: gift.giftId, num, total,
    toUid, roomId: Number(ctx.params.roomId || 0), effect: `/res/giftCount/${gift.giftId}.svga`,
  });
};

/* ── العلاقات ──────────────────────────────────────────── */
const fansList = (ctx) => {
  const uid = Number(ctx.params.uid || ctx.uid);
  return ok(pageOf(store.fans(uid).map((id) => store.user(id)).filter(Boolean).map((x) => userView(x)), ctx));
};
const followList = (ctx) => {
  const uid = Number(ctx.params.uid || ctx.uid);
  return ok(pageOf(store.follows(uid).map((id) => store.user(id)).filter(Boolean).map((x) => userView(x)), ctx));
};
const likeUser = (ctx) => {
  const u = requireUser(ctx); if (!u) return fail(401, 'جلسة غير صالحة');
  const target = Number(ctx.params.targetUid || ctx.params.uid2 || ctx.params.uid);
  if (!target || !store.user(target)) return fail(10004, 'المستخدم غير موجود');
  const f = store.follows(u.uid);
  if (!f.includes(target)) { f.push(target); store.fans(target).push(u.uid); store.touch(); }
  return ok({ targetUid: target, follow: 1 });
};

/* ── IM / الغرفة ──────────────────────────────────────── */
const roomMembers = (ctx) => {
  const r = store.db.rooms[ctx.params.roomId] || Object.values(store.db.rooms)[0] || { seats: [] };
  const members = r.seats.filter((s) => s.uid).map((s) => ({
    uid: s.uid, nick: s.nick, avatar: s.avatar, seatIndex: s.index, role: s.index === 0 ? 1 : 0,
  }));
  return ok(pageOf(members, ctx));
};
const simpleOk = () => ok({ result: 1 });

/** توكن الصوت/الفيديو — يُستبدل Agora بـ LiveKit */
const rtcToken = (ctx) => {
  const u = requireUser(ctx);
  if (!u) return fail(401, 'جلسة غير صالحة');
  const room = ctx.params.roomId || ctx.params.room || 'lobby';
  try {
    const token = livekit.createToken({
      apiKey: process.env.LIVEKIT_API_KEY,
      apiSecret: process.env.LIVEKIT_API_SECRET,
      identity: u.uid,
      name: u.nick,
      room: `room:${room}`,
      metadata: JSON.stringify({ uid: u.uid, nick: u.nick, roomId: room }),
    });
    return ok({
      token,
      url: process.env.LIVEKIT_URL || 'wss://livekit.example.com',
      room: `room:${room}`,
      identity: String(u.uid),
      ttl: Number(process.env.LIVEKIT_TTL || 21600),
      engine: 'livekit',
    });
  } catch (e) {
    return fail(50001, e.message);
  }
};

const H = {
  '/client/init': clientInit,
  '/client/configure': clientConfigure,
  '/client/configureAfterLogin': clientConfigure,
  '/client/get/loginindexconf': () => ok({ loginTypes: ['phone', 'google', 'facebook'], guestLogin: 1, splash: { image: '/res/images/loading/kiyo_splash.webp', duration: 1500 } }),
  '/client/country': () => ok([{ code: 'AE', name: 'الإمارات', dial: 971 }, { code: 'SA', name: 'السعودية', dial: 966 }, { code: 'EG', name: 'مصر', dial: 20 }, { code: 'IQ', name: 'العراق', dial: 964 }]),

  '/acc/sms': smsHandler,
  '/acc/phone/login': loginHandler,
  '/acc/phone/auth/login': loginHandler,
  '/acc/auth/check/login': loginHandler,
  '/acc/third/login': loginHandler,
  '/acc/logout': logoutHandler,

  '/user/v3/get': userGetHandler,
  '/user/v7/get': userGetHandler,
  '/user/update': userUpdateHandler,
  '/user/blacklist/add': blacklistAdd,
  '/user/blacklist/del': blacklistDel,
  '/user/blacklist/list': blacklistList,
  '/user/isBindPhone': (ctx) => ok({ bind: requireUser(ctx) ? 1 : 0 }),
  '/user/getQNToken': () => ok({ token: 'local-qn-token', host: 'https://upload.kiyolive.com' }),

  '/home/v4/videoRoom': roomsList,
  '/home/tagVideoRoom': roomsList,
  '/home/country/videoRoom': roomsList,
  '/home/room/tag/list': roomTags,
  '/home/basicInfo': () => ok({ onlineNum: 12840, roomNum: Object.keys(store.db.rooms).length, notice: 'أهلاً بك في Kiyo' }),
  '/home/getRank': () => ok({
    wealthRank: Object.values(store.db.users).slice(0, 5).map((u, i) => ({ uid: u.uid, nick: u.nick, avatar: u.avatar, rank: i + 1, score: 12000 - i * 700 })),
    charmRank: Object.values(store.db.users).slice(0, 5).map((u, i) => ({ uid: u.uid, nick: u.nick, avatar: u.avatar, rank: i + 1, score: 9000 - i * 500 })),
  }),
  '/home/get/continents': () => ok([{ code: 'ME', name: 'الشرق الأوسط' }]),

  '/gift/listV3': giftList,
  '/gift/listMystic': () => ok([]),
  '/gift/sendV3': giftSend,
  '/gift/sendV4': giftSend,
  '/gift/inHallOfFame': () => ok(pageOf(store.db.ledger.filter((l) => l.type === 'gift').slice(-50).reverse(), { params: {} })),

  '/fans/fanslist': fansList,
  '/fans/fansListWithVip': fansList,
  '/fans/followListWithVip': followList,
  '/fans/following': followList,
  '/fans/like': likeUser,
  '/fans/islike': (ctx) => ok({ like: store.follows(ctx.uid || 0).includes(Number(ctx.params.targetUid)) ? 1 : 0 }),

  '/rtc/token': rtcToken,
  '/agora/token': rtcToken,
  '/room/bg/list': () => ok([]),
  '/roomMode/info': (ctx) => ok({ roomId: Number(ctx.params.roomId || 0), modeId: 1, modeName: 'CP', seats: 8 }),
  '/roomMode/musicList': () => ok([]),

  '/room/connectMic/apply': micApply,
  '/room/connectMic/agree': micApply,
  '/room/connectMic/reject': simpleOk,
  '/room/connectMic/cancel': simpleOk,
  '/room/connectMic/hangOut': micLeave,
  '/room/connectMic/list': (ctx) => ok(pageOf([], ctx)),
  '/room/connectMic/getMyMicStatus': (ctx) => ok({ status: 0, roomId: Number(ctx.params.roomId || 0) }),

  '/multiple/room/mic/apply': micApply,
  '/multiple/room/mic/agree': micApply,
  '/multiple/room/mic/cancel': micLeave,

  '/im/java/fetchRoomMembers': roomMembers,
  '/im/java/fetchRoomMembersWithVip': roomMembers,
  '/im/java/fetchRoomManagers': roomMembers,
  '/im/java/fetchRoomBlackList': (ctx) => ok(pageOf([], ctx)),
  '/im/java/fetchChatRoomMuteList': (ctx) => ok(pageOf([], ctx)),
  '/im/java/markChatRoomBlackList': simpleOk,
  '/im/java/markChatRoomManager': simpleOk,
  '/im/java/markChatRoomMute': simpleOk,
  '/im/java/retractMessage': simpleOk,
  '/im/java/barrage/send': simpleOk,
  '/official/app/warn': simpleOk,
  '/official/app/block': simpleOk,
  '/official/app/kickAnchor': simpleOk,
  '/official/app/resetInfo': simpleOk,
};

/** نتيجة موحّدة للنقاط غير المنفَّذة — تُعلن بوضوح عبر /__admin/coverage */
function fallback(ctx) {
  if (/list|List|rank|Rank/i.test(ctx.path)) return ok({ list: [], total: 0, pageNum: 1, pageSize: 20, hasNext: false });
  if (/get|info|Info|detail|Detail/i.test(ctx.path)) return ok({});
  return ok(null);
}

function dispatch(ctx) {
  const h = H[ctx.path];
  const res = (h || fallback)(ctx);
  if (res && res.__code) return { code: res.__code, message: res.__message, data: null };
  const data = res ? res.data : null;
  const envelope = { code: 0, message: 'ok', data };
  // يمكن للخادم تغليف الرد كما يفعل خادم كيو الأصلي عند تفعيل ED_WRAP=1
  if (process.env.ED_WRAP === '1') {
    const ed = encryptEd(JSON.stringify(data ?? {}));
    if (ed) return { code: 0, message: 'ok', data: null, ed };
  }
  return envelope;
}

module.exports = { H, dispatch, implementedPaths: Object.keys(H) };
