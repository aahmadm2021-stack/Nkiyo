'use strict';
/**
 * اختبار شامل للخادم: يشغّل نسخة معزولة (DATA_DIR مؤقت) ويتحقق من المسار الكامل.
 *   node backend/server/test/smoke.mjs
 */
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const SERVER = path.join(__dirname, '..', 'server.js');
const DK = 'test-signing-salt';
let pass = 0;
let failCount = 0;
const check = async (name, fn) => {
  try { await fn(); pass += 1; console.log(`  ✓ ${name}`); }
  catch (err) { failCount += 1; console.log(`  ✗ ${name}\n      ${err.message}`); }
};

function freePort() {
  return new Promise((resolve) => {
    const srv = net.createServer().listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function start(env) {
  const port = await freePort();
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kiyo-db-'));
  const child = spawn(process.execPath, [SERVER], {
    env: { ...process.env, PORT: String(port), DATA_DIR: dataDir, LOG_WARN: '0', ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('server did not start')), 8000);
    child.stdout.once('data', () => { clearTimeout(timer); resolve(); });
    child.stderr.once('data', (d) => { clearTimeout(timer); reject(new Error(String(d))); });
  });
  const base = `http://127.0.0.1:${port}`;
  return {
    base,
    stop: () => child.kill('SIGTERM'),
    get: async (p, headers = {}) => (await fetch(base + p, { headers })).json(),
    post: async (p, body = {}, headers = {}) => {
      const res = await fetch(base + p, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...headers },
        body: new URLSearchParams(body).toString(),
      });
      return { status: res.status, body: await res.json() };
    },
  };
}

const signSrc = (params, dk) => Object.keys(params).sort()
  .map((k) => `${k}=${String(params[k]).replace(/〈/g, '<').replace(/〉/g, '>')}`).join('') + dk;
const snOf = (params, dk) => crypto.createHash('md5').update(signSrc(params, dk), 'utf8').digest('hex').substring(7);

(async () => {
  const app = await start({});
  let ticket, uid;

  await check('domain/get يرجع مجموعات النطاقات', async () => {
    const r = await app.get('/domain/get?app=com.kiyo.mobile&psw=TFevqhJpQ&version=1');
    assert.equal(r.code, 0);
    assert.equal(r.data.domain.length, 3);
  });

  await check('acc/sms يرفض رقماً غير صالح', async () => {
    const { body } = await app.post('/acc/sms', { phone: 'abc' });
    assert.equal(body.code, 10001);
  });

  await check('acc/sms يقبل رقماً صالحاً', async () => {
    const { body } = await app.post('/acc/sms', { phone: '971501112223' });
    assert.equal(body.code, 0);
    assert.equal(body.data.sent, 1);
  });

  await check('تسجيل الدخول يصدر ticket وuid', async () => {
    const { body } = await app.post('/acc/phone/auth/login', { phone: '971-501112223', smsCode: '1234' });
    assert.equal(body.code, 0);
    assert.ok(body.data.access_token && body.data.access_token.length > 20);
    ticket = body.data.access_token;
    uid = body.data.uid;
  });

  await check('رمز تحقق خاطئ يُرفض', async () => {
    const { body } = await app.post('/acc/phone/auth/login', { phone: '971501112223', smsCode: '0000' });
    assert.equal(body.code, 10003);
  });

  await check('نفس الرقم يعيد نفس uid (لا تكرار)', async () => {
    const { body } = await app.post('/acc/phone/auth/login', { phone: '971501112223', smsCode: '1234' });
    assert.equal(body.data.uid, uid);
  });

  await check('user/v3/get يقرأ بالـticket وليس بالبارامتر وحده', async () => {
    const me = await app.get(`/user/v3/get?queryUid=${uid}&ticket=${ticket}`);
    assert.equal(me.code, 0);
    assert.equal(me.data.uid, uid);
    assert.ok(me.data.goldNum >= 0);
  });

  await check('قائمة الهدايا تطابق معرّفات أصول التطبيق', async () => {
    const r = await app.get('/gift/listV3');
    const ids = r.data.map((g) => g.giftId);
    assert.deepEqual(ids, [10, 66, 99, 188, 520, 1314]);
    assert.ok(r.data.every((g) => g.effect.endsWith('.svga')));
  });

  await check('إرسال هدية يخصم من الرصيد', async () => {
    const before = (await app.get(`/user/v3/get?queryUid=${uid}&ticket=${ticket}`)).data.goldNum;
    const { body } = await app.post('/gift/sendV4', { giftId: 66, num: 2, toUid: 9000, roomId: 5001, ticket });
    assert.equal(body.code, 0);
    assert.equal(body.data.total, 132);
    assert.equal(body.data.balance, before - 132);
  });

  await check('هدية تفوق الرصيد تُرفض', async () => {
    const { body } = await app.post('/gift/sendV4', { giftId: 1314, num: 99, toUid: 9000, ticket });
    assert.equal(body.code, 30002);
  });

  await check('القائمة السوداء: إضافة ثم قراءة ثم حذف', async () => {
    await app.post('/user/blacklist/add', { targetUid: 9001, ticket });
    let list = await app.get(`/user/blacklist/list?ticket=${ticket}`);
    assert.equal(list.data.total, 1);
    await app.post('/user/blacklist/del', { targetUid: 9001, ticket });
    list = await app.get(`/user/blacklist/list?ticket=${ticket}`);
    assert.equal(list.data.total, 0);
  });

  await check('الشاشة الرئيسية ترجع غرفاً حقيقية', async () => {
    const r = await app.get('/home/v4/videoRoom?pageNum=1&pageSize=3');
    assert.equal(r.data.list.length, 3);
    assert.ok(r.data.list.every((x) => x.roomId && x.title && x.cover));
  });

  await check('طلب المايك يشغل مقعداً وhangOut يحرره', async () => {
    const apply = await app.post('/room/connectMic/apply', { roomId: 5002, ticket });
    assert.equal(apply.body.code, 0);
    const seat = apply.body.data.seatIndex;
    assert.ok(seat >= 0);
    const members = await app.get('/im/java/fetchRoomMembers?roomId=5002');
    assert.ok(members.data.list.some((m) => m.uid === uid));
    await app.post('/room/connectMic/hangOut', { roomId: 5002, ticket });
    const after = await app.get('/im/java/fetchRoomMembers?roomId=5002');
    assert.ok(!after.data.list.some((m) => m.uid === uid));
  });

  await check('المسار المجهول يعطي 404', async () => {
    const { status } = await app.post('/definitely/not/here');
    assert.equal(status, 404);
  });

  await check('توكن LiveKit يُوقّع ويُتحقق (بدل Agora)', async () => {
    const lk = await start({ LIVEKIT_API_KEY: 'devkey', LIVEKIT_API_SECRET: 'devsecret-32chars-minimum-000000', LIVEKIT_URL: 'wss://lk.test' });
    try {
      const login = await lk.post('/acc/phone/auth/login', { phone: '971500007777', smsCode: '1234' });
      const ticket = login.body.data.access_token;
      const res = await lk.post('/rtc/token', { roomId: 5001, ticket });
      assert.equal(res.body.code, 0);
      assert.equal(res.body.data.engine, 'livekit');
      assert.equal(res.body.data.url, 'wss://lk.test');
      const { verifyToken } = require('../lib/livekit');
      const payload = verifyToken(res.body.data.token, 'devsecret-32chars-minimum-000000');
      assert.ok(payload, 'التوقيع غير صالح');
      assert.equal(payload.iss, 'devkey');
      assert.equal(payload.video.room, 'room:5001');
      assert.equal(payload.video.canPublish, true);
      assert.equal(verifyToken(res.body.data.token, 'another-secret'), null);
    } finally {
      lk.stop();
    }
  });

  await check('التغطية تعلن الأرقام بوضوح', async () => {
    const r = await app.get('/__admin/coverage');
    assert.equal(r.contractEndpoints, 351);
    assert.ok(r.implemented >= 60);
  });

  await check('توقيع صارم: sn صحيح يُقبل، والخاطئ يُرفض', async () => {
    const strict = await start({ SIGN_STRICT: '1', KIYO_DK: DK });
    try {
      const params = { phone: '971500009999', smsCode: '1234' };
      const t = String(Date.now());
      const okRes = await strict.post('/acc/phone/auth/login', params, { sn: snOf(params, DK), t });
      assert.equal(okRes.body.code, 0);
      const bad = await strict.post('/acc/phone/auth/login', params, { sn: 'deadbeef', t });
      assert.equal(bad.body.code, 401);
      const stale = await strict.post('/acc/phone/auth/login', params, { sn: snOf(params, DK), t: String(Date.now() - 3600e3) });
      assert.equal(stale.body.code, 401);
    } finally {
      strict.stop();
    }
  });

  app.stop();
  console.log(`\n${pass}/${pass + failCount} نجحت`);
  process.exit(failCount ? 1 : 0);
})();
