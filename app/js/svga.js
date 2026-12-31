/*
 * مشغّل SVGA الأصلي (opensource-svga/svgaplayerweb 2.x) — نفس المكتبة التي
 * يستخدمها التطبيق على Android عبر com.opensource.svgaplayer.
 * الملفات تأتي كما هي من assets/ داخل الـAPK (بروتوبوف 2.1.0 + zlib)،
 * والمشغّل يفكّها بنفسه (inflate + protobuf).
 */

const CACHE = new Map();      // url → SVGAVideoEntity
const PENDING = new Map();    // url → Promise
const LIVE = new Set();       // مضيفات تعمل الآن
let parser = null;

const ready = () => typeof window !== 'undefined' && !!window.SVGA && !!window.SVGA.Player;

function getParser() {
  if (!parser) parser = new window.SVGA.Parser();
  return parser;
}

/** يحمّل ملف .svga ويفكّه مرة واحدة ثم يعيده من الذاكرة. */
export function loadSVGA(url) {
  if (CACHE.has(url)) return Promise.resolve(CACHE.get(url));
  if (PENDING.has(url)) return PENDING.get(url);
  const p = new Promise((resolve, reject) => {
    if (!ready()) { reject(new Error('SVGA player missing')); return; }
    getParser().load(url, (item) => { CACHE.set(url, item); PENDING.delete(url); resolve(item); },
      (err) => { PENDING.delete(url); reject(err || new Error('svga load failed: ' + url)); });
  });
  PENDING.set(url, p);
  return p;
}

function sizeCanvas(host, canvas) {
  const dpr = window.devicePixelRatio || 1;
  const w = host.clientWidth || host.offsetWidth || 0;
  const h = host.clientHeight || host.offsetHeight || 0;
  if (!w || !h) return false;
  const cw = Math.round(w * dpr);
  const ch = Math.round(h * dpr);
  if (canvas.width !== cw) canvas.width = cw;
  if (canvas.height !== ch) canvas.height = ch;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  return true;
}

/**
 * يشغّل رسماً على مضيف (div). يعيد كائن التحكم أو null.
 * opts: { loop = 0 (بلا نهاية), auto = true, mode = 'AspectFit' }
 */
export function playSVGA(host, url, opts = {}) {
  if (!host || !url) return null;
  if (host._svga) return host._svga;
  const canvas = document.createElement('canvas');
  canvas.className = 'x-svga-canvas';
  host.textContent = '';
  host.appendChild(canvas);
  host.classList.add('x-svga');

  const ctrl = { url, player: null, destroyed: false, canvas, host };
  host._svga = ctrl;
  LIVE.add(host);

  /* التحميل يبدأ فوراً، والتشغيل ينتظر أن يصبح للمضيف حجم (0dp داخل حاوية لم تُحلّ بعد) */
  let tries = 0;
  const start = () => {
    if (ctrl.destroyed || ctrl.player || !ctrl.item) return;
    if (!sizeCanvas(host, canvas)) {
      if (tries++ < 240) requestAnimationFrame(start);
      return;
    }
    const player = new window.SVGA.Player(canvas);
    player.loops = opts.loop ?? 0;
    player.clearsAfterStop = false;
    player.fillMode = 'Forward';
    player.contentMode = opts.mode || 'AspectFit';
    player.setVideoItem(ctrl.item);
    player.startAnimation();
    ctrl.player = player;
  };

  loadSVGA(url).then((item) => {
    if (ctrl.destroyed) return;
    ctrl.item = item;
    start();
  }).catch(() => {
    host.classList.add('x-svga-failed');
    host.classList.remove('x-svga');
  });

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      if (ctrl.destroyed) return;
      sizeCanvas(host, canvas);
      if (ctrl.player && ctrl.player._resize) ctrl.player._resize();
      else if (ctrl.item) start();
    });
    ro.observe(host);
    ctrl.ro = ro;
  }
  return ctrl;
}

export function stopSVGA(host) {
  const ctrl = host && host._svga;
  if (!ctrl) return;
  ctrl.destroyed = true;
  ctrl.ro && ctrl.ro.disconnect();
  try { ctrl.player && ctrl.player.stopAnimation(); } catch (e) { /* تجاهل */ }
  try { ctrl.player && ctrl.player.clear(); } catch (e) { /* تجاهل */ }
  delete host._svga;
  LIVE.delete(host);
}

/** يشغّل كل مضيف فيه data-svga-src داخل نطاق (بعد التركيب أو إعادة الحلّ). */
export function mountSVGA(scope) {
  if (!scope) return 0;
  let n = 0;
  scope.querySelectorAll('[data-svga-src]').forEach((host) => {
    if (host._svga) return;
    playSVGA(host, host.dataset.svgaSrc, {
      loop: Number(host.dataset.svgaLoop || 0),
      auto: host.dataset.svgaAuto !== 'false',
      mode: host.dataset.svgaMode || 'AspectFit'
    });
    n++;
  });
  return n;
}

/** يوقف كل الرسوم التي بدأت داخل نطاق (عند مغادرة الشاشة). */
export function stopSVGAIn(scope) {
  if (!scope) return;
  scope.querySelectorAll('[data-svga-src]').forEach(stopSVGA);
  if (scope._svga) stopSVGA(scope);
}

export function svgaReady() { return ready(); }
