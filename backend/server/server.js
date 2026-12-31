'use strict';
/**
 * خادم Kiyo البديل — بلا اعتماديات، يخدم عقد 1.2.8.2 المستخرج من APK.
 *   node backend/server/server.js            # PORT=12000 افتراضياً
 *   SIGN_STRICT=1 KIYO_DK=... node server.js # تحقّق توقيع صارم
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { dispatch, implementedPaths } = require('./lib/handlers');
const { verify, hasKeys, STRICT } = require('./lib/sign');
const { seed } = require('./seed');
const store = require('./lib/store');

const ROOT = path.resolve(__dirname, '..', '..');
const PORT = Number(process.env.PORT || 12000);
const ASSETS = process.env.ASSETS_DIR || path.join(ROOT, 'android', 'apktool', 'assets');
const ENDPOINTS = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, 'backend', 'endpoints.json'), 'utf8')).endpoints;
  } catch {
    return [];
  }
})();

const known = new Set(ENDPOINTS.map((e) => e.path.split('?')[0]));
const stats = { requests: 0, implemented: 0, fallback: 0, rejected: 0 };

seed({ force: process.env.SEED_FORCE !== '0' });

const MIME = {
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.svga': 'application/octet-stream', '.mp4': 'video/mp4', '.json': 'application/json',
  '.ttf': 'font/ttf', '.mp3': 'audio/mpeg', '.gif': 'image/gif', '.html': 'text/html; charset=utf-8',
};

function json(res, status, body) {
  const buf = Buffer.from(JSON.stringify(body));
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': buf.length,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Cache-Control': 'no-store',
  });
  res.end(buf);
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > 20 * 1024 * 1024) return req.destroy();
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', () => resolve(''));
  });
}

function parseParams(raw, contentType) {
  if (!raw) return {};
  if ((contentType || '').includes('json') || raw.trim().startsWith('{')) {
    try { return JSON.parse(raw); } catch { return {}; }
  }
  return Object.fromEntries(new URLSearchParams(raw));
}

function coverSvg(seedText) {
  let h = 0;
  for (const ch of String(seedText)) h = (h * 31 + ch.charCodeAt(0)) % 360;
  const c1 = `hsl(${h},72%,58%)`;
  const c2 = `hsl(${(h + 48) % 360},70%,38%)`;
  const letter = String(seedText).slice(-1);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
<rect width="480" height="480" fill="url(#g)"/>
<circle cx="360" cy="120" r="150" fill="rgba(255,255,255,.14)"/>
<circle cx="120" cy="400" r="110" fill="rgba(0,0,0,.12)"/>
<text x="50%" y="56%" text-anchor="middle" font-family="system-ui" font-size="150" fill="rgba(255,255,255,.85)">${letter}</text></svg>`;
}

function serveStatic(req, res, urlPath) {
  const rel = decodeURIComponent(urlPath.replace(/^\/res\//, ''));
  const full = path.normalize(path.join(ASSETS, rel));
  if (!full.startsWith(ASSETS)) return json(res, 403, { code: 403, message: 'forbidden' });
  fs.stat(full, (err, st) => {
    if (err || !st.isFile()) {
      // أصول بديلة مولّدة حتى لا تنكسر الصور في الشجرة
      if (/\.(png|webp|jpg)$/i.test(rel)) {
        res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Access-Control-Allow-Origin': '*' });
        return res.end(coverSvg(path.basename(rel)));
      }
      return json(res, 404, { code: 404, message: 'asset not found' });
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream',
      'Content-Length': st.size,
      'Cache-Control': 'public, max-age=86400',
      'Access-Control-Allow-Origin': '*',
    });
    fs.createReadStream(full).pipe(res);
  });
}

function sessionFrom(ctx) {
  const ticket = ctx.headers['ticket'] || ctx.params.ticket || ctx.params.token || '';
  return { ticket, sess: store.session(ticket) };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const apiPath = url.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' });
    return res.end();
  }

  if (apiPath.startsWith('/res/')) return serveStatic(req, res, apiPath);
  if (apiPath.startsWith('/cover/')) {
    res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Access-Control-Allow-Origin': '*' });
    return res.end(coverSvg(path.basename(apiPath).replace(/\.svg$/, '')));
  }

  if (apiPath === '/domain/get') {
    return json(res, 200, {
      code: 0,
      message: 'ok',
      data: {
        domain: [
          [process.env.API_URL || `http://${req.headers.host}`],
          [process.env.RES_URL || `http://${req.headers.host}/res`],
          [process.env.IM_URL || 'wss://im.kiyolive.com/'],
        ],
      },
    });
  }

  if (apiPath === '/__admin/coverage') {
    return json(res, 200, {
      contractEndpoints: ENDPOINTS.length,
      implemented: implementedPaths.length,
      servedByGenericFallback: ENDPOINTS.length - implementedPaths.length,
      stats,
      signature: { strict: STRICT, keysConfigured: hasKeys, keysFrom: 'KIYO_AK / KIYO_AK_IV / KIYO_DK' },
      endpointsImplemented: implementedPaths.sort(),
    });
  }
  if (apiPath === '/__admin/reset') {
    store.reset();
    seed({ force: true });
    return json(res, 200, { code: 0, message: 'reset', data: null });
  }

  stats.requests += 1;
  const raw = await readBody(req);
  const query = Object.fromEntries(url.searchParams.entries());
  const body = parseParams(raw, req.headers['content-type']);
  const params = { ...query, ...body };

  const { ticket, sess } = sessionFrom({ headers: req.headers, params });
  const ctx = {
    path: apiPath,
    method: req.method,
    params,
    headers: req.headers,
    uid: sess ? sess.uid : Number(params.uid || 0),
    ticket,
  };

  const verdict = verify({ t: req.headers.t, sn: req.headers.sn, params });
  if (!verdict.ok) {
    stats.rejected += 1;
    return json(res, 200, { code: 401, message: `توقيع مرفوض: ${verdict.reason}` });
  }

  const isKnown = known.has(apiPath);
  const out = dispatch(ctx) || { code: 0, message: 'ok', data: null };
  if (out.code === 0) {
    if (implementedPaths.includes(apiPath)) stats.implemented += 1; else stats.fallback += 1;
  }
  if (!isKnown && !implementedPaths.includes(apiPath)) {
    return json(res, 404, { code: 404, message: `مسار غير معروف: ${apiPath}`, data: null });
  }
  if (verdict.warn && process.env.LOG_WARN !== '0' && stats.requests % 25 === 0) {
    console.log(`[warn] ${apiPath} بدون توقيع (t/sn) — مقبول لأن SIGN_STRICT=0`);
  }
  return json(res, 200, out);
});

// قابل للاستيراد: Vercel/Express يستخدمون listener مباشرة بلا listen
module.exports = { listener: server.listeners('request')[0], server, store };

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Kiyo backend on :${PORT} | contract=${ENDPOINTS.length} endpoints | implemented=${implementedPaths.length} | strictSign=${STRICT}`);
  });
  process.on('SIGINT', () => { store.save(true); process.exit(0); });
  process.on('SIGTERM', () => { store.save(true); process.exit(0); });
}
