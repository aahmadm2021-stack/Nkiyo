'use strict';
/**
 * محاكاة توقيع العميل كما في ParamsInterceptor:
 *   ed = Base64(AES/CBC/PKCS5(src, ak, akIv))     ← يُرسل في الجسم/الرابط
 *   t  = زمن بالمللي (هيدر)
 *   sn = MD5(بارامترات مرتّبة "k=v" مع 〈〉→<>  + dk).substring(7)   ← هيدر
 * المفاتيح تأتي من libkiyoandroid.so (غير موجود في نسختنا) لذا تُقرأ من البيئة.
 */
const crypto = require('crypto');

const AK = process.env.KIYO_AK || '';
const AK_IV = process.env.KIYO_AK_IV || '';
const DK = process.env.KIYO_DK || '';
const STRICT = process.env.SIGN_STRICT === '1';
const MAX_SKEW_MS = 5 * 60 * 1000;

const ciperFor = (key) => {
  const bits = key.length * 8;
  if (![128, 192, 256].includes(bits)) return null;
  return `aes-${bits}-cbc`;
};

function aes(mode, payload, key, iv, encrypt) {
  const alg = ciperFor(key);
  if (!alg || iv.length !== 16) throw new Error('bad key/iv');
  const c = encrypt ? crypto.createCipheriv(alg, Buffer.from(key), Buffer.from(iv))
    : crypto.createDecipheriv(alg, Buffer.from(key), Buffer.from(iv));
  return Buffer.concat([c.update(payload), c.final()]);
}

const encryptEd = (src) => (AK && AK_IV ? aes('enc', Buffer.from(src, 'utf8'), AK, AK_IV, true).toString('base64') : null);
const decryptEd = (b64) => (AK && AK_IV ? aes('dec', Buffer.from(b64, 'base64'), AK, AK_IV, false).toString('utf8') : null);

const normalizeValue = (v) => String(v).replace(/〈/g, '<').replace(/〉/g, '>');

function signOf(params, dk) {
  const src = Object.keys(params)
    .sort()
    .map((k) => `${k}=${normalizeValue(params[k] ?? '')}`)
    .join('');
  return crypto.createHash('md5').update(src + dk, 'utf8').digest('hex').substring(7);
}

/**
 * @returns {{ok:boolean, reason?:string, warn?:boolean}}
 */
function verify({ t, sn, params }) {
  if (!t && !sn) return STRICT ? { ok: false, reason: 'missing t/sn' } : { ok: true, warn: true };
  if (t) {
    const skew = Math.abs(Date.now() - Number(t));
    if (!Number.isFinite(skew) || skew > MAX_SKEW_MS) return { ok: false, reason: 'stale t' };
  }
  if (!DK) return { ok: true, warn: true };
  if (!sn) return { ok: false, reason: 'missing sn' };
  const expected = signOf(params, DK);
  return expected === sn ? { ok: true } : { ok: false, reason: 'bad sn' };
}

module.exports = { verify, signOf, encryptEd, decryptEd, STRICT, hasKeys: Boolean(DK) };
