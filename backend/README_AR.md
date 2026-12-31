# الخادم الخلفي المستخرج من التطبيق (Backend Contract)

هذا المجلد هو عقد الخادم كما يفهمه العميل `com.kiyo.mobile 1.2.8.2`، مستخرجاً من الكود
المفكوك. يكفي لبناء خادم جديد يخدم نسختك الخاصة — أو لتشغيل التطبيق القديم كما هو.

| الملف | المحتوى |
|---|---|
| `ENDPOINTS.md` | كتالوج 351 نقطة، مجموّعة حسب الوحدة، مع اسم الدالة في الكود ومصدرها |
| `endpoints.json` | نفس الكتالوج بصيغة آلية (host, path, method, javaSymbol, sources) |
| `endpoints.csv` | جدول مسطّح لـExcel/Sheets |
| `openapi.yaml` | مواصفة OpenAPI 3.0 جاهزة للاستيراد (351 مساراً) |
| `HOSTS_AND_INFRA.md` | المضيفون، IPs الاحتياطية، خدمة النطاقات الديناميكية، HTTPDNS |
| `CRYPTO_AND_SIGNING.md` | التوقيع (`sn`, `ed`, `t`) والتشفير AES ومصدر المفاتيح |
| `THIRD_PARTY_SERVICES.md` | كل خدمة خارجية ومفاتيحها الظاهرة |
| `params.json` | أسماء البارامترات المستخرجة من مواقع الاستدعاء (44 نقطة متحققة) |
| [`server/`](server/README_AR.md) | **خادم بديل يعمل الآن** (Node بلا اعتماديات) — 64 نقطة منفّذة + 16 اختباراً |

## كيف يتكلّم العميل مع الخادم

كل طلب يمر عبر `OkHttpManager` → `RxNetService` → **`ParamsInterceptor`**، وهو الذي:

1. يضيف البارامترات العامة (`os`, `app`, `deviceId`, `language`, `appCode`, … إلخ).
2. يحسب `ed` = AES(Base64) على سلسلة التوقيع، ثم `t` (زمن بالمللي) و`sn` (MD5).
3. يفكّ تشفير الردود التي تحمل الحقل `ed`.

التفاصيل الكاملة والدقيقة في `CRYPTO_AND_SIGNING.md`.

## بنية الاستجابة المتوقعة

```json
{ "code": 0, "message": "ok", "data": { } }
```
`code = 0` نجاح (انظر `ApiResponse.java`, `ApiException.java`). الردود الثقيلة تُغلَّف بـ`ed`.

## ملاحظات مهمة عند بناء خادمك

- **351 نقطة** مستخرجة آلياً من `UriConfig.<HOST>.concat("path")`؛ الطريقة (GET/POST) معلومة
  لـ167 منها، والباقي `GET|POST` لأن الاستدعاء يمر عبر متغيّر وسيط — راجع `sources` في JSON.
- 34 نقطة تُخدَم من `res.kiyolive.com` (CDN موارد: صور، إعدادات، SVGA) وليست API منطق.
- الطلبات تُرسَل كـ`application/x-www-form-urlencoded` مع حقل `ed` (POST) أو كـquery مع
  `ed` (GET)، وكلاهما يضيف `t` و`sn`.
- الهيدر `Os: Android` يُرسل إلى خدمة النطاقات فقط.
- نقطة IM (`wss://im.kiyolive.com/`) ليست REST بل WebSocket خاص بـNetEase Yunxin؛ للاستقلال
  التام يجب استبدالها بخادم رسائل خاص (يتطلب تعديل العميل).
- النطاق الحقيقي يُجلب ديناميكياً من `http://tools.hulekeji.com:30561/domain/get` — هذا ما
  يجب أن توفّره أولاً إن أردت التطبيق القديم أن يتوجّه لخادمك.

## أعلى الوحدات بعدد النقاط

| الوحدة | العدد | أمثلة |
|---|---|---|
| `room` | 66 | `room/connectMic/apply`, `room/pk/voice/matching`, `room/enter/fail/report` |
| `user` | 42 | `user/v3/get`, `user/blacklist/add`, `user/phone/auth/replace` |
| `front` | 16 | صفحات H5/مشاركة |
| `roomMode` | 12 | أنماط الغرف |
| `im` | 11 | `im/java/markChatRoomBlackList` |
| `client` | 10 | تهيئة/إعدادات |
| `acc` | 9 | `acc/sms` (تسجيل الدخول) |

الكتالوج الكامل: [`ENDPOINTS.md`](ENDPOINTS.md).
