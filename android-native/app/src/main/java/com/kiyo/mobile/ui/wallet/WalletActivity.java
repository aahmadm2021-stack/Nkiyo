package com.kiyo.mobile.ui.wallet;

import android.os.Bundle;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

import com.kiyo.mobile.R;
import com.kiyo.mobile.core.ApiCallback;
import com.kiyo.mobile.core.Session;
import com.kiyo.mobile.data.model.User;
import com.kiyo.mobile.data.repo.UserRepository;

public class WalletActivity extends AppCompatActivity {

    private TextView balance;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_wallet);
        balance = findViewById(R.id.balance);
        balance.setText("…");
        findViewById(R.id.recharge).setOnClickListener(v ->
                Toast.makeText(this, "الشحن غير مفعّل — أضف مزوّد الدفع في WalletActivity", Toast.LENGTH_LONG).show());
        load();
    }

    private void load() {
        new UserRepository().profile(Session.uid(), new ApiCallback<User>() {
            @Override public void onSuccess(User data) {
                if (data != null) balance.setText(String.valueOf(data.goldNum));
            }

            @Override public void onError(int code, String message) {
                balance.setText("—");
            }
        });
    }
}
