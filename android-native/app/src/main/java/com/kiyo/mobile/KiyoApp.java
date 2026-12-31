package com.kiyo.mobile;

import android.app.Application;

import com.kiyo.mobile.core.Session;

public class KiyoApp extends Application {

    private static KiyoApp instance;

    public static KiyoApp get() {
        return instance;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        instance = this;
        Session.init(this);
    }
}
