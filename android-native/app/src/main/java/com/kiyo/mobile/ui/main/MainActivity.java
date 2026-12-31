package com.kiyo.mobile.ui.main;

import android.os.Bundle;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.fragment.app.Fragment;

import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.kiyo.mobile.R;
import com.kiyo.mobile.core.Session;
import com.kiyo.mobile.ui.login.LoginActivity;

public class MainActivity extends AppCompatActivity {

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (!Session.loggedIn()) {
            startActivity(new android.content.Intent(this, LoginActivity.class));
            finish();
            return;
        }
        setContentView(R.layout.activity_main);

        BottomNavigationView nav = findViewById(R.id.nav);
        nav.setOnItemSelectedListener(item -> {
            if (item.getItemId() == R.id.nav_home) show(new HomeFragment());
            else if (item.getItemId() == R.id.nav_discover) show(new DiscoverFragment());
            else if (item.getItemId() == R.id.nav_message) show(new MessageFragment());
            else show(new MeFragment());
            return true;
        });
        if (savedInstanceState == null) show(new HomeFragment());
    }

    private void show(Fragment f) {
        getSupportFragmentManager().beginTransaction()
                .replace(R.id.container, f)
                .commitAllowingStateLoss();
    }
}
