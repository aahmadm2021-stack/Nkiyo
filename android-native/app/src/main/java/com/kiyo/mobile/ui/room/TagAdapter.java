package com.kiyo.mobile.ui.room;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.kiyo.mobile.R;
import com.kiyo.mobile.data.model.Tag;

import java.util.ArrayList;
import java.util.List;

public class TagAdapter extends RecyclerView.Adapter<TagAdapter.VH> {

    public interface OnTagClick {
        void onClick(Tag tag);
    }

    private final List<Tag> items = new ArrayList<>();
    private final OnTagClick listener;
    private int selected = -1;

    public TagAdapter(OnTagClick listener) {
        this.listener = listener;
    }

    public void submit(List<Tag> tags) {
        items.clear();
        if (tags != null) items.addAll(tags);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public VH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        return new VH(LayoutInflater.from(parent.getContext()).inflate(R.layout.item_tag, parent, false));
    }

    @Override
    public void onBindViewHolder(@NonNull VH h, int position) {
        Tag t = items.get(position);
        h.tag.setText(t.tagName);
        h.tag.setSelected(position == selected);
        h.tag.setOnClickListener(v -> {
            selected = position;
            notifyDataSetChanged();
            listener.onClick(t);
        });
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static class VH extends RecyclerView.ViewHolder {
        final TextView tag;

        VH(View v) {
            super(v);
            tag = v.findViewById(R.id.tag);
        }
    }
}
