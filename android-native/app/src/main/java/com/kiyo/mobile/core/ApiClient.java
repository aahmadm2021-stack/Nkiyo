package com.kiyo.mobile.core;

import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.text.TextUtils;
import android.util.Log;

import com.google.gson.Gson;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.kiyo.mobile.BuildConfig;

import java.io.IOException;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.TimeUnit;

import okhttp3.Call;
import okhttp3.Callback;
import okhttp3.FormBody;
import okhttp3.HttpUrl;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;

/**
 * عميل واحد لكل التطبيق. يضيف البارامترات العامة + التوقيع (t/sn) كما في ParamsInterceptor،
 * ويفكّ الردود المغلّفة بـ ed.
 */
public final class ApiClient {

    private static final String TAG = "KiyoApi";
    private static ApiClient instance;

    private final OkHttpClient http;
    private final Gson gson = new Gson();
    private final Handler main = new Handler(Looper.getMainLooper());
    private String baseUrl;

    private ApiClient() {
        http = new OkHttpClient.Builder()
                .connectTimeout(15, TimeUnit.SECONDS)
                .readTimeout(20, TimeUnit.SECONDS)
                .retryOnConnectionFailure(true)
                .build();
        baseUrl = BuildConfig.API_BASE_URL.endsWith("/") ? BuildConfig.API_BASE_URL : BuildConfig.API_BASE_URL + "/";
    }

    public static synchronized ApiClient get() {
        if (instance == null) instance = new ApiClient();
        return instance;
    }

    public String baseUrl() {
        return baseUrl;
    }

    /** يسمح بتغيير الخادم وقت التشغيل (مثلاً بعد قراءة /domain/get) */
    public void setBaseUrl(String url) {
        if (TextUtils.isEmpty(url)) return;
        baseUrl = url.endsWith("/") ? url : url + "/";
    }

    public interface Raw {
        void onJson(String json);

        void onError(int code, String message);
    }

    public <T> void get(String path, Map<String, String> params, java.lang.reflect.Type type, ApiCallback<T> cb) {
        Map<String, String> all = withCommon(params);
        if (Signer.enabled()) {
            all.put("t", String.valueOf(System.currentTimeMillis()));
        }
        HttpUrl.Builder b = HttpUrl.parse(baseUrl + strip(path)).newBuilder();
        for (Map.Entry<String, String> e : all.entrySet()) {
            if (e.getValue() != null) b.addQueryParameter(e.getKey(), e.getValue());
        }
        Request.Builder rb = new Request.Builder().url(b.build()).get().header("Os", "Android");
        sign(rb, all);
        enqueue(rb.build(), type, cb);
    }

    public <T> void post(String path, Map<String, String> params, java.lang.reflect.Type type, ApiCallback<T> cb) {
        Map<String, String> all = withCommon(params);
        FormBody.Builder form = new FormBody.Builder();
        for (Map.Entry<String, String> e : all.entrySet()) {
            if (e.getValue() != null) form.add(e.getKey(), e.getValue());
            else form.add(e.getKey(), "");
        }
        Request.Builder rb = new Request.Builder().url(baseUrl + strip(path)).post(form.build());
        sign(rb, all);
        enqueue(rb.build(), type, cb);
    }

    /** طلب خام لمن يحتاج JSON غير مُنمّط */
    public void raw(String path, Map<String, String> params, Raw cb) {
        Map<String, String> all = withCommon(params);
        FormBody.Builder form = new FormBody.Builder();
        for (Map.Entry<String, String> e : all.entrySet()) form.add(e.getKey(), e.getValue() == null ? "" : e.getValue());
        Request.Builder rb = new Request.Builder().url(baseUrl + strip(path)).post(form.build());
        sign(rb, all);
        http.newCall(rb.build()).enqueue(new Callback() {
            @Override public void onFailure(Call call, IOException e) {
                main.post(() -> cb.onError(-1, e.getMessage()));
            }

            @Override public void onResponse(Call call, Response r) throws IOException {
                String body = r.body() == null ? "" : r.body().string();
                main.post(() -> cb.onJson(body));
            }
        });
    }

    private void sign(Request.Builder rb, Map<String, String> params) {
        if (!Signer.enabled()) return;
        String t = String.valueOf(System.currentTimeMillis());
        rb.header("t", t);
        rb.header("sn", Signer.sn(params));
    }

    private <T> void enqueue(Request req, java.lang.reflect.Type type, ApiCallback<T> cb) {
        Log.d(TAG, req.method() + " " + req.url());
        http.newCall(req).enqueue(new Callback() {
            @Override public void onFailure(Call call, IOException e) {
                main.post(() -> cb.onError(-1, e.getMessage() == null ? "network" : e.getMessage()));
            }

            @Override public void onResponse(Call call, Response res) throws IOException {
                String body = res.body() == null ? "" : res.body().string();
                final int httpCode = res.code();
                main.post(() -> deliver(body, httpCode, type, cb));
            }
        });
    }

    private <T> void deliver(String body, int httpCode, java.lang.reflect.Type type, ApiCallback<T> cb) {
        try {
            JsonObject obj = gson.fromJson(body, JsonObject.class);
            if (obj == null) {
                cb.onError(httpCode, "empty response");
                return;
            }
            // رد مغلّف بالنسخة المشفرة
            if (obj.has("ed") && !obj.get("ed").isJsonNull()) {
                String plain = Signer.unEd(obj.get("ed").getAsString());
                if (plain != null) {
                    JsonElement inner = gson.fromJson(plain, JsonElement.class);
                    apply(inner, type, cb);
                    return;
                }
            }
            int code = obj.has("code") ? obj.get("code").getAsInt() : (obj.has("responseCode") ? obj.get("responseCode").getAsInt() : 0);
            if (code != 0) {
                String msg = obj.has("message") ? obj.get("message").getAsString() : "error " + code;
                if (code == 401) Session.clear();
                cb.onError(code, msg);
                return;
            }
            JsonElement data = obj.get("data");
            if (data == null || data.isJsonNull()) {
                cb.onSuccess(null);
                return;
            }
            apply(data, type, cb);
        } catch (Exception e) {
            cb.onError(httpCode, "parse: " + e.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    private <T> void apply(JsonElement data, java.lang.reflect.Type type, ApiCallback<T> cb) {
        cb.onSuccess((T) gson.fromJson(data, type));
    }

    private Map<String, String> withCommon(Map<String, String> params) {
        Map<String, String> all = new HashMap<>();
        String deviceId = "unknown";
        try {
            deviceId = Settings.Secure.getString(com.kiyo.mobile.KiyoApp.get().getContentResolver(), Settings.Secure.ANDROID_ID);
        } catch (Exception ignored) {
        }
        all.put("os", "android");
        all.put("osVersion", Build.VERSION.RELEASE);
        all.put("app", "kiyo");
        all.put("model", Build.MODEL);
        all.put("appVersion", BuildConfig.VERSION_NAME);
        all.put("appCode", String.valueOf(BuildConfig.VERSION_CODE));
        all.put("language", Locale.getDefault().getLanguage());
        all.put("deviceId", deviceId == null ? "unknown" : deviceId);
        if (Session.uid() > 0) {
            all.put("uid", String.valueOf(Session.uid()));
            all.put("ticket", Session.ticket());
        }
        if (params != null) {
            for (Map.Entry<String, String> e : params.entrySet()) {
                if (e.getValue() != null) all.put(e.getKey(), e.getValue());
            }
        }
        return all;
    }

    private static String strip(String path) {
        return path.startsWith("/") ? path.substring(1) : path;
    }
}
