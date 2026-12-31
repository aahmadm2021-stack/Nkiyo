package com.kiyo.mobile.data.repo;

import com.google.gson.reflect.TypeToken;
import com.kiyo.mobile.core.ApiCallback;
import com.kiyo.mobile.core.ApiClient;
import com.kiyo.mobile.core.Endpoints;
import com.kiyo.mobile.data.model.Page;
import com.kiyo.mobile.data.model.Room;
import com.kiyo.mobile.data.model.Tag;

import java.lang.reflect.Type;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public final class HomeRepository {

    private static final Type ROOM_PAGE = new TypeToken<Page<Room>>() { }.getType();
    private static final Type TAGS = new TypeToken<List<Tag>>() { }.getType();

    public void rooms(int pageNum, ApiCallback<Page<Room>> cb) {
        Map<String, String> p = new HashMap<>();
        p.put("pageNum", String.valueOf(pageNum));
        p.put("pageSize", "20");
        ApiClient.get().get(Endpoints.ROOMS, p, ROOM_PAGE, cb);
    }

    public void roomsByTag(int tagId, ApiCallback<Page<Room>> cb) {
        Map<String, String> p = new HashMap<>();
        p.put("tagId", String.valueOf(tagId));
        p.put("pageNum", "1");
        p.put("pageSize", "20");
        ApiClient.get().get(Endpoints.ROOMS_BY_TAG, p, ROOM_PAGE, cb);
    }

    public void tags(ApiCallback<List<Tag>> cb) {
        ApiClient.get().get(Endpoints.TAGS, new HashMap<>(), TAGS, cb);
    }
}
