# تسليم الويب ← أندرويد

عشرون شاشة تحقّقت بصرياً في المتصفح. الإجمالي: **15** أصلاً و**46** نصاً مستخدماً.

| الشاشة | الوصف | XML الأصلي موجود | أصول | نصوص |
|---|---|---|---:|---:|
| `activity_main_splash` | شاشة البداية | ✅ | 0 | 0 |
| `activity_login_main` | تسجيل الدخول | ✅ | 4 | 5 |
| `activity_main` | الحاوية الرئيسية | ✅ | 0 | 0 |
| `fragment_home_attention` | الرئيسية — متابَعون | ✅ | 0 | 0 |
| `fragment_find_infomation` | اكتشاف | ✅ | 2 | 7 |
| `fragment_nim_recent_contacts` | الرسائل | ✅ | 2 | 1 |
| `fragment_me_main` | ملفي | ✅ | 2 | 6 |
| `activity_room` | الغرفة الصوتية | ✅ | 0 | 0 |
| `activity_room_chat` | دردشة الغرفة | ✅ | 0 | 0 |
| `activity_room_setting` | إعدادات الغرفة | ✅ | 0 | 11 |
| `activity_wallet_halfscreen` | المحفظة | ✅ | 0 | 1 |
| `activity_settings` | الإعدادات | ✅ | 0 | 9 |
| `activity_modify_info` | تعديل الملف | ✅ | 0 | 0 |
| `activity_rank_contribute_list` | الترتيب | ✅ | 2 | 2 |
| `activity_my_visitors_list` | الزوار | ✅ | 0 | 2 |
| `activity_dress_up_mall` | متجر الملابس | ✅ | 2 | 0 |
| `activity_gift_broadcast_list` | سجل الهدايا | ✅ | 0 | 0 |
| `fragment_network_error` | خطأ الشبكة | ✅ | 1 | 1 |
| `fragment_no_data` | لا بيانات | ✅ | 1 | 1 |

## الروابط

- التطبيق الكامل: `/` — الرئيسية، اكتشاف، الرسائل، أنا، الغرفة، المحفظة.
- المعرض (795 تخطيطاً): `/gallery.html`.
- شاشة بالحجم الكامل: `/layout.html?name=<name>`.

## خطوات الانتقال إلى أندرويد

1. وافق على الشاشة بصرياً في `/layout.html?name=…`.
2. ملف التخطيط نفسه موجود أصلاً: `android/apktool/res/layout/<name>.xml` — يُنسخ كما هو.
3. الأصول: `app/assets/res/*` تقابل `res/drawable*` و`res/mipmap*` (نفس الأسماء).
4. النصوص العربية من `res/values-ar/strings.xml` — تُستخدم كمفاتيح `R.string.*`.
5. الشاشة الجاهزة النظيفة في `android-native/` تستهلك نفس الأصول، فالتصميم المُتحقَّق منه ينتقل إليها مباشرة.

## لماذا بعض الشاشات فارغة في المعرض

`activity_*` حاويات `FragmentContainerView`: المحتوى يأتي من `fragment_*` وقت التشغيل.
وليس خطأ في العرض.

