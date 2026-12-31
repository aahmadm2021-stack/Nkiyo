#!/usr/bin/env node
/*
 * يفتح صفحة في Chromium حقيقي عبر CDP وينفّذ تعبير JS بعد الاستقرار ويطبع النتيجة.
 * الاستخدام: node tools/eval_cdp.js <url> '<js expression>'
 */
const { spawn } = require('node:child_process');
const { setTimeout: sleep } = require('node:timers/promises');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const url = process.argv[2];
const expr = process.argv[3] || 'document.body.innerText.slice(0,200)';
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'eval-'));

const chrome = spawn('chromium', [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--remote-debugging-port=9334', `--user-data-dir=${prof}`,
  '--window-size=428,862', 'about:blank'
], { stdio: 'ignore' });

const j = async (p) => (await fetch(`http://127.0.0.1:9334${p}`)).json();

(async () => {
  let wsUrl = null;
  for (let i = 0; i < 60 && !wsUrl; i++) {
    try {
      const page = (await j('/json/list')).find((t) => t.type === 'page');
      if (page) wsUrl = page.webSocketDebuggerUrl;
    } catch {}
    if (!wsUrl) await sleep(500);
  }
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0;
  const waiting = new Map();
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (waiting.has(m.id)) waiting.get(m.id)(m);
  });
  const send = (method, params = {}) => new Promise((res) => {
    const i = ++id;
    waiting.set(i, res);
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  await send('Page.enable');
  await send('Page.navigate', { url });
  await sleep(4000);
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (process.env.SHOT) {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(process.env.SHOT, Buffer.from(shot.result.data, 'base64'));
  }
  const out = r.result?.result?.value;
  console.log(typeof out === 'string' ? out : JSON.stringify(out, null, 2));
  ws.close();
  chrome.kill();
  try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
})();
