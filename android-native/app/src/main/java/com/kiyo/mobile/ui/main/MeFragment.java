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

import com.kiyo.mobile.R;
import com.kiyo.mobile.core.ApiCallback;
import com.kiyo.mobile.core.Session;
import com.kiyo.mobile.data.model.User;
import com.kiyo.mobile.data.repo.UserRepository;
import com.kiyo.mobile.ui.me.SettingsActivity;
import com.kiyo.mobile.ui.me.VipActivity;
import com.kiyo.mobile.ui.wallet.WalletActivity;
import com.kiyo.mobile.ui.widget.AvatarView;

public class MeFragment extends Fragment {

    private AvatarView avatar;
    private TextView nick;
    private TextView uid;
    private TextView coins;
    private TextView fansNum;
    private TextView followNum;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View v = inflater.inflate(R.layout.fragment_me, container, false);
        avatar = v.findViewById(R.id.avatar);
        nick = v.findViewById(R.id.nick);
        uid = v.findViewById(R.id.uid);
        coins = v.findViewById(R.id.coins);
        fansNum = v.findViewById(R.id.fans_num);
        followNum = v.findViewById(R.id.follow_num);

        v.findViewById(R.id.btn_wallet).setOnClickListener(x -> startActivity(new Intent(getContext(), WalletActivity.class)));
        v.findViewById(R.id.btn_vip).setOnClickListener(x -> startActivity(new Intent(getContext(), VipActivity.class)));
        v.findViewById(R.id.btn_settings).setOnClickListener(x -> startActivity(new Intent(getContext(), SettingsActivity.class)));

        bind(Session.nick(), Session.uid());
        load();
        return v;
    }

    @Override
    public void onResume() {
        super.onResume();
        load();
    }

    private void load() {
        new UserRepository().profile(Session.uid(), new ApiCallback<User>() {
            @Override public void onSuccess(User data) {
                if (!isAdded() || data == null) return;
                bind(data.nick, data.uid);
                coins.setText(getString(R.string.coins, data.goldNum));
                fansNum.setText(String.valueOf(data.fansNum));
                followNum.setText(String.valueOf(data.followNum));
            }

            @Override public void onError(int code, String message) {
            }
        });
    }

    private void bind(String name, long id) {
        avatar.setLabel(name);
        nick.setText(name);
        uid.setText("ID: " + id);
    }
}
