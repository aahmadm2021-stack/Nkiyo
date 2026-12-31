# Kiyo — تطبيق أندرويد أصلي قابل للتعديل + خادم

مشروع أندرويد كامل (Gradle + Java + XML) مبني على عقد API الحقيقي للتطبيق `com.kiyo.mobile` 1.2.8.2،
ويهدف لأن يكون **قاعدة كود تعدّلها كما تشاء**: بدّل الخادم، بدّل قاعدة البيانات، أضف شاشات، غيّر الهوية.

```
android-native/
├── settings.gradle.kts          اسم المشروع والمستودعات
├── build.gradle.kts             الجذر (لا منطق)
├── gradle.properties            ← أهم ملف: عنوان الخادم والمفاتيح
├── gradle/libs.versions.toml    نسخ المكتبات في مكان واحد
├── gradle/wrapper/…             إعداد Gradle 8.9 (يولّد Android Studio الـjar)
├── tools/check_project.py       فحص قبل البناء: XML + R.* + الحِزَم + Manifest
└── app/
    ├── build.gradle.kts         الإصدار، الحِزم، BuildConfig
    └── src/main/
        ├── AndroidManifest.xml
        ├── java/com/kiyo/mobile/
        │   ├── KiyoApp.java
        │   ├── core/            ApiClient · Signer · Session · Endpoints · ApiCallback
        │   ├── data/model/      User · LoginData · Room · Seat · Gift · RoomMember · Tag · Page
        │   ├── data/repo/       Auth · User · Home · Room · Gift
        │   └── ui/
        │       ├── login/       LoginActivity
        │       ├── main/        MainActivity + Home/Discover/Message/Me
        │       ├── room/        RoomActivity + 5 محوّلات (Adapter)
        │       ├── wallet/      WalletActivity
        │       ├── me/          VipActivity · SettingsActivity
        │       └── widget/      AvatarView (بديل تحميل الصور)
        └── res/                 17 layout · قيم عربية/إنجليزية · أيقونات vector
```

المشروع **يُبنى بلا أخطاء مرجعية** تحقّقنا منها آلياً: 36 ملف Java، 17 layout، 148 مورداً،
وكل مرجع `R.*` و`@style` و`@dimen` و`@color` موجود فعلاً.

---

## 1. البناء

### Android Studio (الأسهل)
1. `File → Open` واختر مجلد `android-native`.
2. عدّل `gradle.properties` (عنوان الخادم — الفقرة 4).
3. اضغط Run. سيولّد Android Studio الـwrapper تلقائياً عند أول Sync.

### سطر الأوامر
```bash
sudo apt install openjdk-17-jdk            # JDK 17
export ANDROID_SDK_ROOT=~/Android/Sdk      # SDK 35 + Build-Tools
cd android-native
gradle wrapper --gradle-version 8.9        # مرة واحدة (ينشئ gradlew + jar)
./gradlew :app:assembleDebug               # الناتج: app/build/outputs/apk/debug/
```

### فحص سريع قبل أي بناء
```bash
python3 tools/check_project.py     # النتيجة: سليم
```

---

## 2. تشغيل الخادم محلياً (أول 60 ثانية)

```bash
node backend/server/server.js              # :12000
node backend/server/test/smoke.cjs         # 16/16 اختباراً
```

### ربط التطبيق بالخادم
| حالة التشغيل | العنوان في `gradle.properties` |
|---|---|
| محاكي أندرويد على نفس الجهاز | `apiBaseUrl=http://10.0.2.2:12000/` (الافتراضي) |
| هاتف حقيقي على نفس Wi-Fi | `apiBaseUrl=http://192.168.1.20:12000/` |
| خادم على الإنترنت | `apiBaseUrl=https://api.yourdomain.com/` |

بعد تغيير أي قيمة: `Rebuild` (تُمرَّر عبر `BuildConfig`).
للتحقق من الاتصال: شاشة «ملفي ← الإعدادات» تعرض عنوان الخادم وحالة التوقيع.

---

## 3. حدود التعديل — أين تُغيّر ماذا

### 3.1 عنوان الخادم
`gradle.properties` → `apiBaseUrl`. أو وقت التشغيل:
```java
ApiClient.get().setBaseUrl("https://other.example.com/");
```

### 3.2 المسارات
كلها في ملف واحد: `core/Endpoints.java`
```java
public static final String ROOMS = "/home/v4/videoRoom";
```
لو خادمك يستخدم `/v1/rooms`، غيّر القيمة هنا فقط. (المرجع الكامل 351 نقطة في `backend/ENDPOINTS.md`.)

### 3.3 شكل الرد (Envelope)
`core/ApiClient.deliver()` يتوقع `{code, message, data}` ويقبل `responseCode` أيضاً:
```java
int code = obj.has("code") ? obj.get("code").getAsInt() : obj.get("responseCode").getAsInt();
```
إن كان خادمك يرد بالمصفوفة مباشرة بلا مغلّف:
```java
// في deliver(): قبل قراءة code
if (!obj.has("code") && !obj.has("responseCode")) { apply(obj, type, cb); return; }
```

### 3.4 الحقول (DTO)
`data/model/*.java` — أسماء الحقول = أسماء JSON. لخادم مختلف الأسماء استخدم Gson:
```java
@SerializedName("user_name") public String nick;
```

### 3.5 المصادقة
الحالي: `ticket` يُحفظ في `Session` ويُرسل مع كل طلب (كما في التطبيق الأصلي).
- **JWT/OAuth**: احفظ التوكن في `Session.save(token, uid)` وأرسله كـ`Authorization`:
```java
// ApiClient.withCommon()
all.put("authorization", "Bearer " + Session.ticket());
```
- **Firebase/Supabase Auth**: احذف `LoginActivity` واستبدل `AuthRepository.login()` بنداء SDK.

### 3.6 التوقيع والتشفير
`core/Signer.java` يطابق `ParamsInterceptor`: `sn = md5(مرتّب k=v + dk)[7:]` + هيدر `t`.
- لم تُضبط المفاتيح ← لا توقيع (الوضع المتساهل، والخادم يقبل).
- لمطابقة خادمك:
```properties
signingSalt=سرّك        # KIYO_DK
aesKey=…               # 16/24/32 بايت
aesIv=…                # 16 بايت
```
- لخادم لا يريد توقيعاً: اتركها فارغة، أو أزل `sign()` من `ApiClient`.
- للتشفير الكامل للردود: الخادم بـ`ED_WRAP=1` والتطبيق يفكّ `ed` تلقائياً في `deliver()`.

---

## 4. إضافة شاشة جديدة (5 خطوات)

1. **Layout**: `res/layout/activity_giftshop.xml`.
2. **Model**: `data/model/GiftShopItem.java` بالحقول نفسها.
3. **Repo**: دالة في `data/repo/GiftRepository.java` تنادي `ApiClient.get().get(Endpoints.X, …)`.
4. **Activity/Fragment**: `ui/room/GiftShopActivity.java` + سجلها في `AndroidManifest.xml`.
5. **ربط**: زر في شاشة قائمة → `startActivity`.

ثم `python3 tools/check_project.py` للتأكد من المراجع قبل البناء.

---

## 5. تبديل قاعدة البيانات (من جهة الخادم)

الحد الفاصل الوحيد هو `backend/server/lib/store.js`. دواله:
`user` · `userByPhone` · `createUser` · `issueSession` · `session` · `dropSession` ·
`follows` · `fans` · `blacklist` · `wallet` · `ledger` · `snapshot` · `hydrate`.

استبدل الجسد بأي مصدر بيانات وأبقِ الأسماء:
```js
// مثال Prisma
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
api.user = async (uid) => prisma.user.findUnique({ where: { uid: BigInt(uid) } });
// ثم أضف await عند نقاط الاستخدام في lib/handlers.js
```

### Supabase (جاهز)
```bash
SUPABASE_URL=https://<ref>.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=… \
STORE=supabase node backend/server/server.js
```
- `backend/supabase/schema.sql` = 12 جدولاً + RLS + bucket.
- `STORE=supabase` يحمّل من جدول `kiyo_state` (JSONB) ويكتب كل ثانيتين — **بلا تعديل أي معالج**.
- للدردشة الحقيقية: جدول `messages` + Supabase Realtime (بديل `wss://im.kiyolive.com/`).

### MongoDB / Firebase / أي شيء
احتفظ بعقد الدوال نفسه؛ لن يعرف باقي الخادم أنك غيّرت التخزين.

---

## 6. النشر على Vercel

الملفات جاهزة داخل `backend/server`:
```
backend/server/
├── api/[...path].js     ← دالة واحدة توجّه كل المسارات لنفس المنطق
└── vercel.json          ← rewrites + memory/duration
```

1. ارفع المشروع إلى GitHub (خاص).
2. Vercel → **New Project** → اختر المستودع → **Root Directory = `backend/server`**
   (حتى لا تُرفع شجرة `android/` الثقيلة).
3. متغيّرات البيئة:
```
SIGN_STRICT=1
KIYO_DK=…
KIYO_AK=…
KIYO_AK_IV=…
SUPABASE_URL=…
SUPABASE_SERVICE_ROLE_KEY=…
STORE=supabase
API_URL=https://<project>.vercel.app
```
4. Deploy ثم `curl https://<project>.vercel.app/__admin/coverage`.
5. في التطبيق: `apiBaseUrl=https://<project>.vercel.app/`.

قيود يجب معرفتها: بلا قرص دائم (لذلك Supabase)، الرد ≤ 4.5MB (الأصول مكانها CDN/Storage)،
بلا WebSocket (الدردشة = Realtime)، والخطة المجانية لا تُستخدم تجارياً.

---

## 7. الأصول والصور

`ui/widget/AvatarView` يرسم الأفاتار/الغلاف محلياً (تدرّج + الحرف الأول) بلا مكتبة تحميل صور
وبلا إنترنت. لتفعيل صور الشبكة (CDN):
```kotlin
implementation("com.github.bumptech.glide:glide:4.16.0")
```
ثم في `RoomAdapter.onBindViewHolder` بدل `cover.setLabel(...)`:
```java
Glide.with(h.cover).load(ApiClient.get().baseUrl() + r.cover).into(h.cover);
```
في هذا التطبيق تُخدم الأصول من `/res/*` (شجرة `android/apktool/assets`) و`/cover/*.svg`.

---

## 8. ما المنفّذ فعلاً في هذه النسخة

| الشاشة | الوظائف |
|---|---|
| الدخول | إرسال رمز `/acc/sms` · تحقق ودخول `/acc/phone/auth/login` · حفظ ticket |
| الرئيسية | تبويبات لغرف `/home/room/tag/list` · قائمة `/home/v4/videoRoom` · سحب للتحديث |
| اكتشاف | بحث محلي + قائمة الغرف |
| الغرفة | مقاعد من `/im/java/fetchRoomMembers` · طلب/مغادرة المايك · دردشة (محلي + `/im/java/barrage/send`) · هدايا `/gift/listV3` و`/gift/sendV4` |
| ملفي | `/user/v3/get` · الرصيد · الدخول للمحفظة وVIP والإعدادات |
| المحفظة / VIP / الإعدادات | رصيد · مستويات · عنوان الخادم + خروج |

غير المنفّذ (بنيته جاهزة للتوصيل): الصوت الحقيقي (Agora/RTC)، IM زمن-حقيقي (Realtime/WS)،
الشحن (Google Play Billing)، رفع الملفات.

---

## 9. استكشاف الأخطاء

| الأعراض | السبب المرجّح | الحل |
|---|---|---|
| شاشة الدخول لا تتقدم | الخادم غير مشغّل أو العنوان خطأ | افتح `<apiBaseUrl>__admin/coverage` في المتصفح |
| `تعذّر الاتصال بالخادم` على الهاتف | `10.0.2.2` للمحاكي فقط | استخدم IP الجهاز على الشبكة |
| `رمز التحقق غير صحيح` | لا يوجد رمز ثابت؟ | الرمز من `SMS_FIXED_CODE` (افتراضي `1234`) |
| `توقيع مرفوض` | `SIGN_STRICT=1` بلا `KIYO_DK` أو `sn` لا يطابق | املأ `signingSalt` في `gradle.properties` |
| البناء: `Unresolved reference R.xxx` | مرجع لمورد غير موجود | `python3 tools/check_project.py` |
| صور الغرف فارغة | لم تفعّل تحميل الشبكة | الفقرة 7 |
