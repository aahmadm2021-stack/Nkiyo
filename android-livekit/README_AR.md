# KiyoLive — الشجرة المفكوكة، قابلة للبناء بقدر ما يسمح الـAPK

مشروع Gradle يستهلك كود التطبيق المفكوك كما هو، **بلا حذف كود التطبيق**، مع:

- **LiveKit** بدل Agora (طبقة `voice/` — التطبيق لا يعرف من يشغّل الصوت).
- **تبعيات Maven** بدل نسخ المكتبات الموجودة داخل الشجرة (تفادي تكرار الأصناف).
- **خادمك وقاعدتك** بدل Realm/Qiniu/Firebase — على مستوى الاستخدام لا الحذف.

## الأرقام النهائية (مقاسة بعد إصلاح أداة القياس)

| البند | القيمة |
|---|---|
| الشجرة الكاملة | 23,785 ملفاً / 21,008 صنفاً |
| **كود التطبيق + المكتبات غير المتاحة على Maven** | **17,337 ملفاً (72.9%)** |
| نسخ مكتبات استُبعدت (تُجلب من Maven) | 6,448 |
| استبعاد متسلسل | **0** |
| مراجع معلّقة (dangling) | **0** (تحقّق آلي) |
| ملفات تشير إلى أصناف لا حل لها | 1,353 (5.7%) — [`MAVEN_REPORT.md`](MAVEN_REPORT.md) |

> تصحيح مهم: في قياس سابق استخدمت ماسحاً يقرأ **التعليقات** أيضاً، وjadx يكتب فيها أسماء
> أصناف كاملة (`// from class: com.faceunity…`)، فتضخّمت الأرقام (حذف مكتبة = سقوط 6,000 ملف).
> بعد إزالة التعليقات والنصوص (`android/tools/_scan.py`) ظهر الواقع:
> **حذف مكتبة كاملة ليس الطريق** — الاستبعاد الصحيح هو نسخ المكتبات فقط، وبلا أثر متسلسل.

## كيف تُبنى

```bash
cd android-livekit
gradle wrapper --gradle-version 8.9
./gradlew :app:assembleDebug
```

`app/build.gradle.kts` يطبّق:
- `prune-globs.txt` (21 نمطاً) — نسخ المكتبات داخل الشجرة، مستبعدة لصالح التبعيات.
- `deps-maven.gradle.kts` — 22 مكتبة بإحداثياتها.
- `../../android/project/app/deps-apk.gradle.kts` — 87 مكتبة AndroidX بإصداراتها الحقيقية من الـAPK.

```properties
# gradle.properties
apiBaseUrl=https://your-server.example.com/
livekitUrl=wss://your-project.livekit.cloud
```

## الصوت: LiveKit

الخادم يصدر التوكن (JWT HS256 بلا اعتماديات):

```
POST /rtc/token  roomId=5001&ticket=…
→ { token, url, room:"room:5001", identity, ttl, engine:"livekit" }
```

```kotlin
// voice/LiveKitVoice.kt — الملف الوحيد المرتبط بواجهة LiveKit
LiveKit.create(appContext).connect(url = url, token = token)
room.localParticipant.setMicrophoneEnabled(true)
```

`VoiceEngines.get(context)` يعيد `LiveKitVoice` إن ضُبط `livekitUrl`، وإلا `NoopVoiceEngine`.
كود Agora القديم باقٍ في الشجرة (لأن حذفه يُسقط آلاف الملفات) لكنه **لا يُهيَّأ ولا يُستخدم**.

## أدوات القياس

```bash
python3 android/tools/prune_plan.py --write    # يكتب الاستثناءات من الشجرة
python3 android/tools/prune_plan.py --verify   # يجب أن يطبع: مراجع معلّقة = 0
python3 android/tools/maven_deps.py            # deps-maven + MAVEN_REPORT
python3 android/tools/compile_report.py        # تقرير قابلية البناء
```

السيناريوهات للمقارنة: `maven-copies` (المطبّق) · `unresolvable` · `vendors-min` ·
`vendors-only` · `vendors-no-im` — كلها محسوبة آلياً على شجرتك.

## ما تبقّى

1,353 ملفاً تشير إلى 1,027 صنفاً لا وجود له في الشجرة ولا على Maven (NetEase IM، FaceUnity،
Turing، juxiao، SDKs الدفع/الإشعارات الصينية). القائمة الكاملة في `MAVEN_REPORT.md`.
هذه هي أخطاء البناء المتوقعة، وهي محصورة لا منتشرة.

## ما لم يُتحقّق منه

لا Android SDK في بيئة التوليد ⇒ **لم يُبنَ APK**. ما تحقّقنا منه آلياً: 0 مرجع معلّق بعد
الاستبعاد، صحة أنماط الاستبعاد، توقيع LiveKit (17/17 اختبار خادم)، وثبات موارد المشروع.
