package com.kiyo.mobile.ui.me;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.kiyo.mobile.R;

public class VipActivity extends AppCompatActivity {

    private static final String[][] LEVELS = {
            {"VIP 1", "شارة، إطار اسم، دخول مخفي"},
            {"VIP 2", "ألوان دردشة، هدية يومية"},
            {"VIP 3", "مضاعف الشهرة ×1.2"},
            {"VIP 4", "مقعد مميز في الغرف"},
            {"VIP 5", "مضاعف الشهرة ×1.5 وإطار متحرك"},
    };

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_vip);
        RecyclerView list = findViewById(R.id.list);
        list.setLayoutManager(new LinearLayoutManager(this));
        list.setAdapter(new RecyclerView.Adapter<RecyclerView.ViewHolder>() {
            @NonNull
            @Override
            public RecyclerView.ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
                return new RecyclerView.ViewHolder(LayoutInflater.from(parent.getContext())
                        .inflate(R.layout.item_vip, parent, false)) { };
            }

            @Override
            public void onBindViewHolder(@NonNull RecyclerView.ViewHolder h, int position) {
                ((TextView) h.itemView.findViewById(R.id.title)).setText(LEVELS[position][0]);
                ((TextView) h.itemView.findViewById(R.id.desc)).setText(LEVELS[position][1]);
            }

            @Override
            public int getItemCount() {
                return LEVELS.length;
            }
        });
    }
}
