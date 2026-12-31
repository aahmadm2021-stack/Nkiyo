// مُولَّد آلياً: python3 android/tools/maven_deps.py
// المكتبات المتاحة على Maven — تُجلب وقت البناء ولا تُحذف من الشجرة.

dependencies {
    // ── مطلوبة (مستودعات عامة) ──
    implementation("com.airbnb.android:lottie:6.4.0")
    implementation("com.alibaba:fastjson:1.2.83")
    implementation("com.alibaba.fastjson2:fastjson2:2.0.49")
    implementation("com.android.billingclient:billing:7.0.0")
    implementation("com.blankj:utilcodex:1.31.1")
    implementation("com.github.bumptech.glide:glide:4.16.0")
    implementation("com.github.CymChad:BaseRecyclerViewAdapterHelper:3.0.4")
    implementation("com.fasterxml.jackson.core:jackson-databind:2.17.0")
    implementation("com.google.android.exoplayer:exoplayer:2.19.1")  // يطابق الحزمة القديمة
    implementation("com.google.android.gms:play-services-basement:18.4.0")  // أضف location/ads حسب الحاجة
    implementation("com.google.crypto.tink:tink-android:1.12.0")
    implementation("com.google.protobuf:protobuf-javalite:3.25.3")
    implementation("com.kyleduo.switchbutton:library:2.1.0")
    implementation("com.github.svga:SVGAPlayer-Android:2.6.0")
    implementation("com.squareup.wire:wire-runtime:4.9.3")
    implementation("com.tencent.bugly:crashreport:4.1.9.3")  // المستودع قديم — أو احذف Bugly
    implementation("com.tencent:mmkv-static:1.3.5")
    implementation("com.github.yalantis:ucrop:2.2.8")
    implementation("io.reactivex.rxjava2:rxjava:2.2.21")  // مع rxandroid:2.1.1
    implementation("io.realm:realm-annotations:10.15.1")  // التعليقات فقط
    implementation("net.zetetic:android-database-sqlcipher:4.5.4")
    implementation("io.reactivex.rxjava2:rxandroid:2.1.1")

    // ── اختيارية (تحتاج مستودعاً خاصاً أو لن تستخدمها) ──
    // implementation("com.appsflyer:af-android-sdk:6.14.0")
    // implementation("io.branch.sdk.android:library:5.9.0")
    // implementation("com.huawei.hms:push:6.11.0.300")
}
