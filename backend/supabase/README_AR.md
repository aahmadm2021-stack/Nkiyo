# Supabase

## الطريق الأسرع (يعمل فوراً بلا تعديل كود)
1. أنشئ مشروع Supabase، ثم نفّذ `schema.sql` من SQL Editor.
2. شغّل الخادم بـ:
```bash
SUPABASE_URL=https://<ref>.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=<service-role-key> \
STORE=supabase node backend/server/server.js
```
الخادم يحمّل الحالة من جدول `kiyo_state` (JSONB) ويكتبها كل ثانيتين.
مناسب لمثيل واحد. للتوسع الأفقي استخدم الجداول المُطبَّعة واستعلامات SQL مباشرة.

## الطريق الكامل (جداول مُطبَّعة)
`schema.sql` ينشئ users / sessions / wallets / rooms / room_seats / gifts / follows /
blacklist / messages + سياسات RLS + bucket للأصول.
ربطها بالمعالجات يحتاج تحويل `store.js` إلى طبقة SQL (كل الدوال موثّقة في `lib/store.js`).

## الدردشة عبر Realtime
```
channel = supabase.channel('room:' + roomId)
channel.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'room_id=eq.' + roomId },
           payload => showMessage(payload.new))
channel.subscribe()
```
يستبدل `wss://im.kiyolive.com/` في التطبيق الأصلي.
