# Nkiyo — شجرة Kiyo المفكوكة داخل المستودع

نسختان من شجرة تطبيق **com.kiyo.mobile (Kiyo 1.2.8.2)** المفكوكة، موضوعتان في المستودع نفسه.

| الملف | الحجم | بعد الفك | المحتوى |
|---|---|---|---|
| `kiyo-android-backend.zip` | 66.8 م.ب | 187 م.ب · 27,628 ملفاً | `apktool/` (res + assets)، `java/sources`، `backend/`، `analysis/`، `android-native/`، `android-livekit/` — بلا `smali*` |
| `kiyo-decompiled.tar.xz` | 78.7 م.ب | 646 م.ب · 70,576 ملفاً | الشجرة الكاملة مع `smali`, `smali_classes2..5`, `unknown/` |

النسخة الكبيرة كانت `kiyo-decompiled.zip` بحجم 138 ميجابايت، وGitHub يرفض أي ملف يتجاوز
100 ميجابايت، لذلك أُعيد ضغطها بصيغة `tar.xz` (LZMA2) فصارت 78.7 ميجابايت بمحتوى مطابق بايتاً ببايت.

## التحقّق

```bash
sha256sum -c SHA256SUMS.txt
```

## الفك

```bash
# الصغيرة
unzip kiyo-android-backend.zip -d kiyo

# الكبيرة
tar -xJf kiyo-decompiled.tar.xz -C kiyo-full
```

على الهاتف: ZArchiver يفتح `tar.xz` مباشرة (استخراج مرتين: xz ثم tar). للنسخة الصغيرة
يُفضّل فكها على الحاسوب أو عبر ZArchiver مع صبر، لأنها 27,628 ملفاً.

## روابط بديلة

نفس الملفين متاحان أيضاً كمرفقات إصدار (GitHub يسمح بملف حتى 2 جيجابايت هناك):
**Releases → v1.0.0-data**.
