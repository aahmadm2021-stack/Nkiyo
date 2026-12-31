'use strict';
/**
 * استمراريّة Supabase لمخزن JSON: تحميل من جدول kiyo_state عند الإقلاع ثم كتابة مؤجّلة.
 * يُفعّل بـ STORE=supabase (لا يغيّر شيئاً في المعالجات).
 * ملاحظة: نمط "كتابة خلفية" مناسب لمثيل واحد؛ للتوسع استخدم الجداول المُطبَّعة في supabase/schema.sql.
 */
const URL_BASE = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const ROW_ID = process.env.STATE_ROW || 'main';

function headers(extra = {}) {
  return {
    apikey: KEY,
    Authorization: `Bearer ${KEY}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

async function pull() {
  const res = await fetch(`${URL_BASE}/rest/v1/kiyo_state?id=eq.${ROW_ID}&select=data`, { headers: headers() });
  if (!res.ok) throw new Error(`supabase pull ${res.status}: ${await res.text()}`);
  const rows = await res.json();
  return rows.length ? rows[0].data : null;
}

async function push(data) {
  const res = await fetch(`${URL_BASE}/rest/v1/kiyo_state?on_conflict=id`, {
    method: 'POST',
    headers: headers({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
    body: JSON.stringify([{ id: ROW_ID, data, updated_at: new Date().toISOString() }]),
  });
  if (!res.ok) throw new Error(`supabase push ${res.status}: ${await res.text()}`);
}

module.exports = function attach(store) {
  store.ready = (async () => {
    try {
      const data = await pull();
      if (data) store.hydrate(data);
      else await push(store.snapshot());
      console.log('[supabase] تم التحميل من kiyo_state');
    } catch (e) {
      console.error('[supabase] فشل التحميل، سيُستخدم المخزن المحلي:', e.message);
    }
    let last = '';
    setInterval(async () => {
      const snap = store.snapshot();
      const json = JSON.stringify(snap);
      if (json === last) return;
      try {
        await push(snap);
        last = json;
      } catch (e) {
        console.error('[supabase] فشل الكتابة:', e.message);
      }
    }, 2000).unref();
  })();
};
