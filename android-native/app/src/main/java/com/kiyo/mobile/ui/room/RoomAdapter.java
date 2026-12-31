package com.kiyo.mobile.ui.room;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.kiyo.mobile.R;
import com.kiyo.mobile.data.model.Room;
import com.kiyo.mobile.ui.widget.AvatarView;

import java.util.ArrayList;
import java.util.List;

public class RoomAdapter extends RecyclerView.Adapter<RoomAdapter.VH> {

    public interface OnRoomClick {
        void onClick(Room room);
    }

    private final List<Room> items = new ArrayList<>();
    private final OnRoomClick listener;

    public RoomAdapter(OnRoomClick listener) {
        this.listener = listener;
    }

    public void submit(List<Room> rooms) {
        items.clear();
        if (rooms != null) items.addAll(rooms);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public VH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_room, parent, false);
        return new VH(v);
    }

    @Override
    public void onBindViewHolder(@NonNull VH h, int position) {
        Room r = items.get(position);
        h.title.setText(r.title);
        h.nick.setText(r.nick);
        h.online.setText(h.itemView.getContext().getString(R.string.home_online, r.onlineNum));
        h.cover.setShape(AvatarView.ROUND_RECT);
        h.cover.setLabel(r.title != null ? r.title : String.valueOf(r.roomId));
        h.itemView.setOnClickListener(v -> listener.onClick(r));
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static class VH extends RecyclerView.ViewHolder {
        final AvatarView cover;
        final TextView title;
        final TextView nick;
        final TextView online;

        VH(View v) {
            super(v);
            cover = v.findViewById(R.id.cover);
            title = v.findViewById(R.id.title);
            nick = v.findViewById(R.id.nick);
            online = v.findViewById(R.id.online);
        }
    }
}
