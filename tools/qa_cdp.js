#!/usr/bin/env node
/*
 * يشغّل حزام التحقّق (qa.js) في Chromium حقيقي عبر CDP وينتظر انتهاء الفحص.
 * الاستخدام: node tools/qa_cdp.js [url] [timeout-seconds]
 */
const { spawn } = require('node:child_process');
const { setTimeout: sleep } = require('node:timers/promises');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const url = process.argv[2] || 'http://127.0.0.1:12000/?autoqa=1#/qa';
const deadline = Date.now() + Number(process.argv[3] || 900) * 1000;
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-'));

const chrome = spawn('chromium', [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--remote-debugging-port=9333', `--user-data-dir=${prof}`,
  '--window-size=428,862', 'about:blank'
], { stdio: 'ignore' });

const j = async (p) => (await fetch(`http://127.0.0.1:9333${p}`)).json();

async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await j('/json/list');
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(500);
  }
  throw new Error('تعذّر الاتصال بـChromium');
}

(async () => {
  const ws = new WebSocket(await connect());
  let id = 0;
  const waiting = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && waiting.has(msg.id)) waiting.get(msg.id)(msg);
  });
  await new Promise((r) => ws.addEventListener('open', r));
  const send = (method, params = {}) => new Promise((resolve) => {
    const mid = ++id;
    waiting.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  const evaluate = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    return r.result?.result?.value;
  };

  await send('Page.enable');
  await send('Page.navigate', { url });

  let last = '';
  while (Date.now() < deadline) {
    await sleep(4000);
    const state = await evaluate(`(() => {
      const c = document.querySelector('[data-count]');
      const done = c && c.textContent.includes('سليمة');
      return { count: c ? c.textContent : '', done: !!done };
    })()`);
    if (state && state.count && state.count !== last) {
      last = state.count;
      console.error('…', state.count);
    }
    if (state && state.done) {
      const rows = await evaluate(`[...document.querySelectorAll('.xi-row')].slice(0,14).map(e=>e.textContent.trim())`);
      const bad = await evaluate(`[...document.querySelectorAll('[data-open]')].slice(0,15).map(e=>e.textContent.trim())`);
      const full = await evaluate(`window.__qa || null`);
      const outFile = process.env.QA_OUT;
      if (outFile && full) fs.writeFileSync(outFile, JSON.stringify(full, null, 0));
      console.log(JSON.stringify({ summary: rows, worst: bad }, null, 2));
      break;
    }
  }
  ws.close();
  chrome.kill();
  try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
})();
