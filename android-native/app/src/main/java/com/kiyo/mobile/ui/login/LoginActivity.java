package com.kiyo.mobile.ui.login;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

import com.kiyo.mobile.R;
import com.kiyo.mobile.core.Session;
import com.kiyo.mobile.data.model.LoginData;
import com.kiyo.mobile.data.repo.AuthRepository;
import com.kiyo.mobile.ui.main.MainActivity;

public class LoginActivity extends AppCompatActivity {

    private final AuthRepository auth = new AuthRepository();
    private EditText phone;
    private EditText code;
    private TextView status;
    private String lastPhone = "";

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (Session.loggedIn()) {
            goMain();
            return;
        }
        setContentView(R.layout.activity_login);
        phone = findViewById(R.id.phone);
        code = findViewById(R.id.code);
        status = findViewById(R.id.status);
        Button sendCode = findViewById(R.id.send_code);
        Button login = findViewById(R.id.login);

        sendCode.setOnClickListener(v -> {
            String p = normalize(phone.getText().toString());
            if (p.isEmpty()) {
                status.setText(getString(R.string.phone_hint));
                return;
            }
            lastPhone = p;
            status.setText(R.string.loading);
            auth.sendCode(p, new com.kiyo.mobile.core.ApiCallback<Object>() {
                @Override public void onSuccess(Object data) {
                    status.setText("تم إرسال الرمز");
                }

                @Override public void onError(int code, String message) {
                    status.setText(message);
                }
            });
        });

        login.setOnClickListener(v -> {
            String p = lastPhone.isEmpty() ? normalize(phone.getText().toString()) : lastPhone;
            String c = code.getText().toString().trim();
            if (p.isEmpty()) {
                status.setText(R.string.phone_hint);
                return;
            }
            status.setText(R.string.loading);
            login.setEnabled(false);
            auth.login(p, c, new com.kiyo.mobile.core.ApiCallback<LoginData>() {
                @Override public void onSuccess(LoginData data) {
                    login.setEnabled(true);
                    if (data == null || data.uid <= 0) {
                        status.setText(R.string.error_net);
                        return;
                    }
                    goMain();
                }

                @Override public void onError(int errCode, String message) {
                    login.setEnabled(true);
                    status.setText(message);
                }
            });
        });
    }

    /** يحوّل الرقم إلى صيغة "country-number" التي يتوقعها الخادم */
    private String normalize(String raw) {
        String digits = raw.replaceAll("[^0-9]", "");
        if (digits.isEmpty()) return "";
        if (digits.startsWith("00")) digits = digits.substring(2);
        if (digits.startsWith("0")) digits = digits.substring(1);
        if (digits.startsWith("971")) return "971-" + digits.substring(3);
        if (digits.length() > 9) return digits.substring(0, digits.length() - 9) + "-" + digits.substring(digits.length() - 9);
        return "971-" + digits;
    }

    private void goMain() {
        startActivity(new Intent(this, MainActivity.class));
        finish();
    }
}
