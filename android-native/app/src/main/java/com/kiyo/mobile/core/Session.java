package com.kiyo.mobile.core;

import android.content.Context;
import android.content.SharedPreferences;

/** جلسة العميل: التطبيق الأصلي يستخدم ticket + uid في كل طلب */
public final class Session {

    private static final String FILE = "kiyo_session";
    private static Context app;

    public static void init(Context c) {
        app = c.getApplicationContext();
    }

    private static SharedPreferences prefs() {
        return app.getSharedPreferences(FILE, Context.MODE_PRIVATE);
    }

    public static String ticket() {
        return prefs().getString("ticket", "");
    }

    public static long uid() {
        return prefs().getLong("uid", 0L);
    }

    public static void save(String ticket, long uid) {
        prefs().edit().putString("ticket", ticket).putLong("uid", uid).apply();
    }

    public static void setProfile(String nick, String avatar) {
        prefs().edit().putString("nick", nick).putString("avatar", avatar).apply();
    }

    public static String nick() {
        return prefs().getString("nick", "Kiyo");
    }

    public static String avatar() {
        return prefs().getString("avatar", "");
    }

    public static boolean loggedIn() {
        return uid() > 0 && !ticket().isEmpty();
    }

    public static void clear() {
        prefs().edit().clear().apply();
    }
}
