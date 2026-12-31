package com.kiyo.mobile.data.repo;

import com.kiyo.mobile.core.ApiCallback;
import com.kiyo.mobile.core.ApiClient;
import com.kiyo.mobile.core.Endpoints;
import com.kiyo.mobile.core.Session;
import com.kiyo.mobile.data.model.LoginData;
import com.kiyo.mobile.data.model.User;

import java.util.HashMap;
import java.util.Map;

public final class AuthRepository {

    public void sendCode(String phone, ApiCallback<Object> cb) {
        Map<String, String> p = new HashMap<>();
        p.put("phone", phone);
        p.put("type", "1");
        ApiClient.get().post(Endpoints.SMS, p, Object.class, cb);
    }

    /** phone بصيغة "country-number" كما يرسلها التطبيق الأصلي */
    public void login(String phone, String smsCode, ApiCallback<LoginData> cb) {
        Map<String, String> p = new HashMap<>();
        p.put("phone", phone);
        p.put("smsCode", smsCode);
        p.put("authUserId", "");
        p.put("idToken", "");
        ApiClient.get().post(Endpoints.LOGIN, p, LoginData.class, new ApiCallback<LoginData>() {
            @Override public void onSuccess(LoginData data) {
                if (data != null && data.uid > 0 && data.accessToken != null) {
                    Session.save(data.accessToken, data.uid);
                }
                cb.onSuccess(data);
            }

            @Override public void onError(int code, String message) {
                cb.onError(code, message);
            }
        });
    }

    public void logout(ApiCallback<Object> cb) {
        ApiClient.get().post(Endpoints.LOGOUT, new HashMap<>(), Object.class, new ApiCallback<Object>() {
            @Override public void onSuccess(Object data) {
                Session.clear();
                cb.onSuccess(data);
            }

            @Override public void onError(int code, String message) {
                Session.clear();
                cb.onSuccess(null);
            }
        });
    }

    public void me(ApiCallback<User> cb) {
        new UserRepository().profile(Session.uid(), cb);
    }
}
