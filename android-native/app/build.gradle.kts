plugins {
    alias(libs.plugins.android.application)
}

val apiBaseUrl: String = (project.findProperty("apiBaseUrl") as String?) ?: "http://10.0.2.2:12000/"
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
        resConfigs("ar", "en")

        buildConfigField("String", "API_BASE_URL", "\"$apiBaseUrl\"")
        buildConfigField("String", "KIYO_DK", "\"$signingSalt\"")
        buildConfigField("String", "KIYO_AK", "\"$aesKey\"")
        buildConfigField("String", "KIYO_AK_IV", "\"$aesIv\"")
    }

    buildFeatures {
        viewBinding = true
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    lint {
        abortOnError = false
    }

    buildTypes {
        debug {
            isMinifyEnabled = false
        }
        release {
            isMinifyEnabled = false
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.getByName("debug")
        }
    }
}

dependencies {
    implementation(libs.androidx.appcompat)
    implementation(libs.androidx.constraintlayout)
    implementation(libs.androidx.recyclerview)
    implementation(libs.androidx.swiperefresh)
    implementation(libs.material)
    implementation(libs.okhttp)
    implementation(libs.gson)
    testImplementation(libs.junit)
}
