# التوقيع والتشفير — تحليل دقيق من الكود

كل شيء يحدث في `com/tongdaxing/erban/libcommon/net/rxnet/interceptor/ParamsInterceptor.java`
(422 سطراً في التفكيك) وفي الجسر الأصلي `com/juxiao/jni/JniUtils.java` + `com/juxiao/jni/a.java`.

## 1) ملخص التدفق

```
OkHttpManager.doPostRequest / getRequest
        └── RxNetService (@Url + @HeaderMap + @FieldMap/@QueryMap)
                └── ParamsInterceptor.doIntercept
                        ├── يبني سلسلة التوقيع من كل البارامترات
                        ├── ed  = Base64(AES/CBC/PKCS5(signString, ak, akIv))   [native keys]
                        ├── t   = System.currentTimeMillis()
                        └── sn  = MD5(sortedParams + dk).substring(7)          [native dk]
                └── الرد: إن كان JSON يحمل "ed" → AES-decrypt ثم استبدال الجسم
```

## 2) البارامترات العامة المرسلة دائماً

من `CommonParamUtil.getDefaultParam()` و`getCommonParams()`:

| المفتاح | القيمة |
|---|---|
| `os` | `"android"` |
| `osVersion` | `Build.VERSION.RELEASE` |
| `app` | `"kiyo"` |
| `ispType` | مشغّل الشبكة |
| `netType` | نوع الشبكة |
| `model` | `Build.MODEL` |
| `appVersion` | اسم النسخة (1.2.8.2) |
| `appCode` | رقم النسخة (1020802) |
| `language` | لغة الواجهة (افتراضي `en`، والعربية `ar` حسب `g6.a`) |
| `deviceId` | `DeviceUtils.getAndroidID` |
| `isSimulator` / `simulatorName` | كشف المحاكي |
| `systemLanguage` | لغة النظام |
| `channel` | قناة التوزيع (AppsFlyer) |
| `simCountry` | بلد الشريحة |
| `turing` | بصمة Turing Shield (`com.turingfd.sdk`, خدمة `https://www.turingfraud.net:30013`) |

## 3) البارامتر `ed` — سلسلة التوقيع المشفّرة

### GET
```
urlParams = كل بارامترات الـquery (مُرمّزة URLEncoder UTF-8)
src       = "k1=v1&k2=v2&..."           ← بترتيب الإدراج (query الحالي ثم params)
ed        = JniUtils.b(context, src)     ← Base64_NO_WRAP( AES/CBC/PKCS5( src, ak, akIv ) )
```
ثم يُضاف `ed` كبارامتر في الـURL.

### POST (form)
```
src = "k=v&..." لكل حقول النموذج (مع استبدال كل "turing" بقيمة بصمة الجهاز)
ed  = JniUtils.b(context, src)
body = form-urlencoded مع حقل "ed" = ed
```

`JniUtils.b` = `com.juxiao.jni.a.b(str, ak, akIv)`:
```java
SecretKeySpec key = new SecretKeySpec(ak.getBytes(), "AES");
Cipher c = Cipher.getInstance("AES/CBC/PKCS5Padding");
c.init(Cipher.ENCRYPT_MODE, key, new IvParameterSpec(akIv.getBytes()));
return Base64.encodeToString(c.doFinal(str.getBytes(UTF_8)), 2); // 2 = NO_WRAP
```

## 4) البارامتران `t` و`sn`

```java
TreeMap treeMap = كل البارامترات (بما فيها ed) بترتيب أبجدي;
StringBuilder sb;
for (v : treeMap) sb.append(k).append("=").append(replaceAll(v));   // 〈x〉 → <x>
sb.append(JniUtils.getDk(context));                                  // سر إضافي
String sn = MD5(sb.toString()).substring(7);
String t  = System.currentTimeMillis();
builder.addHeader("t", t);
builder.addHeader("sn", sn);
```

- `replaceAll` يحوّل الأقواس المثلثة `〈…〉` (المستخدمة لتغليف JSON داخل البارامتر) إلى `<…>`.
- `MD5` هنا: `MessageDigest("MD5")` على UTF-8، إلى hex **أحرف صغيرة** بلا بادئات صفرية ناقصة.
- `substring(7)` — تُسقط 7 أحرف من البداية (Kotlin `q.i1(s, 7)`).
- `t` و`sn` **هيدرات** (headers) وليستا ضمن جسم الطلب.

## 5) رد الخادم

```java
Json json = Json.parse(body);
if (json.has("ed")) body = JniUtils.a(context, json.get("ed"));   // AES decrypt → JSON
```
أي أن الخادم يستطيع تغليف أي رد ثقيل بـ`{"ed": "<base64>"}`؛ والعميل يفكّه تلقائياً.

## 6) المفاتيح — أين توجد وكيف تُستخرج

| المفتاح | الدالة | الموقع |
|---|---|---|
| `ak` (مفتاح AES) | `native getAk(Context)` | `libkiyoandroid.so` |
| `akIv` (IV = 16 بايت) | `native getAkIv(Context)` | `libkiyoandroid.so` |
| `dk` (سر التوقيع) | `native getDk(Context)` | `libkiyoandroid.so` |

**هذه القيم غير موجودة في الـAPK المرفوع** لأنه base split بلا `lib/`. الحلول:

1. **الأنظف لنسختك الجديدة**: غيّر المفاتيح. عندك الكود: عدّل `JniUtils` ليقرأ من `BuildConfig`
   أو أبقِ نفس الواجهة بمفاتيحك، وحدّث خادمك. لا حاجة للـ`.so` إطلاقاً.
2. **للتوافق مع التطبيق القديم**: استخرج `libkiyoandroid.so` من `config.arm64_v8a.apk` ثم
   حلّل الدوال بـGhidra/IDA (المفاتيح عادةً سلاسل مشفّرة أو مُبنية من أجزاء).

## 7) تحقق مرجعي (Python) لعمل خادمك أو اختبار توافقك

```python
import base64, hashlib, hmac, time
from urllib.parse import quote

def sign(sorted_params: dict, dk: str) -> tuple[str, str]:
    src = "".join(f"{k}={str(v).replace('〈','<').replace('〉','>')}" for k, v in sorted(sorted_params.items()))
    return hashlib.md5((src + dk).encode()).hexdigest()[7:], str(int(time.time() * 1000))

def aes_ed(src: str, ak: str, iv: str) -> str:          # AES/CBC/PKCS5Padding → Base64 NO_WRAP
    from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
    from cryptography.hazmat.primitives import padding
    padder = padding.PKCS7(128).padder(); data = padder.update(src.encode()) + padder.finalize()
    enc = Cipher(algorithms.AES(ak.encode()), modes.CBC(iv.encode())).encryptor()
    return base64.b64encode(enc.update(data) + enc.finalize()).decode()
```

## 8) ما يحتاجه خادمك الجديد بالحد الأدنى

- مسارات `/v3` كما في `ENDPOINTS.md`.
- استقبال `t` و`sn` في الهيدر، و`ed` في الـbody/الـquery.
- إن أردت رفض الطلبات المزوّرة: تحقّق أن `sn == md5(sorted + dk)[7:]` وأن `|now - t| < 5 دقائق`.
- أعد `{"code":0,"message":"ok","data":{...}}`؛ ولفّ الأجسام الكبيرة بـ`ed` إن رغبت.
- كلمة سر خدمة النطاقات: `TFevqhJpQ` (إن أبقيته).
