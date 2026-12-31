package com.kiyo.mobile.data.repo;

import com.google.gson.reflect.TypeToken;
import com.kiyo.mobile.core.ApiCallback;
import com.kiyo.mobile.core.ApiClient;
import com.kiyo.mobile.core.Endpoints;
import com.kiyo.mobile.core.Session;
import com.kiyo.mobile.data.model.Page;
import com.kiyo.mobile.data.model.RoomMember;

import java.lang.reflect.Type;
import java.util.HashMap;
import java.util.Map;

public final class RoomRepository {

    private static final Type MEMBER_PAGE = new TypeToken<Page<RoomMember>>() { }.getType();

    public void members(long roomId, ApiCallback<Page<RoomMember>> cb) {
        Map<String, String> p = new HashMap<>();
        p.put("roomId", String.valueOf(roomId));
        p.put("pageNum", "1");
        p.put("pageSize", "50");
        ApiClient.get().get(Endpoints.MEMBERS, p, MEMBER_PAGE, cb);
    }

    public void applyMic(long roomId, ApiCallback<Object> cb) {
        Map<String, String> p = new HashMap<>();
        p.put("roomId", String.valueOf(roomId));
        p.put("ticket", Session.ticket());
        ApiClient.get().post(Endpoints.MIC_APPLY, p, Object.class, cb);
    }

    public void hangOut(long roomId, ApiCallback<Object> cb) {
        Map<String, String> p = new HashMap<>();
        p.put("roomId", String.valueOf(roomId));
        p.put("ticket", Session.ticket());
        ApiClient.get().post(Endpoints.MIC_HANG, p, Object.class, cb);
    }

    public void barrage(long roomId, String text, ApiCallback<Object> cb) {
        Map<String, String> p = new HashMap<>();
        p.put("roomId", String.valueOf(roomId));
        p.put("content", text);
        ApiClient.get().post(Endpoints.BARRAGE, p, Object.class, cb);
    }
}
