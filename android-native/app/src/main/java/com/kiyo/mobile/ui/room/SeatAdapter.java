package com.kiyo.mobile.ui.room;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.kiyo.mobile.R;
import com.kiyo.mobile.data.model.Seat;

import java.util.ArrayList;
import java.util.List;

public class SeatAdapter extends RecyclerView.Adapter<SeatAdapter.VH> {

    private final List<Seat> seats = new ArrayList<>();

    public void submit(List<Seat> data) {
        seats.clear();
        if (data != null) seats.addAll(data);
        notifyDataSetChanged();
    }

    /** يبني 9 مقاعد افتراضية مع تعبئة الأعضاء القادمين من الخادم */
    public void submitMembers(List<com.kiyo.mobile.data.model.RoomMember> members) {
        Seat[] grid = new Seat[9];
        for (int i = 0; i < grid.length; i++) {
            Seat s = new Seat();
            s.index = i;
            grid[i] = s;
        }
        if (members != null) {
            for (com.kiyo.mobile.data.model.RoomMember m : members) {
                int idx = m.seatIndex;
                if (idx >= 0 && idx < grid.length) {
                    grid[idx].uid = m.uid;
                    grid[idx].nick = m.nick;
                }
            }
        }
        seats.clear();
        for (Seat s : grid) seats.add(s);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public VH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        return new VH(LayoutInflater.from(parent.getContext()).inflate(R.layout.item_seat, parent, false));
    }

    @Override
    public void onBindViewHolder(@NonNull VH h, int position) {
        Seat s = seats.get(position);
        boolean taken = s.uid > 0;
        h.nick.setText(taken ? s.nick : "");
        h.avatar.setLabel(taken ? String.valueOf(s.nick) : "+");
    }

    @Override
    public int getItemCount() {
        return seats.size();
    }

    static class VH extends RecyclerView.ViewHolder {
        final com.kiyo.mobile.ui.widget.AvatarView avatar;
        final TextView nick;

        VH(View v) {
            super(v);
            avatar = v.findViewById(R.id.avatar);
            nick = v.findViewById(R.id.nick);
        }
    }
}
