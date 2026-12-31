package com.kiyo.mobile.voice

import android.content.Context
import io.livekit.android.LiveKit
import io.livekit.android.RoomOptions
import io.livekit.android.room.Room
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

/**
 * تنفيذ VoiceEngine عبر LiveKit Android SDK.
 * التوكن لا يُولَّد هنا: يطلبه التطبيق من خادمك POST /rtc/token (JWT موقّع بـ LIVEKIT_API_SECRET).
 *
 * ملاحظة: واجهة LiveKit تتغيّر بين الإصدارات. إن اختلفت الأسماء عند البناء
 * (مثلاً `LiveKit.create(...)`), عدّل هذا الملف وحده — لا يعتمد عليه باقي التطبيق
 * لأنه يستخدم VoiceEngine فقط.
 */
class LiveKitVoice(private val context: Context) : VoiceEngine {

    private val scope = CoroutineScope(Dispatchers.Main + SupervisorJob())
    private var room: Room? = null

    override fun connect(roomId: String, url: String, token: String, callback: VoiceEngine.Callback) {
        scope.launch {
            try {
                val client = LiveKit.create(appContext = context)
                val joined = client.connect(url = url, token = token, options = RoomOptions())
                room = joined
                callback.onConnected()
            } catch (t: Throwable) {
                callback.onError(t.message ?: "livekit connect failed")
            }
        }
    }

    override fun setMicEnabled(enabled: Boolean) {
        scope.launch {
            try {
                room?.localParticipant?.setMicrophoneEnabled(enabled)
            } catch (_: Throwable) {
                // لا نُسقط الغرفة بسبب خطأ إدارة المايك
            }
        }
    }

    override fun disconnect() {
        scope.launch {
            try {
                room?.disconnect()
            } finally {
                room = null
            }
        }
    }

    override fun isConnected(): Boolean = room != null
}
