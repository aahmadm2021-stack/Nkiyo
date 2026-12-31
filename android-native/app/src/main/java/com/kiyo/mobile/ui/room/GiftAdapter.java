package com.kiyo.mobile.ui.room;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.kiyo.mobile.R;
import com.kiyo.mobile.data.model.Gift;

import java.util.ArrayList;
import java.util.List;

public class GiftAdapter extends RecyclerView.Adapter<GiftAdapter.VH> {

    public interface OnGiftClick {
        void onClick(Gift gift);
    }

    private final List<Gift> items = new ArrayList<>();
    private final OnGiftClick listener;

    public GiftAdapter(OnGiftClick listener) {
        this.listener = listener;
    }

    public void submit(List<Gift> gifts) {
        items.clear();
        if (gifts != null) items.addAll(gifts);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public VH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        return new VH(LayoutInflater.from(parent.getContext()).inflate(R.layout.item_gift, parent, false));
    }

    @Override
    public void onBindViewHolder(@NonNull VH h, int position) {
        Gift g = items.get(position);
        h.name.setText(g.name);
        h.price.setText(String.valueOf(g.price));
        h.itemView.setOnClickListener(v -> listener.onClick(g));
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static class VH extends RecyclerView.ViewHolder {
        final TextView name;
        final TextView price;

        VH(View v) {
            super(v);
            name = v.findViewById(R.id.name);
            price = v.findViewById(R.id.price);
        }
    }
}
