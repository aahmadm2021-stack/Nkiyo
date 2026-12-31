# ما يُحلّ بـ Maven وما يبقى مستحيلاً

- أصناف مرجعية فريدة: **9,584**
- مفقودة من الشجرة: **1,634**
- **يُحلّ بإضافة تبعيات Maven: 607** (16 حزمة)
- يبقى غير قابل للحل: **1,027** (70 حزمة)
- ملفات تبقي بها مراجع غير قابلة للحل: **1,353** من 23,785 (5.7%)

## يُحلّ بـ Maven (أضِف التبعية فقط)

| الحزمة | أصناف | الإحداثيات |
|---|---:|---|
| `com.google.android.gms` | 298 | `com.google.android.gms:play-services-basement:18.4.0` |
| `io.reactivex` | 146 | `io.reactivex.rxjava2:rxjava:2.2.21` |
| `com.airbnb.lottie` | 34 | `com.airbnb.android:lottie:6.4.0` |
| `io.realm` | 31 | `io.realm:realm-annotations:10.15.1` |
| `com.opensource.svgaplayer` | 24 | `com.github.svga:SVGAPlayer-Android:2.6.0` |
| `com.kyleduo` | 17 | `com.kyleduo.switchbutton:library:2.1.0` |
| `com.android.billingclient` | 17 | `com.android.billingclient:billing:7.0.0` |
| `com.blankj` | 12 | `com.blankj:utilcodex:1.31.1` |
| `com.bumptech.glide` | 5 | `com.github.bumptech.glide:glide:4.16.0` |
| `net.zetetic` | 5 | `net.zetetic:android-database-sqlcipher:4.5.4` |
| `com.alibaba.fastjson2` | 5 | `com.alibaba.fastjson2:fastjson2:2.0.49` |
| `com.google.protobuf` | 4 | `com.google.protobuf:protobuf-javalite:3.25.3` |
| `com.tencent.bugly` | 4 | `com.tencent.bugly:crashreport:4.1.9.3` |
| `com.alibaba.fastjson` | 2 | `com.alibaba:fastjson:1.2.83` |
| `com.squareup.wire` | 2 | `com.squareup.wire:wire-runtime:4.9.3` |
| `com.google.android.exoplayer2` | 1 | `com.google.android.exoplayer:exoplayer:2.19.1` |

## يبقى مستحيلاً (مزوّد مغلق)

| الحزمة | أصناف | الحالة |
|---|---:|---|
| `com.netease` | 233 | NetEase IM (yunxin) — حساب مزوّد |
| `com.facebook` | 229 | غير معروف |
| `com.google` | 125 | غير معروف |
| `com.turingfd` | 57 | Turing Shield — مزوّد |
| `com.faceunity` | 54 | FaceUnity NAMA — ترخيص تجاري |
| `com.juxiao` | 47 | SDK مزوّد مغلق |
| `com.tongdaxing` | 31 | غير معروف |
| `com.kiyo` | 30 | غير معروف |
| `com.hule` | 23 | SDK مزوّد مغلق |
| `com.hl` | 17 | SDK مزوّد مغلق |
| `io.branch` | 14 | Branch — maven متاح (io.branch.sdk.android:library) |
| `com.tencent` | 12 | غير معروف |
| `com.appsflyer` | 9 | AppsFlyer — maven متاح (com.appsflyer:af-android-sdk) |
| `com.meizu` | 9 | Meizu Push — مستودع مزوّد |
| `com.huawei` | 9 | HMS Push — ممكن عبر maven لكن يحتاج agconnect |
| `this.f18041i` | 9 | غير معروف |
| `this.f9939a` | 8 | غير معروف |
| `b1.x` | 7 | غير معروف |
| `com.vivo` | 7 | vivo Push — مستودع مزوّد |
| `com.aliyun` | 6 | غير معروف |
| `api.zzvq` | 5 | غير معروف |
| `com.heytap` | 5 | OPPO/realme Push — مزوّد |
| `com.sonyericsson` | 5 | غير معروف |
| `com.xiaomi` | 4 | MiPush — مستودع مزوّد |
| `com.hihonor` | 4 | HnAudioClient — مزوّد |

## توزيع الملفات المتأثرة

- `com/netease/nimlib` → 337 ملفاً
- `com/google/android` → 174 ملفاً
- `com/kiyo/mobile` → 108 ملفاً
- `com/google/firebase` → 78 ملفاً
- `io/agora/rtc2` → 62 ملفاً
- `com/facebook/accountkit` → 42 ملفاً
- `io/agora/base` → 42 ملفاً
- `com/faceunity/core` → 37 ملفاً
- `com/tongdaxing/xchat_core` → 35 ملفاً
- `io/branch/referral` → 27 ملفاً
- `com/netease/yunxin` → 24 ملفاً
- `com/hule/domain` → 23 ملفاً
- `com/hl/cocos` → 21 ملفاً
- `com/turingfd/sdk` → 20 ملفاً
- `com/facebook/appevents` → 18 ملفاً
