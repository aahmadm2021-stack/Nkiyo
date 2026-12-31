package com.kiyo.mobile.voice;

/** بديل صامت للتجربة بلا LiveKit (اختبار الواجهة فقط) */
public class NoopVoiceEngine implements VoiceEngine {

    private boolean connected;
    private boolean mic;

    @Override
    public void connect(String roomId, String url, String token, Callback callback) {
        connected = true;
        if (callback != null) callback.onConnected();
    }

    @Override
    public void setMicEnabled(boolean enabled) {
        mic = enabled;
    }

    public boolean isMicEnabled() {
        return mic;
    }

    @Override
    public void disconnect() {
        connected = false;
    }

    @Override
    public boolean isConnected() {
        return connected;
    }
}
