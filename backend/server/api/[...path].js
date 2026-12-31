'use strict';
/**
 * دالة Vercel: كل مسار يصل هنا ويُوجَّه بنفس منطق backend/server/server.js
 * إعداد Vercel: Root Directory = backend/server  (فلا تُرفع شجرة android الكبيرة)
 */
const { listener } = require('../server.js');

module.exports = (req, res) => {
  const parts = req.query.path;
  const path = '/' + (Array.isArray(parts) ? parts.join('/') : parts || '');
  const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  req.url = path + qs;
  return listener(req, res);
};
