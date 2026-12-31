plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
}

/*
 * المشروع يستهلك الشجرة المفكوكة في مكانها، ويستثني ما حُذف:
 *   prune-globs.txt  → مكتبات لم تعد مستخدمة (Agora, Realm, Qiniu, Facebook, FaceUnity, Firebase, Turing, Compose)
 *   prune-files.txt  → ملفات تعتمد عليها (حذف متسلسل محسوب آلياً)
 * أعد التوليد بـ: python3 android/tools/prune_plan.py --write
 */
val prunePatterns: List<String> =
    (rootProject.file("prune-globs.txt").readLines() + rootProject.file("prune-files.txt").readLines())
        .map { it.trim() }
        .filter { it.isNotEmpty() }

val apiBaseUrl: String = (project.findProperty("apiBaseUrl") as String?) ?: "http://10.0.2.2:12000/"
val livekitUrl: String = (project.findProperty("livekitUrl") as String?) ?: ""
val signingSalt: String = (project.findProperty("signingSalt") as String?) ?: ""
val aesKey: String = (project.findProperty("aesKey") as String?) ?: ""
val aesIv: String = (project.findProperty("aesIv") as String?) ?: ""

android {
    namespace = "com.kiyo.mobile"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.kiyo.mobile"
        minSdk = 24
        targetSdk = 35
        versionCode = 1020802
        versionName = "1.2.8.2"
        multiDexEnabled = true
        resConfigs("ar", "en")

        buildConfigField("String", "API_BASE_URL", "\"$apiBaseUrl\"")
        buildConfigField("String", "LIVEKIT_URL", "\"$livekitUrl\"")
        buildConfigField("String", "KIYO_DK", "\"$signingSalt\"")
        buildConfigField("String", "KIYO_AK", "\"$aesKey\"")
        buildConfigField("String", "KIYO_AK_IV", "\"$aesIv\"")
    }

    sourceSets {
        getByName("main") {
            java.srcDirs("../../android/java/sources")
            java.setExcludes(prunePatterns.toMutableList())
            res.srcDirs("../../android/apktool/res")
            assets.srcDirs("../../android/apktool/assets")
        }
    }

    buildFeatures {
        buildConfig = true
        dataBinding = true
        viewBinding = true
    }

    androidResources {
        noCompress += listOf("svga", "mp4", "webp", "ttf", "otf")
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
        isCoreLibraryDesugaringEnabled = true
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    lint {
        abortOnError = false
        checkReleaseBuilds = false
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("debug")
        }
    }
}

dependencies {
    coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:2.1.4")

    implementation(libs.material)
    implementation(libs.multidex)
    implementation(libs.okhttp)
    implementation(libs.gson)

    /* الصوت/الفيديو: LiveKit بدل Agora */
    implementation(libs.livekit.android)
    implementation(libs.kotlinx.coroutines)

    /* مكتبات التطبيق الخاصة التي قد تحتاجها لتشغيل أجزاء من الكود المفكوك:
       ضع ملفات AAR/JAR في app/libs ثم فعّل السطر التالي. */
    // implementation(fileTree("libs") { include("*.aar", "*.jar") })
}

/* 87 مكتبة AndroidX/Google بإصداراتها الحقيقية من الـAPK نفسه */
apply(from = "../../android/project/app/deps-apk.gradle.kts")

/* 22 مكتبة عامة تُجلب من Maven بدل نسخها الموجودة في الشجرة
   (مولّد آلياً: python3 android/tools/maven_deps.py) */
apply(from = "../deps-maven.gradle.kts")
