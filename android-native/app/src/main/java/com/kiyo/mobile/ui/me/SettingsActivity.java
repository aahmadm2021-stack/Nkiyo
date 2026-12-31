package com.kiyo.mobile.ui.me;

import android.content.Intent;
import android.os.Bundle;
import android.widget.TextView;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

import com.kiyo.mobile.R;
import com.kiyo.mobile.core.ApiClient;
import com.kiyo.mobile.core.Signer;
import com.kiyo.mobile.data.repo.AuthRepository;
import com.kiyo.mobile.ui.login.LoginActivity;

public class SettingsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_settings);
        TextView server = findViewById(R.id.server);
        server.setText(getString(R.string.settings_server) + "\n" + ApiClient.get().baseUrl()
                + "\nالتوقيع: " + (Signer.enabled() ? "مفعّل" : "غير مفعّل")
                + "\nالإصدار: " + com.kiyo.mobile.BuildConfig.VERSION_NAME);

        findViewById(R.id.logout).setOnClickListener(v ->
                new AuthRepository().logout(new com.kiyo.mobile.core.ApiCallback<Object>() {
                    @Override public void onSuccess(Object data) {
                        Intent i = new Intent(SettingsActivity.this, LoginActivity.class);
                        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                        startActivity(i);
                        finish();
                    }

                    @Override public void onError(int code, String message) {
                    }
                }));
    }
}
