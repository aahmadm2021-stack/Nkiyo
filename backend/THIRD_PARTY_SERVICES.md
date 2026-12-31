# الخدمات الخارجية والمفاتيح المستخرجة

كل ما يلي مستخرج من `android/apktool/` و`android/java/sources`، مع موقعه.

## 1) Google / Firebase

| المفتاح | القيمة | المصدر |
|---|---|---|
| `google_app_id` | `1:32364960902:android:9d15aac0deedbccd27c507` | `res/values/strings.xml` |
| `google_api_key` | `AIzaSyCblgzQXJ_lev5wjnahjZ0J7IztKfAinXU` | نفس الملف |
| `default_web_client_id` | `32364960902-97g5lsg0bsl4psdt588mft0tvrkqt1m5.apps.googleusercontent.com` | نفس الملف |
| RTDB | `https://kiyo-bd32a-default-rtdb.firebaseio.com` | `API_AND_STORAGE_MAP` |

الاستخدام: تسجيل دخول Google، Firebase Auth/RemoteConfig/Analytics/Perf/Sessions.
**لخادمك الجديد**: أنشئ مشروع Firebase خاصاً بك، استبدل `google-services.json` (غير موجود في
الـbase split) وامسح المفاتيح القديمة من مشروعك القديم — هي مكشوفة هنا لمن يملك الـAPK.

## 2) Facebook

| المفتاح | القيمة |
|---|---|
| `facebook_app_id` | `588226492866039` |
| `facebook_app_secret` | `ecd4252c8155cad3a674a31783c93d7c` |

`res/values/strings.xml`. تستخدم مع AccountKit وLogin. **ألغِ هذين المفتاحين فوراً** في
Facebook Developer Console — ظهور `app_secret` في APK يعني إمكانية انتحال التطبيق.

## 3) NetEase Yunxin (IM — الدردشة)

- الحزمة: `com.netease.nimlib` (2,930 ملفاً) + `com.netease.nim.uikit`.
- الخادم: `wss://im.kiyolive.com/` (الاحتياطي `wss://kiyo.im.wooyavip.com/`).
- `appKey`/`token` **لا يوجدان** في الكود: يصدران من خادمك عند تسجيل الدخول (`im/java/...`).
- للاستقلال: بديل مثل Matrix/OpenIM أو WebSocket خاص + تعديل العميل.

## 4) Agora (الصوت/الفيديو في الغرف)

- الحزمة المدمجة: `io.agora.rtc` (النسخة المقترحة من `libs.versions.toml`: `4.4.1`).
- `appId` غير مضمّن في الـJava؛ `AgoraToken` يصدر من الخادم عند دخول الغرفة.
- لا توجد `.so` خاصة بأجورا في هذا الـbase split (تأتي من split الـABI).

## 5) AppsFlyer (القياس والإحالات)

- `com.appsflyer.MultipleInstallBroadcastReceiver` في البيان + `AppsFlyerProperties.CHANNEL`.
- `devKey` غير ظاهر في الكود (يُحمَّل من الخادم/الإعدادات). النسخة المقترحة: `6.15.2`.

## 6) Turing Shield (مكافحة الاحتيال)

- الحزمة: `com.turingfd.sdk` + `wf/c.java`.
- الخادم: `https://www.turingfraud.net:30013` — `appId = 400035`.
- يُرسل بصمة الجهاز في البارامتر `turing` مع كل طلب (انظر `CRYPTO_AND_SIGNING.md`).
- يمكنك إزالة هذا كلياً في نسختك (احذف البارامتر والتحقق منه في الخادم).

## 7) Tencent Bugly (الانهيارات) وXLog

- `https://android.bugly.qq.com`, `https://astat.bugly.qcloud.com`, `https://astat.bugly.cros.wr.pvp.net`
- XLog (mars): `libc++_shared.so` + `libmarsxlog.so` (مفقودة من هذه النسخة).
- بديلك: Firebase Crashlytics أو Sentry.

## 8) FaceUnity (تجميل الوجه في الغرف)

- `com.faceunity` (252 ملفاً) + موارد في `assets/`.
- ترخيص تجاري؛ بديلك: ML Kit / MediaPipe أو إزالة الفلتر.

## 9) Qiniu (تخزين/رفع الصور)

- `com.qiniu.android` + `Constants.UTF_8` المستخدم في التشفير.
- الرفع يتم عبر `photo/upload` على خادمك؛ إن أردت تخزينك الخاص: S3/MinIO/R2.

## 10) Alibaba (Push/HTTPDNS)

- `com.alibaba` (780 ملفاً) — يشمل `sophix`/`push`/`httpdns` حسب النسخة.
- بديلك: FCM.

## 11) خدمة النطاقات الديناميكية (hule)

- `com.hule.domain.manager` + `http://tools.hulekeji.com:30561/domain/get`
- كلمة السر: `TFevqhJpQ` — التفاصيل في `HOSTS_AND_INFRA.md`.

## 12) خلاصة الإجراءات العاجلة قبل إغلاق الخادم

1. صدّر من خادمك الحالي كل ما يلي: المستخدمون، الغرف، الهدايا، المحفظة، العلاقات، الرسائل، الإعدادات.
2. أنشئ خدمة `domain/get` خاصة بك وأعد توجيه نطاقاتك.
3. ألغِ/استبدل المفاتيح المكشوفة: Facebook Secret، Google API Key، Firebase project.
4. اجمع من خادمك: `Agora AppId` + أسرار `AgoraToken`، `NetEase appKey/secret`، `AppsFlyer devKey`،
   `Qiniu AK/SK` — هذه لا توجد في العميل ويجب استخراجها من لوحات الخدمات أو من خادمك.
