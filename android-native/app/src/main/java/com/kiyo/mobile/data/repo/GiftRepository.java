package com.kiyo.mobile.data.repo;

import com.google.gson.reflect.TypeToken;
import com.kiyo.mobile.core.ApiCallback;
import com.kiyo.mobile.core.ApiClient;
import com.kiyo.mobile.core.Endpoints;
import com.kiyo.mobile.core.Session;
import com.kiyo.mobile.data.model.Gift;

import java.lang.reflect.Type;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public final class GiftRepository {

    private static final Type GIFTS = new TypeToken<List<Gift>>() { }.getType();

    public void list(ApiCallback<List<Gift>> cb) {
        ApiClient.get().get(Endpoints.GIFTS, new HashMap<>(), GIFTS, cb);
    }

    public void send(int giftId, int num, long toUid, long roomId, ApiCallback<Object> cb) {
        Map<String, String> p = new HashMap<>();
        p.put("giftId", String.valueOf(giftId));
        p.put("num", String.valueOf(num));
        p.put("toUid", String.valueOf(toUid));
        p.put("roomId", String.valueOf(roomId));
        p.put("ticket", Session.ticket());
        ApiClient.get().post(Endpoints.GIFT_SEND, p, Object.class, cb);
    }
}
