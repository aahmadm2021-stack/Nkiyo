import { initNav, go, routes } from './nav.js';
import vip from './screens/vip.js';
import xmlview from './screens/xmlview.js';
import xmlindex from './screens/xmlindex.js';
import qa from './screens/qa.js';
import live from './screens/live.js';

Object.assign(routes, { vip, x: xmlview, xml: xmlindex, qa, live });

/* شاشات الجزء الثاني تُعرض من تخطيطات XML الحقيقية عبر live.js */
for (const name of ['splash', 'login', 'home', 'discover', 'messages', 'me', 'room', 'profile', 'wallet', 'settings']) {
  routes[name] = live;
}

if (new URLSearchParams(location.search).get('debug') === '1') document.body.dataset.debug = '1';

initNav(document.getElementById('app'));

/* الرابط المباشر: #/room/5001 أو #/me */
const LIVE = new Set(['splash', 'login', 'home', 'discover', 'messages', 'me', 'room', 'profile', 'wallet', 'settings']);

const paramsFor = (name, arg) => {
  if (LIVE.has(name)) return { screen: name, id: arg, uid: Number(arg) };
  if (name === 'room') return { id: arg };
  if (name === 'profile') return { uid: Number(arg) };
  if (name === 'x') return { name: arg };
  return {};
};

const hash = location.hash.replace(/^#\/?/, '');
const [name, arg] = hash.split('/');
if (name && routes[name]) {
  go(name, paramsFor(name, arg));
} else {
  /* الجذر بلا مسار: شاشة البداية، بنفس وسائط المسار كي تجد مواصفتها */
  go('splash', paramsFor('splash'));
}

window.addEventListener('hashchange', () => {
  const h = location.hash.replace(/^#\/?/, '');
  const [n, a] = h.split('/');
  if (n && routes[n]) go(n, paramsFor(n, a));
});
