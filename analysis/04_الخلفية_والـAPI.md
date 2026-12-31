# 4) الخلفية والـ API والتخزين — من التطبيق إلى النسخة الويب

## 4.1 خريطة الخوادم الحقيقية

| النوع | العنوان | المصدر |
| --- | --- | --- |
| REST (أساسي) | `https://api.kiyolive.com/` | `DomainManager` / `UriProvider` |
| REST (بديل/بيتا) | `https://beta.kiyo.wooyavip.com/` | `DomainManager` |
| WebSocket / IM | `wss://im.kiyolive.com/` | `IMNetEaseManager` |
| WebSocket (بديل) | `wss://kiyo.im.wooyavip.com/` | `UriProvider` |
| موارد ثابتة | `https://res.kiyolive.com/` (هدايا، خلفيات، `face_beautification3.bundle`) | `ResManager` |
| ألعاب H5 | `https://hule.games.kiyolive.com/kiyo-web/betslots/` | `H5GameActivity` |
| تحليلات/مصادقة | Firebase RTDB + Firebase Auth + AppsFlyer + Branch | `FirebaseAuthManager` |
| مكافحة الاحتيال | `https://www.turingfraud.net:30013` | `TuringManager` |

**عدد المسارات المستخرجة:** 336 مساراً محلاً (16 منها غير محلّي بسبب انعكاس R8)، موزعة على 40 `switch` في `IMNetEaseManager.dealChatMessage` لرسائل IM.

## 4.2 غلاف الاستجابة والمصادقة

```json
{ "status": 200, "code": 0, "errno": 0, "msg": "ok", "data": { } }
```

- الترويسات: `sign`, `signature`, `timestamp`, `ticket`, `token` (من `HeaderInterceptor`).
- تسجيل الدخول: Google/Facebook عبر Firebase ثم `user/replace` أو `user/phone/auth/replace` (NetEase/Firebase)، مع OTP للهاتف.
- الجلسة تُخزَّن في MMKV، والمستخدم في `UserManager`.

### توزيع الـ 260 نقطة Retrofit على المجالات

| المجال | العدد |
| --- | --- |
| متفرقات (bubbles، headwear، floatScreen، share…) | 77 |
| الغرفة الصوتية + المايك + PK | 38 |
| البث المباشر + الإشراف | 35 |
| الملف الشخصي + الشارات + المستويات + الاجتماعي | 25 |
| الهدايا + الحقيبة + SVGA | 25 |
| المصادقة + الحساب + الأمان | 22 |
| المحفظة + الشحن + الوكالة | 15 |
| الترتيب + الفعاليات + صفحات H5 | 11 |
| القنابل + صناديق الحظ + الألعاب | 7 |
| VIP + النبلاء | 5 |

## 4.3 خادم الويب البديل (Mock Backend) في هذه النسخة

`server/server.js` خادم Node صفري الاعتماديات (لا `npm install`) يقدّم:

1. **الواجهة** من `app/` على نفس المنفذ (12000).
2. **16 نقطة API** بنفس مسارات التطبيق الأصلي وبغلاف `{code, success, data}`، مع حالة في الذاكرة (رصيد، مقاعد، رسائل).

| المسار | الوظيفة | مقابل في التطبيق |
| --- | --- | --- |
| `GET /api/home/basicInfo` | تبويبات الرئيسية، البانرات، بياناتي | `HomeCore` / `LivePagerFragment` |
| `GET /api/home/v4/videoRoom` | قائمة الغرف (`tab`) | `home/v4/videoRoom` |
| `GET /api/room/get` | تفاصيل الغرفة + المقاعد + المحادثة | `RoomCore.roomDetail` |
| `POST /api/room/mic/lockpos` | الصعود/النزول من المايك | `room/mic/lockpos` |
| `GET /api/gift/listV3` | الهدايا + التبويبات + المحفظة | `gift/listV3` |
| `POST /api/gift/sendV4` | إرسال هدية (خصم + رسالة نظام) | `gift/sendV4` |
| `GET /api/room/lucky/bag/grab` | فتح كيس حظ | `room/lucky/bag/grab` |
| `GET /api/purse/query` | كونيزات/ماس/VIP | `purse/query` |
| `POST /api/purse/recharge` | شحن (محاكاة Google Play Billing) | `purse/recharge` |
| `GET /api/user/info` | ملف مستخدم (منظور زائر) | `user/info` |
| `GET /api/user/rank` | ترتيب المساهمة | `user/rank` |
| `GET /api/vip/getVipGrade` | مستويات VIP ومزاياها | `vip/getVipGrade` |
| `GET /api/find/infomation` | «اكتشاف» | `find/infomation` |
| `GET /api/message/list` | المحادثات | NIM `RecentContact` |
| `POST /api/acc/phone/login` | دخول بالهاتف | `acc/phone/login` |

> الأسماء مأخوذة حرفياً من `05-real-backend-starter/routes_extracted.json` حتى يبقى الاستبدال لاحقاً بخادم حقيقي تغييراً في `app/js/api.js` فقط.

## 4.4 ما لم يُنقل إلى الويب (وسببه)

| العنصر الأصلي | البديل في النسخة الويب |
| --- | --- |
| Agora RTC (صوت/فيديو) | واجهة غرفة كاملة + مؤشر موجة + مقاعد تفاعلية (بدون بث فعلي) |
| NetEase IM (WebSocket) | `/api/message/list` + رسائل الغرفة من الخادم |
| Google Play Billing | `/api/purse/recharge` يحاكي نجاح الشراء |
| SVGA/Lottie (هدايا) | رسوم CSS (`giftFx`, `coinRain`) |
| FaceUnity / تجميل | غير منطقي على الويب |
| Firebase Auth | دخول تجريبي (Google/Facebook/OTP: 1234) |
| Push (FCM) | غير مدعوم في المتصفح |

## 4.5 التخزين في الأصل مقابل الويب

- الأصل: MMKV (سريع) + Room (قوائم الغرف/السجل) + SharedPreferences + ملفات HTTPDNS.
- الويب: لا تخزين دائم — كل الحالة في ذاكرة الخادم، والجلسة في `sessionStorage` إن لزم. إعادة تشغيل الخادم تعيد البيانات إلى بذورها (`server/data.js`).
