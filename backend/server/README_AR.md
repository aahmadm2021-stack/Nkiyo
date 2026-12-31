# خادم Kiyo البديل (Node 18+، صفر اعتماديات)

خادم يعمل فعلياً على عقد التطبيق الأصلي `com.kiyo.mobile 1.2.8.2` المستخرج من الـAPK.
الهدف: أن يكون لديك خادم تستطيع توجيه تطبيقك إليه **قبل** إغلاق الخادم القديم.

```bash
node backend/server/server.js          # http://localhost:12000
npm test --prefix backend/server       # 16 اختباراً تشغيلياً
```

## ما ينفّذه فعلياً الآن

| المجموعة | النقاط | الحالة |
|---|---|---|
| إقلاع العميل | `/client/init`, `/client/configure`, `/client/configureAfterLogin`, `/client/country`, `/client/get/loginindexconf` | ✅ كامل |
| الدخول | `/acc/sms`, `/acc/phone/auth/login`, `/acc/phone/login`, `/acc/auth/check/login`, `/acc/third/login`, `/acc/logout` | ✅ كامل (رمز ثابت `1234` أو `SMS_FIXED_CODE`) |
| المستخدم | `/user/v3/get`, `/user/v7/get`, `/user/update`, `/user/isBindPhone`, `/user/getQNToken`, `/user/blacklist/{add,del,list}` | ✅ كامل |
| الرئيسية | `/home/v4/videoRoom`, `/home/tagVideoRoom`, `/home/country/videoRoom`, `/home/room/tag/list`, `/home/basicInfo`, `/home/getRank`, `/home/get/continents` | ✅ كامل |
| الهدايا | `/gift/listV3`, `/gift/sendV3`, `/gift/sendV4`, `/gift/inHallOfFame`, `/gift/listMystic` | ✅ كامل (خصم رصيد + فشل عند عدم الكفاية) |
| العلاقات | `/fans/*` (قوائم، متابعة، إعجاب) | ✅ |
| الغرفة/المايك | `/room/connectMic/*`, `/multiple/room/mic/*`, `/roomMode/info`, `/roomMode/musicList`, `/room/bg/list` | ✅ (مقاعد حقيقية تُشغل وتُحرر) |
| IM | `/im/java/fetchRoomMembers*`, `fetchRoomManagers`, `fetchRoomBlackList`, `fetchChatRoomMuteList`, `markChatRoom*`, `retractMessage`, `barrage/send` | ✅ (قوائم من حالة الغرفة) |
| الإشراف | `/official/app/*` | ✅ |
| الصوت/الفيديو | `/rtc/token` (و`/agora/token` كاسم بديل) — JWT LiveKit HS256 موقّع من الخادم | ✅ |
| **الباقي (287 نقطة)** | رد عام صحيح الشكل (`{code:0,message:"ok",data:...}`) بحسب نوع المسار | ⚠️ عام — يُستبدل تدريجياً |

الأرقام الحيّة: `GET /__admin/coverage` ترجع عدد المنفَّذ والعام وعدّاد الطلبات وحالة التوقيع.

## نقاط النهاية الإدارية

| المسار | الوظيفة |
|---|---|
| `GET /__admin/coverage` | تغطية العقد + الإحصاءات |
| `GET /__admin/reset` | تصفير قاعدة البيانات وإعادة الزرع |
| `GET /domain/get?app=&psw=&version=` | خدمة النطاقات التي يسألها التطبيق عند الإقلاع |

## التوقيع (مطابق لـParamsInterceptor)

- يعمل دائماً بالتحقق اللين: يقبل الطلب حتى لو غاب `t`/`sn`، مع تسجيل تحذير.
- للتحقق الصارم:
```bash
SIGN_STRICT=1 KIYO_DK='سرّك' node server.js
```
يرفض `sn` الخاطئ و`t` الأقدم من 5 دقائق، ويعيد `{code:401}`.
- مفاتيح AES (`KIYO_AK`, `KIYO_AK_IV`) اختيارية: عند ضبطها و`ED_WRAP=1` يغلّف الخادم الردود
  داخل `ed` تماماً كما يفعل خادم كيو الأصلي.
- قيم المفاتيح الأصلية تأتي من `libkiyoandroid.so` (غير موجود في نسختنا) — راجع
  `backend/CRYPTO_AND_SIGNING.md`. في نسختك الخاصة: اختر مفاتيحك وحدِّث العميل.

```js
// الطريقة نفسها في lib/sign.js — تحقق أن تنفيذك يطابق:
sn = md5( concat(sorted(k=v) with 〈〉→<>) + dk ).substring(7)
```

## البيانات والأصول

- `data/db.json` = المخزن (مستثنى من git). يُنشأ تلقائياً من `seed.js`.
- معرّفات الهدايا **حقيقية** مأخوذة من `assets/giftCount/*.svga` (10, 66, 99, 188, 520, 1314)،
  وتأثيراتها تُخدم من نفس المسار `/res/giftCount/<id>.svga`.
- `/res/*` يخدم أصول الـAPK المفكوكة مباشرة من `android/apktool/assets/`؛ وأي صورة غير موجودة
  تُولَّد كـSVG بديل حتى لا تظهر الصور مكسورة.
- `/cover/*.svg` أغلفة مولّدة بالألوان لبطاقات الغرف.

## التشغيل على خادم حقيقي

```bash
PORT=443 API_URL=https://api.yourdomain.com RES_URL=https://api.yourdomain.com/res \
IM_URL=wss://im.yourdomain.com/ SIGN_STRICT=1 KIYO_DK='...' \
node server.js
```
ثم وجّه التطبيق: إما خدمة `/domain/get` أعلاه، أو غيّر `UriConfig` في نسختك.

## ما لا يشمله (مقصود)

- WebSocket دردشة حقيقي (بروتوكول NetEase Yunxin): `/im/*` هنا REST فقط.
- Agora token issuance: `/client/init` يرجع مُعرِّفاً محلياً؛ أضف توليد token لاحقاً.
- الدفع داخل التطبيق (Google Play Billing): النقاط موجودة في العقد لكنها بالرد العام.
- رفع الملفات: `/photo/upload` يحتاج تخزيناً (S3/MinIO) — غير منفّذ.

## الاختبارات

```
✓ domain/get يرجع مجموعات النطاقات
✓ acc/sms يرفض رقماً غير صالح
✓ acc/sms يقبل رقماً صالحاً
✓ تسجيل الدخول يصدر ticket وuid
✓ رمز تحقق خاطئ يُرفض
✓ نفس الرقم يعيد نفس uid (لا تكرار)
✓ user/v3/get يقرأ بالـticket وليس بالبارامتر وحده
✓ قائمة الهدايا تطابق معرّفات أصول التطبيق
✓ إرسال هدية يخصم من الرصيد
✓ هدية تفوق الرصيد تُرفض
✓ القائمة السوداء: إضافة ثم قراءة ثم حذف
✓ الشاشة الرئيسية ترجع غرفاً حقيقية
✓ طلب المايك يشغل مقعداً وhangOut يحرره
✓ المسار المجهول يعطي 404
✓ التغطية تعلن الأرقام بوضوح
✓ توقيع صارم: sn صحيح يُقبل، والخاطئ يُرفض
16/16 نجحت
```
