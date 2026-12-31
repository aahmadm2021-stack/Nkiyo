package com.kiyo.mobile.data.repo;

import com.kiyo.mobile.core.ApiCallback;
import com.kiyo.mobile.core.ApiClient;
import com.kiyo.mobile.core.Endpoints;
import com.kiyo.mobile.core.Session;
import com.kiyo.mobile.data.model.User;

import java.util.HashMap;
import java.util.Map;

public final class UserRepository {

    public void profile(long uid, ApiCallback<User> cb) {
        Map<String, String> p = new HashMap<>();
        p.put("queryUid", String.valueOf(uid));
        p.put("ticket", Session.ticket());
        ApiClient.get().get(Endpoints.USER, p, User.class, new ApiCallback<User>() {
            @Override public void onSuccess(User data) {
                if (data != null) Session.setProfile(data.nick, data.avatar);
                cb.onSuccess(data);
            }

            @Override public void onError(int code, String message) {
                cb.onError(code, message);
            }
        });
    }

    public void update(Map<String, String> fields, ApiCallback<User> cb) {
        Map<String, String> p = new HashMap<>(fields);
        p.put("ticket", Session.ticket());
        ApiClient.get().post(Endpoints.USER_UPDATE, p, User.class, cb);
    }
}
