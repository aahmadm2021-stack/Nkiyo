'use strict';
/** توكن LiveKit (JWT HS256) بلا اعتماديات — يُوقّع بمفتاح الخادم فقط */
const crypto = require('crypto');

const b64url = (buf) => Buffer.from(buf).toString('base64')
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

function createToken({ apiKey, apiSecret, identity, name, room, ttlSeconds = 6 * 3600, metadata }) {
  if (!apiKey || !apiSecret) throw new Error('LIVEKIT_API_KEY / LIVEKIT_API_SECRET غير مضبوطين');
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    iss: apiKey,
    sub: String(identity),
    name: name || String(identity),
    nbf: now - 10,
    exp: now + ttlSeconds,
    video: {
      room: room ? String(room) : undefined,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    },
    metadata: metadata || undefined,
  };
  const head = b64url(JSON.stringify(header));
  const body = b64url(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', apiSecret).update(`${head}.${body}`).digest();
  return `${head}.${body}.${b64url(sig)}`;
}

function verifyToken(token, apiSecret) {
  const [head, body, sig] = String(token).split('.');
  if (!head || !body || !sig) return null;
  const expected = b64url(crypto.createHmac('sha256', apiSecret).update(`${head}.${body}`).digest());
  if (expected !== sig) return null;
  return JSON.parse(Buffer.from(body.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
}

module.exports = { createToken, verifyToken };
