package com.kiyo.mobile.voice;

import android.content.Context;

import com.kiyo.mobile.BuildConfig;

/** مصنع واحد يحدّد المحرّك: LiveKit إن كان عنوانه مضبوطاً، وإلا بديل صامت */
public final class VoiceEngines {

    private static VoiceEngine instance;

    public static synchronized VoiceEngine get(Context context) {
        if (instance == null) {
            instance = BuildConfig.LIVEKIT_URL.isEmpty()
                    ? new NoopVoiceEngine()
                    : new LiveKitVoice(context.getApplicationContext());
        }
        return instance;
    }

    private VoiceEngines() {
    }
}
