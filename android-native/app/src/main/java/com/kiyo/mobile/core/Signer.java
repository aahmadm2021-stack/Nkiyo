package com.kiyo.mobile.core;

import com.kiyo.mobile.BuildConfig;

import java.security.MessageDigest;
import java.util.Map;
import java.util.TreeMap;

import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/** توقيع الطلبات كما في ParamsInterceptor بالتطبيق الأصلي: sn = md5(sorted k=v + dk).substring(7) */
public final class Signer {

    private Signer() {
    }

    public static boolean enabled() {
        return BuildConfig.KIYO_DK != null && !BuildConfig.KIYO_DK.isEmpty();
    }

    public static String sn(Map<String, String> params) {
        TreeMap<String, String> sorted = new TreeMap<>(params);
        StringBuilder sb = new StringBuilder();
        for (Map.Entry<String, String> e : sorted.entrySet()) {
            sb.append(e.getKey()).append('=').append(normalize(e.getValue()));
        }
        sb.append(BuildConfig.KIYO_DK);
        String md5 = md5(sb.toString());
        return md5.substring(Math.min(7, md5.length()));
    }

    private static String normalize(String v) {
        return v == null ? "" : v.replace('\u3008', '<').replace('\u3009', '>');
    }

    public static String md5(String s) {
        try {
            MessageDigest d = MessageDigest.getInstance("MD5");
            byte[] out = d.digest(s.getBytes("UTF-8"));
            StringBuilder sb = new StringBuilder(out.length * 2);
            for (byte b : out) {
                sb.append(Character.forDigit((b >> 4) & 0xF, 16)).append(Character.forDigit(b & 0xF, 16));
            }
            return sb.toString();
        } catch (Exception e) {
            return "";
        }
    }

    /** ed = Base64(AES/CBC/PKCS5(src)) عند توفر المفاتيح — مطابق لدالة JniUtils.b */
    public static String ed(String src) {
        if (BuildConfig.KIYO_AK.isEmpty() || BuildConfig.KIYO_AK_IV.isEmpty()) return null;
        try {
            String alg = "AES/CBC/PKCS5Padding";
            Cipher c = Cipher.getInstance(alg);
            SecretKeySpec key = new SecretKeySpec(BuildConfig.KIYO_AK.getBytes("UTF-8"), "AES");
            c.init(Cipher.ENCRYPT_MODE, key, new IvParameterSpec(BuildConfig.KIYO_AK_IV.getBytes("UTF-8")));
            return android.util.Base64.encodeToString(c.doFinal(src.getBytes("UTF-8")), android.util.Base64.NO_WRAP);
        } catch (Exception e) {
            return null;
        }
    }

    public static String unEd(String b64) {
        if (BuildConfig.KIYO_AK.isEmpty() || BuildConfig.KIYO_AK_IV.isEmpty()) return null;
        try {
            Cipher c = Cipher.getInstance("AES/CBC/PKCS5Padding");
            SecretKeySpec key = new SecretKeySpec(BuildConfig.KIYO_AK.getBytes("UTF-8"), "AES");
            c.init(Cipher.DECRYPT_MODE, key, new IvParameterSpec(BuildConfig.KIYO_AK_IV.getBytes("UTF-8")));
            byte[] out = c.doFinal(android.util.Base64.decode(b64, android.util.Base64.NO_WRAP));
            return new String(out, "UTF-8");
        } catch (Exception e) {
            return null;
        }
    }
}
