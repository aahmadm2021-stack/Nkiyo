package com.kiyo.mobile.ui.main;

import android.content.Intent;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

import com.kiyo.mobile.R;
import com.kiyo.mobile.core.ApiCallback;
import com.kiyo.mobile.data.model.Page;
import com.kiyo.mobile.data.model.Room;
import com.kiyo.mobile.data.model.Tag;
import com.kiyo.mobile.data.repo.HomeRepository;
import com.kiyo.mobile.ui.room.RoomActivity;
import com.kiyo.mobile.ui.room.RoomAdapter;
import com.kiyo.mobile.ui.room.TagAdapter;

import java.util.List;

public class HomeFragment extends Fragment {

    private final HomeRepository repo = new HomeRepository();
    private RoomAdapter adapter;
    private TagAdapter tagAdapter;
    private SwipeRefreshLayout refresh;
    private TextView online;
    private TextView empty;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View v = inflater.inflate(R.layout.fragment_home, container, false);
        refresh = v.findViewById(R.id.refresh);
        online = v.findViewById(R.id.online);
        empty = v.findViewById(R.id.empty);

        RecyclerView rooms = v.findViewById(R.id.rooms);
        rooms.setLayoutManager(new GridLayoutManager(getContext(), 2));
        adapter = new RoomAdapter(this::openRoom);
        rooms.setAdapter(adapter);

        RecyclerView tags = v.findViewById(R.id.tags);
        tags.setLayoutManager(new LinearLayoutManager(getContext(), LinearLayoutManager.HORIZONTAL, false));
        tagAdapter = new TagAdapter(this::loadByTag);
        tags.setAdapter(tagAdapter);

        refresh.setOnRefreshListener(this::load);
        load();
        loadTags();
        return v;
    }

    private void load() {
        refresh.setRefreshing(true);
        repo.rooms(1, new ApiCallback<Page<Room>>() {
            @Override public void onSuccess(Page<Room> data) {
                if (!isAdded()) return;
                refresh.setRefreshing(false);
                List<Room> list = data == null ? null : data.safe();
                adapter.submit(list);
                boolean isEmpty = list == null || list.isEmpty();
                empty.setVisibility(isEmpty ? View.VISIBLE : View.GONE);
                if (data != null) online.setText(getString(R.string.home_online, data.total));
            }

            @Override public void onError(int code, String message) {
                if (!isAdded()) return;
                refresh.setRefreshing(false);
                empty.setVisibility(View.VISIBLE);
                empty.setText(message);
            }
        });
    }

    private void loadByTag(Tag tag) {
        if (tag.tagId == 0) {
            load();
            return;
        }
        refresh.setRefreshing(true);
        repo.roomsByTag(tag.tagId, new ApiCallback<Page<Room>>() {
            @Override public void onSuccess(Page<Room> data) {
                if (!isAdded()) return;
                refresh.setRefreshing(false);
                adapter.submit(data == null ? null : data.safe());
            }

            @Override public void onError(int code, String message) {
                if (!isAdded()) return;
                refresh.setRefreshing(false);
            }
        });
    }

    private void loadTags() {
        repo.tags(new ApiCallback<List<Tag>>() {
            @Override public void onSuccess(List<Tag> data) {
                if (!isAdded() || data == null) return;
                Tag all = new Tag();
                all.tagId = 0;
                all.tagName = "الكل";
                data.add(0, all);
                tagAdapter.submit(data);
            }

            @Override public void onError(int code, String message) {
            }
        });
    }

    private void openRoom(Room room) {
        Intent i = new Intent(getContext(), RoomActivity.class);
        i.putExtra("roomId", room.roomId);
        i.putExtra("title", room.title);
        i.putExtra("online", room.onlineNum);
        i.putExtra("nick", room.nick);
        startActivity(i);
    }
}
