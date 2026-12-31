package com.kiyo.mobile.ui.main;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.kiyo.mobile.R;

/**
 * تبويب المحادثات. الدردشة الحقيقية تحتاج قناة زمن-حقيقي (Supabase Realtime أو WS خاص)؛
 * هنا تُعرض رسائل النظام ويُبنى الهيكل ليناسب أي مزوّد تضيفه.
 */
public class MessageFragment extends Fragment {

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View v = inflater.inflate(R.layout.fragment_message, container, false);
        RecyclerView list = v.findViewById(R.id.list);
        TextView empty = v.findViewById(R.id.empty);
        list.setLayoutManager(new LinearLayoutManager(getContext()));

        String[][] system = {
                {"رسائل النظام", "أهلاً بك في Kiyo — نسخة الخادم الذاتي"},
                {"الدعم", "للمساعدة راسلنا من مركز المساعدة"},
        };
        list.setAdapter(new RecyclerView.Adapter<RecyclerView.ViewHolder>() {
            @NonNull
            @Override
            public RecyclerView.ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
                return new RecyclerView.ViewHolder(LayoutInflater.from(parent.getContext())
                        .inflate(R.layout.item_message, parent, false)) { };
            }

            @Override
            public void onBindViewHolder(@NonNull RecyclerView.ViewHolder h, int position) {
                ((TextView) h.itemView.findViewById(R.id.nick)).setText(system[position][0]);
                ((TextView) h.itemView.findViewById(R.id.last)).setText(system[position][1]);
                ((com.kiyo.mobile.ui.widget.AvatarView) h.itemView.findViewById(R.id.avatar)).setLabel(system[position][0]);
            }

            @Override
            public int getItemCount() {
                return system.length;
            }
        });
        empty.setVisibility(View.GONE);
        return v;
    }
}
