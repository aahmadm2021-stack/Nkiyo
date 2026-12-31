package com.kiyo.mobile.voice;

/**
 * تجريد محرّك الصوت/الفيديو — التطبيق لا يعرف من ينفّذه.
 * التنفيذ الافتراضي LiveKit (بديل Agora في النسخة الأصلية).
 */
public interface VoiceEngine {

    interface Callback {
        void onConnected();

        void onError(String message);
    }

    /** roomId منطقي (نفس معرّف الغرفة في عقد API)، url وتوكن يصدرهما خادمك من /rtc/token */
    void connect(String roomId, String url, String token, Callback callback);

    void setMicEnabled(boolean enabled);

    void disconnect();

    boolean isConnected();
}
