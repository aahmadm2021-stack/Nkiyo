# المضيفون والبنية التحتية (كما يراها العميل)

## 1) المضيفون الثابتون في الكود

المصدر: `com/tongdaxing/xchat_framework/UriConfig.java`

| الثابت | القيمة | الاستخدام |
|---|---|---|
| `JAVA_WEB_URL` / `JAVA_WEB_RELEASE_MAIN_URL` | `https://api.kiyolive.com/` | REST API (317 نقطة) |
| `JAVA_WEB_CDN_URL` / `..._RELEASE_MAIN_URL` | `https://res.kiyolive.com/` | CDN موارد وإعدادات (34 نقطة) |
| `IM_URL` / `IM_RELEASE_MAIN_URL` | `wss://im.kiyolive.com/` | WebSocket دردشة (NetEase Yunxin) |
| `JAVA_WEB_GAME_URL` | `https://kiyo.game.wooyavip.com` | ألعاب H5 |
| `LODO_SERVER_URL` | `https://game-res.kiyolive.com/kiyo` | أصول اللعبة |

السطور الفعلية:
```java
public static final String JAVA_WEB_RELEASE_MAIN_URL = "https://api.kiyolive.com/";
public static final String JAVA_WEB_CDN_RELEASE_MAIN_URL = "https://res.kiyolive.com/";
public static final String IM_RELEASE_MAIN_URL = "wss://im.kiyolive.com/";
public static String getImUrlWithPort() { ... ".com:443/" ... }
```

## 2) النطاقات الاحتياطية (fallback)

تظهر في التطبيق كخطة بديلة عند فشل النطاق الرئيسي:

| النطاق | الملاحظة |
|---|---|
| `https://beta.kiyo.wooyavip.com/` | بيئة beta (تُستخدم عند `isRelease=false`) |
| `https://kiyo.res.wooyavip.com/` | CDN احتياطي |
| `wss://kiyo.im.wooyavip.com/` | IM احتياطي |
| `https://hule.games.kiyolive.com`, `https://hule.games.kiyolive.com/kiyo-web/betslots/?ver=1.0.2` | ألعاب |
| `https://beta.games.shijianline.cn/kiyo/` | ألعاب بديلة |
| `https://kiyo.game.wooyavip.com` | ألعاب |

## 3) خدمة النطاقات الديناميكية — أهم جزء لخادمك الجديد

التطبيق **لا يعتمد** على الثوابت وحدها، بل يسأل خدمة خارجية عن النطاقات الفعّالة:

- العميل: `com/hule/domain/manager/DynamicDomainManager.java`
- الطلب: `GET http://tools.hulekeji.com:30561/domain/get?app=com.kiyo.mobile&psw=TFevqhJpQ&version=1`
- الهيدر: `Content-Type: application/json`, `Os: Android`
- كلمة السر المضمّنة: **`TFevqhJpQ`** (في `DomainManager.l()`)
- الإصدار: `1`
- IP احتياطية مباشرة (تجاوز DNS): `162.62.218.205`, `49.51.142.20`, `162.62.219.35`
- HTTPDNS: عند `isRelease` يُسجَّل النطاق، وإلا `beta.kiyo.wooyavip.com`

شكل الاستجابة (من `ApiResponse.java` + `Data.java`):

```java
public final class ApiResponse {
    private final Integer code;
    private final Data data;
    private final String message;
}
public final class Data {
    private final List<List<String>> domain;   // مجموعات نطاقات مرتّبة حسب الأولوية
}
```

> لتوجيه التطبيق القديم إلى خادمك: إما (أ) تشغيل خدمة `domain/get` على نفس المسار وإرجاع
> نطاقاتك، أو (ب) اعتراض DNS، أو (ج) تعديل `UriConfig` وإعادة البناء (الخيار الأنظف لنسختك).

## 4) شبكة الاتصال

- كل طلبات REST عبر OkHttp + Retrofit مُعاد تسميته (`RxNetService`).
- التوقيع والتشفير في `ParamsInterceptor` (راجع `CRYPTO_AND_SIGNING.md`).
- `network_security_config.xml` موجود في `res/xml` — يحدّد الثقة بشهادات معيّنة عند الحاجة.
- الدردشة: NetEase Yunxin (`com.netease.nimlib`) عبر `wss://im.kiyolive.com/`؛ الـ`appKey`
  و`token` يصدران من الخادم عند تسجيل الدخول (نقطة `im/java/...`).
- الصوت/الفيديو: Agora RTC (اعتماد `AgoraToken` يصدر من الخادم أيضاً).

## 5) ما يجب أن يوفّره خادمك الجديد

| المكوّن | الحد الأدنى |
|---|---|
| `GET /domain/get` (اختياري لكنه يسهّل الانتقال) | `{code:0,data:{domain:[[...]]}}` |
| REST API | الـ351 نقطة في `ENDPOINTS.md` بنفس أسماء البارامترات |
| توقيع | قبول `t` + `sn` + `ed` (أو تعطيل التحقق في نسختك) |
| تخزين | مستخدمون، غرف، هدايا، محفظة، علاقات، رسائل |
| IM | بديل NetEase إن أردت الاستقلال الكامل |
| RTC | بديل Agora أو توكيداتك الخاصة |
