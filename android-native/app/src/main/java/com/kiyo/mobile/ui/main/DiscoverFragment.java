package com.kiyo.mobile.ui.main;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.widget.SearchView;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.kiyo.mobile.R;
import com.kiyo.mobile.core.ApiCallback;
import com.kiyo.mobile.data.model.Page;
import com.kiyo.mobile.data.model.Room;
import com.kiyo.mobile.data.repo.HomeRepository;
import com.kiyo.mobile.ui.room.RoomAdapter;

import java.util.ArrayList;
import java.util.List;

public class DiscoverFragment extends Fragment {

    private final List<Room> all = new ArrayList<>();
    private RoomAdapter adapter;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View v = inflater.inflate(R.layout.fragment_discover, container, false);
        RecyclerView list = v.findViewById(R.id.rooms);
        list.setLayoutManager(new LinearLayoutManager(getContext()));
        adapter = new RoomAdapter(room -> {
            android.content.Intent i = new android.content.Intent(getContext(), com.kiyo.mobile.ui.room.RoomActivity.class);
            i.putExtra("roomId", room.roomId);
            i.putExtra("title", room.title);
            i.putExtra("online", room.onlineNum);
            startActivity(i);
        });
        list.setAdapter(adapter);

        SearchView search = v.findViewById(R.id.search);
        search.setQueryHint(getString(R.string.search_hint));
        search.setOnQueryTextListener(new SearchView.OnQueryTextListener() {
            @Override public boolean onQueryTextSubmit(String query) {
                return false;
            }

            @Override public boolean onQueryTextChange(String newText) {
                filter(newText);
                return true;
            }
        });

        new HomeRepository().rooms(1, new ApiCallback<Page<Room>>() {
            @Override public void onSuccess(Page<Room> data) {
                if (!isAdded() || data == null) return;
                all.clear();
                all.addAll(data.safe());
                adapter.submit(all);
            }

            @Override public void onError(int code, String message) {
            }
        });
        return v;
    }

    private void filter(String q) {
        if (q == null || q.trim().isEmpty()) {
            adapter.submit(all);
            return;
        }
        String needle = q.trim().toLowerCase();
        List<Room> out = new ArrayList<>();
        for (Room r : all) {
            if (r.title != null && r.title.toLowerCase().contains(needle)) out.add(r);
        }
        adapter.submit(out);
    }
}
