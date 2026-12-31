/*
 * طبقة الاتصال بالخادم البديل.
 * المسارات تحاكي عقود Kiyo الحقيقية المستخرجة من الحزمة.
 */

async function request(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const json = await res.json().catch(() => ({ success: false, message: 'رد غير صالح' }));
  if (!res.ok || json.success === false) {
    throw new Error(json.message || 'فشل الطلب');
  }
  return json.data;
}

export const Api = {
  homeBasic: () => request('/api/home/basicInfo'),
  homeRooms: (tab = 'hot', cat = '') => request(`/api/home/v4/videoRoom?tab=${encodeURIComponent(tab)}${cat ? `&cat=${encodeURIComponent(cat)}` : ''}`),
  room: (id) => request(`/api/room/get?id=${encodeURIComponent(id)}`),
  joinMic: (roomId, seat) => request('/api/room/mic/lockpos', { method: 'POST', body: JSON.stringify({ roomId, seat }) }),
  leaveMic: (roomId, seat) => request('/api/room/mic/leave', { method: 'POST', body: JSON.stringify({ roomId, seat }) }),
  gifts: () => request('/api/gift/listV3'),
  sendGift: (roomId, giftId, num) => request('/api/gift/sendV4', { method: 'POST', body: JSON.stringify({ roomId, giftId, num }) }),
  grabLucky: () => request('/api/room/lucky/bag/grab'),
  purse: () => request('/api/purse/query'),
  recharge: (gold) => request('/api/purse/recharge', { method: 'POST', body: JSON.stringify({ gold }) }),
  vip: () => request('/api/vip/getVipGrade'),
  user: (uid) => request(`/api/user/info?uid=${encodeURIComponent(uid)}`),
  login: (phone) => request('/api/acc/phone/login', { method: 'POST', body: JSON.stringify({ phone }) }),
  discover: () => request('/api/find/infomation'),
  messages: () => request('/api/message/list'),
  me: () => request('/api/user/v7/get'),
  settings: () => request('/api/user/setting/v1/get')
};
